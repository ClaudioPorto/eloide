import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';

@Injectable()
export class EnterpriseService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async provision(input: {
    tenantId: string;
    userId: string;
    organizationName: string;
    companyName: string;
    establishmentName: string;
  }) {
    const organizationName = input.organizationName.trim();
    const companyName = input.companyName.trim();
    const establishmentName = input.establishmentName.trim();
    if (!organizationName || !companyName || !establishmentName) {
      throw new BadRequestException('Organization, company and establishment names are required');
    }

    return this.prisma.$transaction(async (tx) => {
      const organization = await tx.organization.create({
        data: { tenantId: input.tenantId, name: organizationName },
      });
      const company = await tx.company.create({
        data: {
          tenantId: input.tenantId,
          organizationId: organization.id,
          name: companyName,
        },
      });
      const establishment = await tx.establishment.create({
        data: {
          tenantId: input.tenantId,
          companyId: company.id,
          name: establishmentName,
        },
      });

      await tx.membership.upsert({
        where: {
          userId_tenantId_organizationId_companyId_establishmentId: {
            userId: input.userId,
            tenantId: input.tenantId,
            organizationId: organization.id,
            companyId: company.id,
            establishmentId: establishment.id,
          },
        },
        create: {
          userId: input.userId,
          tenantId: input.tenantId,
          organizationId: organization.id,
          companyId: company.id,
          establishmentId: establishment.id,
          role: 'OWNER',
        },
        update: { role: 'OWNER' },
      });

      return { organization, company, establishment };
    });
  }

  async list(tenantId: string) {
    return this.prisma.organization.findMany({
      where: { tenantId },
      include: {
        companies: {
          include: { establishments: true },
          orderBy: { createdAt: 'asc' },
        },
      },
      orderBy: { createdAt: 'asc' },
    });
  }
}
