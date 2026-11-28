import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { AuthRequest } from './auth.types.js';
import { REQUIRE_CAPABILITY } from './require-capability.decorator.js';

@Injectable()
export class CapabilityGuard implements CanActivate {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const code =
      Reflect.getMetadata(REQUIRE_CAPABILITY, context.getHandler()) ??
      Reflect.getMetadata(REQUIRE_CAPABILITY, context.getClass());
    if (!code) {
      return true;
    }

    const request = context.switchToHttp().getRequest<AuthRequest & {
      params: Record<string, string>;
      headers: Record<string, string>;
    }>();
    if (!request.tenantId || !request.membershipRole) {
      throw new UnauthorizedException('Tenant membership required');
    }
    if (code.endsWith('.write') && request.membershipRole === 'MEMBER') {
      throw new ForbiddenException('Membership role does not allow this capability');
    }

    const now = new Date();
    const entitlement = await this.prisma.tenantCapability.findUnique({
      where: {
        tenantId_capabilityCode: {
          tenantId: request.tenantId,
          capabilityCode: code,
        },
      },
      include: { capability: true },
    });
    if (
      !entitlement ||
      !entitlement.enabled ||
      entitlement.validFrom > now ||
      (entitlement.validTo && entitlement.validTo < now)
    ) {
      throw new ForbiddenException('Capability is not contracted or enabled');
    }

    const eligibleCode = entitlement.capability.eligibleQualificationCode;
    if (eligibleCode) {
      const companyId = request.params?.companyId ?? request.headers['x-company-id'];
      if (!companyId) {
        throw new ForbiddenException('Company scope required for eligible capability');
      }
      const profile = await this.prisma.businessProfile.findFirst({
        where: {
          tenantId: request.tenantId,
          companyId,
          validFrom: { lte: now },
          OR: [{ validTo: null }, { validTo: { gte: now } }],
        },
        select: { qualificationCode: true },
      });
      const requestedQualification = (request as AuthRequest & {
        body?: { qualificationCode?: string };
      }).body?.qualificationCode;
      if (
        profile?.qualificationCode !== eligibleCode &&
        requestedQualification !== eligibleCode
      ) {
        throw new ForbiddenException('Company is not eligible for this capability');
      }
    }

    return true;
  }
}
