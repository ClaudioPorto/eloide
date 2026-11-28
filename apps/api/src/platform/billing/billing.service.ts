import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';

@Injectable()
export class BillingService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async listSubscriptions(tenantId: string) {
    return this.prisma.billingSubscription.findMany({
      where: { tenantId },
      include: { capabilities: { select: { capabilityCode: true } } },
      orderBy: [{ startsAt: 'desc' }, { createdAt: 'desc' }],
    });
  }

  async createSubscription(input: {
    tenantId: string;
    name: string;
    startsAt: string;
    endsAt?: string;
    capabilityCodes: string[];
    sourceUrl?: string;
    sourceNote?: string;
  }) {
    const name = input.name.trim();
    if (!name) {
      throw new BadRequestException('name is required');
    }
    const startsAt = this.parseDate(input.startsAt, 'startsAt');
    const endsAt = input.endsAt ? this.parseDate(input.endsAt, 'endsAt') : null;
    if (endsAt && endsAt < startsAt) {
      throw new BadRequestException('endsAt must not precede startsAt');
    }

    const capabilityCodes = Array.from(
      new Set(input.capabilityCodes.map((code) => code.trim()).filter(Boolean)),
    );
    if (capabilityCodes.length === 0) {
      throw new BadRequestException('capabilityCodes must include at least one capability');
    }

    const existing = await this.prisma.capability.findMany({
      where: { code: { in: capabilityCodes } },
      select: { code: true },
    });
    if (existing.length !== capabilityCodes.length) {
      throw new BadRequestException('One or more capability codes are invalid');
    }

    return this.prisma.$transaction(async (tx) => {
      const subscription = await tx.billingSubscription.create({
        data: {
          tenantId: input.tenantId,
          name,
          startsAt,
          endsAt,
          sourceUrl: input.sourceUrl?.trim() || null,
          sourceNote: input.sourceNote?.trim() || null,
          capabilities: {
            createMany: {
              data: capabilityCodes.map((capabilityCode) => ({ capabilityCode })),
            },
          },
        },
        include: { capabilities: { select: { capabilityCode: true } } },
      });

      for (const capabilityCode of capabilityCodes) {
        await tx.tenantCapability.upsert({
          where: {
            tenantId_capabilityCode: {
              tenantId: input.tenantId,
              capabilityCode,
            },
          },
          create: {
            tenantId: input.tenantId,
            capabilityCode,
            enabled: true,
            validFrom: startsAt,
            validTo: endsAt,
          },
          update: {
            enabled: true,
            validFrom: startsAt,
            validTo: endsAt,
          },
        });
      }

      return subscription;
    });
  }

  async cancelSubscription(input: {
    tenantId: string;
    subscriptionId: string;
    canceledAt: string;
    reason?: string;
  }) {
    const canceledAt = this.parseDate(input.canceledAt, 'canceledAt');
    const subscription = await this.prisma.billingSubscription.findFirst({
      where: { id: input.subscriptionId, tenantId: input.tenantId },
      include: { capabilities: { select: { capabilityCode: true } } },
    });
    if (!subscription) {
      throw new NotFoundException('Subscription not found in tenant scope');
    }
    if (subscription.status !== 'ACTIVE') {
      throw new ConflictException('Only active subscriptions can be canceled');
    }
    if (canceledAt < subscription.startsAt) {
      throw new BadRequestException('canceledAt must not precede startsAt');
    }

    const reason = input.reason?.trim() || null;
    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.billingSubscription.update({
        where: { id: subscription.id },
        data: {
          status: 'CANCELED',
          canceledAt,
          cancellationReason: reason,
          endsAt: subscription.endsAt && subscription.endsAt < canceledAt ? subscription.endsAt : canceledAt,
        },
        include: { capabilities: { select: { capabilityCode: true } } },
      });

      for (const capability of subscription.capabilities) {
        const overlappingActive = await tx.billingSubscription.count({
          where: {
            tenantId: input.tenantId,
            id: { not: subscription.id },
            status: 'ACTIVE',
            startsAt: { lte: canceledAt },
            OR: [{ endsAt: null }, { endsAt: { gte: canceledAt } }],
            capabilities: { some: { capabilityCode: capability.capabilityCode } },
          },
        });
        if (overlappingActive === 0) {
          await tx.tenantCapability.updateMany({
            where: {
              tenantId: input.tenantId,
              capabilityCode: capability.capabilityCode,
            },
            data: {
              enabled: false,
              validTo: canceledAt,
            },
          });
        }
      }

      return updated;
    });
  }

  private parseDate(value: string, field: string): Date {
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) {
      throw new BadRequestException(`${field} must be a valid ISO-8601 date`);
    }
    return parsed;
  }
}
