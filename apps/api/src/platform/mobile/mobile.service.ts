import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { FinancialService } from '../financial/financial.service.js';

@Injectable()
export class MobileService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(FinancialService) private readonly financial: FinancialService,
  ) {}

  async summary(input: { tenantId: string; companyId: string; from: string; to: string }) {
    const from = this.parseDate(input.from, 'from');
    const to = this.parseDate(input.to, 'to');
    if (to < from) {
      throw new BadRequestException('to must not precede from');
    }
    await this.ensureCompany(input.tenantId, input.companyId);

    const [cashFlow, openObligationsCount, recentEntries] = await Promise.all([
      this.financial.cashFlow({
        tenantId: input.tenantId,
        companyId: input.companyId,
        from: input.from,
        to: input.to,
      }),
      this.prisma.financialObligation.count({
        where: {
          tenantId: input.tenantId,
          companyId: input.companyId,
          status: { in: ['OPEN', 'PARTIALLY_SETTLED'] },
        },
      }),
      this.prisma.financialEntry.findMany({
        where: {
          tenantId: input.tenantId,
          companyId: input.companyId,
          occurredOn: { gte: from, lte: to },
        },
        select: {
          id: true,
          amount: true,
          direction: true,
          occurredOn: true,
          description: true,
        },
        orderBy: [{ occurredOn: 'desc' }, { createdAt: 'desc' }],
        take: 5,
      }),
    ]);

    return {
      period: { from: input.from, to: input.to },
      cashFlow,
      openObligationsCount,
      recentEntries,
    };
  }

  async quickEntry(input: {
    tenantId: string;
    companyId: string;
    accountId: string;
    categoryId: string;
    amount: string;
    occurredOn: string;
    description?: string;
  }) {
    return this.financial.createEntry(input);
  }

  private async ensureCompany(tenantId: string, companyId: string) {
    const company = await this.prisma.company.findFirst({
      where: { tenantId, id: companyId },
      select: { id: true },
    });
    if (!company) {
      throw new NotFoundException('Company not found in tenant scope');
    }
  }

  private parseDate(value: string, field: string): Date {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      throw new BadRequestException(`${field} must be a valid ISO-8601 date`);
    }
    return date;
  }
}
