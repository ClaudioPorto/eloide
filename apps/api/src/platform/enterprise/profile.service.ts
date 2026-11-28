import { BadRequestException, ConflictException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { ClassificationKind } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service.js';

export type BusinessProfileInput = {
  companyId: string;
  legalNatureCode: string;
  legalFormCode?: string;
  qualificationCode: string;
  officialSizeCode: string;
  taxRegimeCode: string;
  taxSystemCode: string;
  economicActivityCode?: string;
  validFrom: string;
  validTo?: string;
  sourceUrl?: string;
  sourceNote?: string;
};

@Injectable()
export class ProfileService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async catalog(kind?: ClassificationKind, date = new Date()) {
    return this.prisma.classificationCatalog.findMany({
      where: {
        ...(kind ? { kind } : {}),
        validFrom: { lte: date },
        OR: [{ validTo: null }, { validTo: { gte: date } }],
      },
      orderBy: [{ kind: 'asc' }, { code: 'asc' }, { validFrom: 'desc' }],
    });
  }

  async create(tenantId: string, input: BusinessProfileInput) {
    const company = await this.prisma.company.findFirst({
      where: { tenantId, id: input.companyId },
      select: { id: true },
    });
    if (!company) {
      throw new NotFoundException('Company not found in tenant');
    }

    const validFrom = this.parseDate(input.validFrom, 'validFrom');
    const validTo = input.validTo ? this.parseDate(input.validTo, 'validTo') : null;
    if (validTo && validTo < validFrom) {
      throw new BadRequestException('validTo must not precede validFrom');
    }

    await this.validateCatalog(tenantId, ClassificationKind.LEGAL_NATURE, input.legalNatureCode, validFrom);
    await this.validateCatalog(tenantId, ClassificationKind.QUALIFICATION, input.qualificationCode, validFrom);
    await this.validateCatalog(tenantId, ClassificationKind.OFFICIAL_SIZE, input.officialSizeCode, validFrom);
    await this.validateCatalog(tenantId, ClassificationKind.TAX_REGIME, input.taxRegimeCode, validFrom);
    await this.validateCatalog(tenantId, ClassificationKind.TAX_SYSTEM, input.taxSystemCode, validFrom);
    if (input.legalFormCode) {
      await this.validateCatalog(tenantId, ClassificationKind.LEGAL_FORM, input.legalFormCode, validFrom);
    }

    const overlap = await this.prisma.businessProfile.findFirst({
      where: {
        tenantId,
        companyId: input.companyId,
        validFrom: { lte: validTo ?? validFrom },
        OR: [{ validTo: null }, { validTo: { gte: validFrom } }],
      },
      select: { id: true },
    });
    if (overlap) {
      throw new ConflictException('Business profile periods must not overlap');
    }

    return this.prisma.businessProfile.create({
      data: {
        tenantId,
        companyId: input.companyId,
        legalNatureCode: input.legalNatureCode,
        legalFormCode: input.legalFormCode,
        qualificationCode: input.qualificationCode,
        officialSizeCode: input.officialSizeCode,
        taxRegimeCode: input.taxRegimeCode,
        taxSystemCode: input.taxSystemCode,
        economicActivityCode: input.economicActivityCode?.trim() || null,
        validFrom,
        validTo,
        sourceUrl: input.sourceUrl?.trim() || null,
        sourceNote: input.sourceNote?.trim() || null,
      },
    });
  }

  async list(tenantId: string, companyId: string) {
    const company = await this.prisma.company.findFirst({
      where: { tenantId, id: companyId },
      select: { id: true },
    });
    if (!company) {
      throw new NotFoundException('Company not found in tenant');
    }
    return this.prisma.businessProfile.findMany({
      where: { tenantId, companyId },
      orderBy: { validFrom: 'desc' },
    });
  }

  private parseDate(value: string, field: string): Date {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      throw new BadRequestException(`${field} must use YYYY-MM-DD`);
    }
    const date = new Date(`${value}T00:00:00.000Z`);
    if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
      throw new BadRequestException(`${field} is not a valid date`);
    }
    return date;
  }

  private async validateCatalog(
    _tenantId: string,
    kind: ClassificationKind,
    code: string,
    date: Date,
  ) {
    const entry = await this.prisma.classificationCatalog.findFirst({
      where: {
        kind,
        code,
        validFrom: { lte: date },
        OR: [{ validTo: null }, { validTo: { gte: date } }],
      },
      select: { id: true },
    });
    if (!entry) {
      throw new BadRequestException(`Code ${code} is not valid for ${kind}`);
    }
  }
}
