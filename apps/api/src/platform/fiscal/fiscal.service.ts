import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  FiscalComplianceStatus,
  FiscalComplianceType,
  FiscalLimitCategory,
  Prisma,
} from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service.js';

@Injectable()
export class FiscalService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async createRevenueRecord(input: {
    tenantId: string;
    companyId: string;
    recognizedOn: string;
    grossAmount: string;
    eligible?: boolean;
    description?: string;
  }) {
    await this.ensureCompany(input.tenantId, input.companyId);
    const recognizedOn = this.parseDate(input.recognizedOn, 'recognizedOn');
    const grossAmount = this.parseAmount(input.grossAmount, 'grossAmount');

    return this.prisma.fiscalRevenueRecord.create({
      data: {
        tenantId: input.tenantId,
        companyId: input.companyId,
        recognizedOn,
        grossAmount,
        eligible: input.eligible ?? true,
        description: input.description?.trim() || null,
      },
    });
  }

  async grossRevenueByPeriod(input: {
    tenantId: string;
    companyId: string;
    from: string;
    to: string;
  }) {
    await this.ensureCompany(input.tenantId, input.companyId);
    const from = this.parseDate(input.from, 'from');
    const to = this.parseDate(input.to, 'to');
    if (to < from) {
      throw new BadRequestException('to must not precede from');
    }

    const records = await this.prisma.fiscalRevenueRecord.findMany({
      where: {
        tenantId: input.tenantId,
        companyId: input.companyId,
        eligible: true,
        recognizedOn: { gte: from, lte: to },
      },
      select: { recognizedOn: true, grossAmount: true },
      orderBy: [{ recognizedOn: 'asc' }, { createdAt: 'asc' }],
    });

    const monthly = new Map<string, Prisma.Decimal>();
    let totalGrossRevenue = new Prisma.Decimal(0);
    for (const record of records) {
      const month = record.recognizedOn.toISOString().slice(0, 7);
      totalGrossRevenue = totalGrossRevenue.plus(record.grossAmount);
      monthly.set(month, (monthly.get(month) ?? new Prisma.Decimal(0)).plus(record.grossAmount));
    }

    return {
      from: input.from,
      to: input.to,
      totalGrossRevenue,
      recordsCount: records.length,
      byMonth: Array.from(monthly.entries()).map(([competence, grossRevenue]) => ({
        competence,
        grossRevenue,
      })),
    };
  }

  async createLimitRule(input: {
    tenantId: string;
    companyId: string;
    category: FiscalLimitCategory;
    annualLimitAmount: string;
    warningThresholdPercent: string;
    validFrom: string;
    validTo?: string;
    sourceUrl: string;
    sourceNote?: string;
    applicableQualificationCode?: string;
  }) {
    await this.ensureCompany(input.tenantId, input.companyId);
    const annualLimitAmount = this.parseAmount(
      input.annualLimitAmount,
      'annualLimitAmount',
      true,
    );
    const warningThresholdPercent = this.parsePercent(input.warningThresholdPercent);
    const validFrom = this.parseDate(input.validFrom, 'validFrom');
    const validTo = input.validTo ? this.parseDate(input.validTo, 'validTo') : null;
    if (validTo && validTo < validFrom) {
      throw new BadRequestException('validTo must not precede validFrom');
    }

    const sourceUrl = input.sourceUrl.trim();
    if (!sourceUrl) {
      throw new BadRequestException('sourceUrl is required');
    }
    const applicableQualificationCode = input.applicableQualificationCode?.trim() || null;

    const overlap = await this.prisma.fiscalLimitRule.findFirst({
      where: {
        tenantId: input.tenantId,
        companyId: input.companyId,
        category: input.category,
        applicableQualificationCode,
        validFrom: { lte: validTo ?? new Date('9999-12-31') },
        OR: [{ validTo: null }, { validTo: { gte: validFrom } }],
      },
      select: { id: true },
    });
    if (overlap) {
      throw new ConflictException(
        'Limit rule overlaps an existing rule for the same category and qualification',
      );
    }

    return this.prisma.fiscalLimitRule.create({
      data: {
        tenantId: input.tenantId,
        companyId: input.companyId,
        category: input.category,
        annualLimitAmount,
        warningThresholdPercent,
        validFrom,
        validTo,
        sourceUrl,
        sourceNote: input.sourceNote?.trim() || null,
        applicableQualificationCode,
      },
    });
  }

  async limitAlert(input: {
    tenantId: string;
    companyId: string;
    category: FiscalLimitCategory;
    from: string;
    to: string;
  }) {
    await this.ensureCompany(input.tenantId, input.companyId);
    const from = this.parseDate(input.from, 'from');
    const to = this.parseDate(input.to, 'to');
    if (to < from) {
      throw new BadRequestException('to must not precede from');
    }

    const latestProfile = await this.prisma.businessProfile.findFirst({
      where: {
        tenantId: input.tenantId,
        companyId: input.companyId,
        validFrom: { lte: to },
        OR: [{ validTo: null }, { validTo: { gte: from } }],
      },
      select: { qualificationCode: true },
      orderBy: [{ validFrom: 'desc' }, { createdAt: 'desc' }],
    });
    const qualificationCode = latestProfile?.qualificationCode ?? null;

    const rules = await this.prisma.fiscalLimitRule.findMany({
      where: {
        tenantId: input.tenantId,
        companyId: input.companyId,
        category: input.category,
        validFrom: { lte: to },
        AND: [
          { OR: [{ validTo: null }, { validTo: { gte: from } }] },
          qualificationCode
            ? {
                OR: [
                  { applicableQualificationCode: null },
                  { applicableQualificationCode: qualificationCode },
                ],
              }
            : { applicableQualificationCode: null },
        ],
      },
      orderBy: [{ validFrom: 'asc' }, { createdAt: 'asc' }],
    });

    const records = await this.prisma.fiscalRevenueRecord.findMany({
      where: {
        tenantId: input.tenantId,
        companyId: input.companyId,
        eligible: true,
        recognizedOn: { gte: from, lte: to },
      },
      select: { recognizedOn: true, grossAmount: true },
    });

    const applicableRevenue = records.reduce(
      (acc, record) => acc.plus(record.grossAmount),
      new Prisma.Decimal(0),
    );
    const applicableRuleCount = rules.length;

    let proportionalLimit = new Prisma.Decimal(0);
    let warningThresholdAmount = new Prisma.Decimal(0);
    for (const rule of rules) {
      const proportional = this.proportionalAnnualLimitForPeriod(
        rule.annualLimitAmount,
        rule.validFrom,
        rule.validTo,
        from,
        to,
      );
      proportionalLimit = proportionalLimit.plus(proportional);
      warningThresholdAmount = warningThresholdAmount.plus(
        proportional.mul(rule.warningThresholdPercent).div(100),
      );
    }

    let status: 'NO_RULE' | 'OK' | 'WARNING' | 'EXCEEDED' = 'NO_RULE';
    if (proportionalLimit.gt(0)) {
      if (applicableRevenue.gt(proportionalLimit)) {
        status = 'EXCEEDED';
      } else if (applicableRevenue.gte(warningThresholdAmount)) {
        status = 'WARNING';
      } else {
        status = 'OK';
      }
    }

    return {
      from: input.from,
      to: input.to,
      category: input.category,
      qualificationCode,
      status,
      applicableRuleCount,
      applicableRevenue,
      proportionalLimit,
      warningThresholdAmount,
      exceededBy: applicableRevenue.gt(proportionalLimit)
        ? applicableRevenue.minus(proportionalLimit)
        : new Prisma.Decimal(0),
      noAutoDisqualification: true,
    };
  }

  async createComplianceItem(input: {
    tenantId: string;
    companyId: string;
    type: FiscalComplianceType;
    competenceStart: string;
    competenceEnd: string;
    dueOn: string;
    amountDue?: string;
    sourceUrl?: string;
    sourceNote?: string;
    description?: string;
  }) {
    await this.ensureCompany(input.tenantId, input.companyId);
    const competenceStart = this.parseDate(input.competenceStart, 'competenceStart');
    const competenceEnd = this.parseDate(input.competenceEnd, 'competenceEnd');
    const dueOn = this.parseDate(input.dueOn, 'dueOn');
    if (competenceEnd < competenceStart) {
      throw new BadRequestException('competenceEnd must not precede competenceStart');
    }

    return this.prisma.fiscalComplianceItem.create({
      data: {
        tenantId: input.tenantId,
        companyId: input.companyId,
        type: input.type,
        competenceStart,
        competenceEnd,
        dueOn,
        amountDue: input.amountDue
          ? this.parseAmount(input.amountDue, 'amountDue')
          : null,
        sourceUrl: input.sourceUrl?.trim() || null,
        sourceNote: input.sourceNote?.trim() || null,
        description: input.description?.trim() || null,
      },
    });
  }

  async listComplianceItems(input: {
    tenantId: string;
    companyId: string;
    type?: FiscalComplianceType;
    status?: FiscalComplianceStatus;
    fromDueOn?: string;
    toDueOn?: string;
  }) {
    await this.ensureCompany(input.tenantId, input.companyId);
    const fromDueOn = input.fromDueOn ? this.parseDate(input.fromDueOn, 'fromDueOn') : undefined;
    const toDueOn = input.toDueOn ? this.parseDate(input.toDueOn, 'toDueOn') : undefined;
    if (fromDueOn && toDueOn && toDueOn < fromDueOn) {
      throw new BadRequestException('toDueOn must not precede fromDueOn');
    }

    const today = new Date();
    const items = await this.prisma.fiscalComplianceItem.findMany({
      where: {
        tenantId: input.tenantId,
        companyId: input.companyId,
        ...(input.type ? { type: input.type } : {}),
        ...(input.status ? { status: input.status } : {}),
        ...(
          fromDueOn || toDueOn
            ? {
                dueOn: {
                  ...(fromDueOn ? { gte: fromDueOn } : {}),
                  ...(toDueOn ? { lte: toDueOn } : {}),
                },
              }
            : {}
        ),
      },
      orderBy: [{ dueOn: 'asc' }, { createdAt: 'asc' }],
    });

    return items.map((item) => ({
      ...item,
      isOverdue: item.status === 'OPEN' && item.dueOn < today,
    }));
  }

  async completeComplianceItem(input: {
    tenantId: string;
    companyId: string;
    itemId: string;
    completedOn: string;
    completionProtocol?: string;
    completionNote?: string;
  }) {
    await this.ensureCompany(input.tenantId, input.companyId);
    const item = await this.prisma.fiscalComplianceItem.findFirst({
      where: {
        id: input.itemId,
        tenantId: input.tenantId,
        companyId: input.companyId,
      },
      select: { id: true, status: true },
    });
    if (!item) {
      throw new NotFoundException('Compliance item not found in company scope');
    }
    if (item.status === 'CANCELED') {
      throw new ConflictException('Canceled compliance item cannot be completed');
    }

    return this.prisma.fiscalComplianceItem.update({
      where: { id: input.itemId },
      data: {
        status: 'COMPLETED',
        completedOn: this.parseDate(input.completedOn, 'completedOn'),
        completionProtocol: input.completionProtocol?.trim() || null,
        completionNote: input.completionNote?.trim() || null,
      },
    });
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

  private parseAmount(amount: string, field: string, allowZero = false): Prisma.Decimal {
    const raw = amount.trim();
    if (!/^\d+(\.\d{1,2})?$/.test(raw)) {
      throw new BadRequestException(
        `${field} must be a positive decimal with up to 2 fraction digits`,
      );
    }
    const parsed = new Prisma.Decimal(raw);
    if (allowZero ? parsed.lt(0) : parsed.lte(0)) {
      throw new BadRequestException(
        `${field} must be ${allowZero ? 'zero or greater' : 'greater than zero'}`,
      );
    }
    return parsed;
  }

  private parsePercent(value: string): Prisma.Decimal {
    const percent = this.parseAmount(value, 'warningThresholdPercent');
    if (percent.gt(100)) {
      throw new BadRequestException('warningThresholdPercent must not exceed 100');
    }
    return percent;
  }

  private proportionalAnnualLimitForPeriod(
    annualLimit: Prisma.Decimal,
    ruleStart: Date,
    ruleEnd: Date | null,
    periodStart: Date,
    periodEnd: Date,
  ): Prisma.Decimal {
    const overlapStart = this.maxDate(ruleStart, periodStart);
    const overlapEnd = this.minDate(ruleEnd ?? periodEnd, periodEnd);
    if (overlapEnd < overlapStart) {
      return new Prisma.Decimal(0);
    }

    let cursor = new Date(Date.UTC(overlapStart.getUTCFullYear(), overlapStart.getUTCMonth(), overlapStart.getUTCDate()));
    const end = new Date(Date.UTC(overlapEnd.getUTCFullYear(), overlapEnd.getUTCMonth(), overlapEnd.getUTCDate()));
    let result = new Prisma.Decimal(0);

    while (cursor <= end) {
      const year = cursor.getUTCFullYear();
      const yearStart = new Date(Date.UTC(year, 0, 1));
      const yearEnd = new Date(Date.UTC(year, 11, 31));
      const segmentEnd = this.minDate(end, yearEnd);
      const daysInSegment = this.inclusiveDays(cursor, segmentEnd);
      const daysInYear = this.inclusiveDays(yearStart, yearEnd);
      result = result.plus(annualLimit.mul(daysInSegment).div(daysInYear));
      cursor = new Date(Date.UTC(year + 1, 0, 1));
    }

    return result;
  }

  private inclusiveDays(start: Date, end: Date): number {
    const startUtc = Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate());
    const endUtc = Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), end.getUTCDate());
    return Math.floor((endUtc - startUtc) / 86_400_000) + 1;
  }

  private maxDate(a: Date, b: Date): Date {
    return a > b ? a : b;
  }

  private minDate(a: Date, b: Date): Date {
    return a < b ? a : b;
  }
}
