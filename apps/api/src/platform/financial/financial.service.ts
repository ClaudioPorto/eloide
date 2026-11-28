import { BadRequestException, ConflictException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  FinancialAccountType,
  FinancialCategoryDirection,
  FinancialObligationStatus,
  Prisma,
} from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service.js';

@Injectable()
export class FinancialService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async listAccounts(tenantId: string, companyId: string, includeArchived: boolean) {
    await this.ensureCompany(tenantId, companyId);
    return this.prisma.financialAccount.findMany({
      where: {
        tenantId,
        companyId,
        ...(includeArchived ? {} : { archivedAt: null }),
      },
      orderBy: [{ archivedAt: 'asc' }, { createdAt: 'asc' }],
    });
  }

  async createAccount(input: {
    tenantId: string;
    companyId: string;
    name: string;
    type: FinancialAccountType;
  }) {
    await this.ensureCompany(input.tenantId, input.companyId);
    const name = input.name.trim();
    if (!name) {
      throw new BadRequestException('Account name is required');
    }

    const exists = await this.prisma.financialAccount.findFirst({
      where: {
        tenantId: input.tenantId,
        companyId: input.companyId,
        archivedAt: null,
        name: { equals: name, mode: 'insensitive' },
      },
      select: { id: true },
    });
    if (exists) {
      throw new ConflictException('Active account with this name already exists');
    }

    return this.prisma.financialAccount.create({
      data: {
        tenantId: input.tenantId,
        companyId: input.companyId,
        name,
        type: input.type,
      },
    });
  }

  async archiveAccount(tenantId: string, companyId: string, accountId: string) {
    const inUse = await this.prisma.financialEntry.count({
      where: { tenantId, companyId, accountId },
    });
    if (inUse > 0) {
      throw new ConflictException('Account cannot be archived while it has financial entries');
    }
    const updated = await this.prisma.financialAccount.updateMany({
      where: {
        id: accountId,
        tenantId,
        companyId,
        archivedAt: null,
      },
      data: { archivedAt: new Date() },
    });
    if (!updated.count) {
      throw new NotFoundException('Active account not found in company scope');
    }
    return { archived: true };
  }

  async updateAccount(input: {
    tenantId: string;
    companyId: string;
    accountId: string;
    name: string;
    type: FinancialAccountType;
  }) {
    await this.ensureCompany(input.tenantId, input.companyId);
    const name = input.name.trim();
    if (!name) {
      throw new BadRequestException('Account name is required');
    }
    const duplicate = await this.prisma.financialAccount.findFirst({
      where: {
        tenantId: input.tenantId,
        companyId: input.companyId,
        archivedAt: null,
        id: { not: input.accountId },
        name: { equals: name, mode: 'insensitive' },
      },
      select: { id: true },
    });
    if (duplicate) {
      throw new ConflictException('Active account with this name already exists');
    }
    const updated = await this.prisma.financialAccount.updateMany({
      where: {
        id: input.accountId,
        tenantId: input.tenantId,
        companyId: input.companyId,
        archivedAt: null,
      },
      data: { name, type: input.type },
    });
    if (!updated.count) {
      throw new NotFoundException('Active account not found in company scope');
    }
    return this.prisma.financialAccount.findUnique({
      where: { id: input.accountId },
    });
  }

  async listCategories(tenantId: string, companyId: string, includeArchived: boolean) {
    await this.ensureCompany(tenantId, companyId);
    return this.prisma.financialCategory.findMany({
      where: {
        tenantId,
        companyId,
        ...(includeArchived ? {} : { archivedAt: null }),
      },
      orderBy: [{ archivedAt: 'asc' }, { createdAt: 'asc' }],
    });
  }

  async createCategory(input: {
    tenantId: string;
    companyId: string;
    name: string;
    direction: FinancialCategoryDirection;
  }) {
    await this.ensureCompany(input.tenantId, input.companyId);
    const name = input.name.trim();
    if (!name) {
      throw new BadRequestException('Category name is required');
    }

    const exists = await this.prisma.financialCategory.findFirst({
      where: {
        tenantId: input.tenantId,
        companyId: input.companyId,
        direction: input.direction,
        archivedAt: null,
        name: { equals: name, mode: 'insensitive' },
      },
      select: { id: true },
    });
    if (exists) {
      throw new ConflictException('Active category with this name already exists');
    }

    return this.prisma.financialCategory.create({
      data: {
        tenantId: input.tenantId,
        companyId: input.companyId,
        name,
        direction: input.direction,
      },
    });
  }

  async archiveCategory(tenantId: string, companyId: string, categoryId: string) {
    const [entryCount, obligationCount] = await Promise.all([
      this.prisma.financialEntry.count({ where: { tenantId, companyId, categoryId } }),
      this.prisma.financialObligation.count({ where: { tenantId, companyId, categoryId } }),
    ]);
    if (entryCount > 0 || obligationCount > 0) {
      throw new ConflictException('Category cannot be archived while it has financial records');
    }
    const updated = await this.prisma.financialCategory.updateMany({
      where: {
        id: categoryId,
        tenantId,
        companyId,
        archivedAt: null,
      },
      data: { archivedAt: new Date() },
    });
    if (!updated.count) {
      throw new NotFoundException('Active category not found in company scope');
    }
    return { archived: true };
  }

  async updateCategory(input: {
    tenantId: string;
    companyId: string;
    categoryId: string;
    name: string;
    direction: FinancialCategoryDirection;
  }) {
    await this.ensureCompany(input.tenantId, input.companyId);
    const name = input.name.trim();
    if (!name) {
      throw new BadRequestException('Category name is required');
    }
    const duplicate = await this.prisma.financialCategory.findFirst({
      where: {
        tenantId: input.tenantId,
        companyId: input.companyId,
        archivedAt: null,
        direction: input.direction,
        id: { not: input.categoryId },
        name: { equals: name, mode: 'insensitive' },
      },
      select: { id: true },
    });
    if (duplicate) {
      throw new ConflictException('Active category with this name already exists');
    }
    const updated = await this.prisma.financialCategory.updateMany({
      where: {
        id: input.categoryId,
        tenantId: input.tenantId,
        companyId: input.companyId,
        archivedAt: null,
      },
      data: { name, direction: input.direction },
    });
    if (!updated.count) {
      throw new NotFoundException('Active category not found in company scope');
    }
    return this.prisma.financialCategory.findUnique({
      where: { id: input.categoryId },
    });
  }

  async listEntries(input: {
    tenantId: string;
    companyId: string;
    from?: string;
    to?: string;
    direction?: FinancialCategoryDirection;
  }) {
    await this.ensureCompany(input.tenantId, input.companyId);
    const from = input.from ? this.parseDate(input.from, 'from') : undefined;
    const to = input.to ? this.parseDate(input.to, 'to') : undefined;
    if (from && to && to < from) {
      throw new BadRequestException('to must not precede from');
    }

    return this.prisma.financialEntry.findMany({
      where: {
        tenantId: input.tenantId,
        companyId: input.companyId,
        ...(input.direction ? { direction: input.direction } : {}),
        ...(from || to
          ? {
              occurredOn: {
                ...(from ? { gte: from } : {}),
                ...(to ? { lte: to } : {}),
              },
            }
          : {}),
      },
      orderBy: [{ occurredOn: 'desc' }, { createdAt: 'desc' }],
    });
  }

  async cashFlow(input: {
    tenantId: string;
    companyId: string;
    from: string;
    to: string;
    openingBalance?: string;
  }) {
    await this.ensureCompany(input.tenantId, input.companyId);
    const from = this.parseDate(input.from, 'from');
    const to = this.parseDate(input.to, 'to');
    if (to < from) {
      throw new BadRequestException('to must not precede from');
    }

    const openingBalance = input.openingBalance
      ? this.parseSignedAmount(input.openingBalance, 'openingBalance')
      : new Prisma.Decimal(0);

    const [incomeAggregate, expenseAggregate] = await Promise.all([
      this.prisma.financialEntry.aggregate({
        where: {
          tenantId: input.tenantId,
          companyId: input.companyId,
          direction: 'INCOME',
          occurredOn: { gte: from, lte: to },
        },
        _sum: { amount: true },
      }),
      this.prisma.financialEntry.aggregate({
        where: {
          tenantId: input.tenantId,
          companyId: input.companyId,
          direction: 'EXPENSE',
          occurredOn: { gte: from, lte: to },
        },
        _sum: { amount: true },
      }),
    ]);

    const incomeSettled = incomeAggregate._sum.amount ?? new Prisma.Decimal(0);
    const expenseSettled = expenseAggregate._sum.amount ?? new Prisma.Decimal(0);
    const netSettled = incomeSettled.minus(expenseSettled);
    const closingBalance = openingBalance.plus(netSettled);

    return {
      from: input.from,
      to: input.to,
      openingBalance,
      incomeSettled,
      expenseSettled,
      netSettled,
      closingBalance,
    };
  }

  async managerialResult(input: {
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

    const [
      manualIncomeAggregate,
      manualExpenseAggregate,
      obligationIncomeAggregate,
      obligationExpenseAggregate,
    ] = await Promise.all([
      this.prisma.financialEntry.aggregate({
        where: {
          tenantId: input.tenantId,
          companyId: input.companyId,
          direction: 'INCOME',
          occurredOn: { gte: from, lte: to },
          obligationSettlements: { none: {} },
        },
        _sum: { amount: true },
      }),
      this.prisma.financialEntry.aggregate({
        where: {
          tenantId: input.tenantId,
          companyId: input.companyId,
          direction: 'EXPENSE',
          occurredOn: { gte: from, lte: to },
          obligationSettlements: { none: {} },
        },
        _sum: { amount: true },
      }),
      this.prisma.financialObligation.aggregate({
        where: {
          tenantId: input.tenantId,
          companyId: input.companyId,
          direction: 'INCOME',
          dueOn: { gte: from, lte: to },
          status: { not: 'CANCELED' },
        },
        _sum: { totalAmount: true },
      }),
      this.prisma.financialObligation.aggregate({
        where: {
          tenantId: input.tenantId,
          companyId: input.companyId,
          direction: 'EXPENSE',
          dueOn: { gte: from, lte: to },
          status: { not: 'CANCELED' },
        },
        _sum: { totalAmount: true },
      }),
    ]);

    const manualIncome = manualIncomeAggregate._sum.amount ?? new Prisma.Decimal(0);
    const manualExpense = manualExpenseAggregate._sum.amount ?? new Prisma.Decimal(0);
    const obligationIncome = obligationIncomeAggregate._sum.totalAmount ?? new Prisma.Decimal(0);
    const obligationExpense = obligationExpenseAggregate._sum.totalAmount ?? new Prisma.Decimal(0);
    const incomeByCompetence = manualIncome.plus(obligationIncome);
    const expenseByCompetence = manualExpense.plus(obligationExpense);
    const netResult = incomeByCompetence.minus(expenseByCompetence);

    return {
      from: input.from,
      to: input.to,
      incomeByCompetence,
      expenseByCompetence,
      netResult,
      breakdown: {
        manualIncome,
        manualExpense,
        obligationIncome,
        obligationExpense,
      },
    };
  }

  async createEntry(input: {
    tenantId: string;
    companyId: string;
    accountId: string;
    categoryId: string;
    amount: string;
    occurredOn: string;
    description?: string;
  }) {
    await this.ensureCompany(input.tenantId, input.companyId);
    const amount = this.parseAmount(input.amount);
    const occurredOn = this.parseDate(input.occurredOn, 'occurredOn');
    const { categoryDirection } = await this.ensureAccountAndCategoryScope({
      tenantId: input.tenantId,
      companyId: input.companyId,
      accountId: input.accountId,
      categoryId: input.categoryId,
    });

    return this.prisma.financialEntry.create({
      data: {
        tenantId: input.tenantId,
        companyId: input.companyId,
        accountId: input.accountId,
        categoryId: input.categoryId,
        direction: categoryDirection,
        amount,
        occurredOn,
        description: input.description?.trim() || null,
      },
    });
  }

  async correctEntry(input: {
    tenantId: string;
    companyId: string;
    entryId: string;
    changedByUserId?: string;
    reason: string;
    accountId?: string;
    categoryId?: string;
    amount?: string;
    occurredOn?: string;
    description?: string | null;
  }) {
    const reason = input.reason.trim();
    if (!reason) {
      throw new BadRequestException('Correction reason is required');
    }

    const entry = await this.prisma.financialEntry.findFirst({
      where: {
        id: input.entryId,
        tenantId: input.tenantId,
        companyId: input.companyId,
      },
    });
    if (!entry) {
      throw new NotFoundException('Entry not found in company scope');
    }

    const nextAccountId = input.accountId ?? entry.accountId;
    const nextCategoryId = input.categoryId ?? entry.categoryId;
    const { categoryDirection } = await this.ensureAccountAndCategoryScope({
      tenantId: input.tenantId,
      companyId: input.companyId,
      accountId: nextAccountId,
      categoryId: nextCategoryId,
    });

    const nextAmount = input.amount ? this.parseAmount(input.amount) : entry.amount;
    const nextOccurredOn = input.occurredOn
      ? this.parseDate(input.occurredOn, 'occurredOn')
      : entry.occurredOn;
    const nextDescription = input.description === undefined
      ? entry.description
      : input.description?.trim() || null;

    const changed = (
      entry.accountId !== nextAccountId ||
      entry.categoryId !== nextCategoryId ||
      !entry.amount.equals(nextAmount) ||
      entry.occurredOn.getTime() !== nextOccurredOn.getTime() ||
      (entry.description ?? null) !== (nextDescription ?? null) ||
      entry.direction !== categoryDirection
    );
    if (!changed) {
      throw new ConflictException('Correction does not change entry fields');
    }

    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.financialEntry.update({
        where: { id: entry.id },
        data: {
          accountId: nextAccountId,
          categoryId: nextCategoryId,
          direction: categoryDirection,
          amount: nextAmount,
          occurredOn: nextOccurredOn,
          description: nextDescription,
        },
      });

      await tx.financialEntryRevision.create({
        data: {
          entryId: entry.id,
          changedByUserId: input.changedByUserId ?? null,
          reason,
          previousAccountId: entry.accountId,
          previousCategoryId: entry.categoryId,
          previousDirection: entry.direction,
          previousAmount: entry.amount,
          previousOccurredOn: entry.occurredOn,
          previousDescription: entry.description,
          nextAccountId,
          nextCategoryId,
          nextDirection: categoryDirection,
          nextAmount,
          nextOccurredOn,
          nextDescription,
        },
      });

      return updated;
    });
  }

  async listEntryRevisions(tenantId: string, companyId: string, entryId: string) {
    const entry = await this.prisma.financialEntry.findFirst({
      where: { id: entryId, tenantId, companyId },
      select: { id: true },
    });
    if (!entry) {
      throw new NotFoundException('Entry not found in company scope');
    }
    return this.prisma.financialEntryRevision.findMany({
      where: { entryId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async listObligations(input: {
    tenantId: string;
    companyId: string;
    status?: FinancialObligationStatus;
  }) {
    await this.ensureCompany(input.tenantId, input.companyId);
    return this.prisma.financialObligation.findMany({
      where: {
        tenantId: input.tenantId,
        companyId: input.companyId,
        ...(input.status ? { status: input.status } : {}),
      },
      orderBy: [{ dueOn: 'asc' }, { createdAt: 'asc' }],
    });
  }

  async createObligation(input: {
    tenantId: string;
    companyId: string;
    categoryId: string;
    totalAmount: string;
    dueOn: string;
    description?: string;
  }) {
    await this.ensureCompany(input.tenantId, input.companyId);
    const totalAmount = this.parseAmount(input.totalAmount);
    const dueOn = this.parseDate(input.dueOn, 'dueOn');
    const category = await this.prisma.financialCategory.findFirst({
      where: {
        id: input.categoryId,
        tenantId: input.tenantId,
        companyId: input.companyId,
        archivedAt: null,
      },
      select: { direction: true },
    });
    if (!category) {
      throw new NotFoundException('Active category not found in company scope');
    }

    return this.prisma.financialObligation.create({
      data: {
        tenantId: input.tenantId,
        companyId: input.companyId,
        categoryId: input.categoryId,
        direction: category.direction,
        totalAmount,
        dueOn,
        description: input.description?.trim() || null,
      },
    });
  }

  async settleObligation(input: {
    tenantId: string;
    companyId: string;
    obligationId: string;
    accountId: string;
    amount: string;
    settledOn: string;
    idempotencyKey: string;
    description?: string;
  }) {
    await this.ensureCompany(input.tenantId, input.companyId);
    const amount = this.parseAmount(input.amount);
    const settledOn = this.parseDate(input.settledOn, 'settledOn');
    const idempotencyKey = input.idempotencyKey.trim();
    if (!idempotencyKey) {
      throw new BadRequestException('idempotencyKey is required');
    }
    const description = input.description?.trim() || null;

    try {
      return await this.prisma.$transaction(async (tx) => {
        const obligation = await tx.financialObligation.findFirst({
          where: {
            id: input.obligationId,
            tenantId: input.tenantId,
            companyId: input.companyId,
          },
        });
        if (!obligation) {
          throw new NotFoundException('Obligation not found in company scope');
        }
        if (obligation.status === 'CANCELED') {
          throw new ConflictException('Canceled obligations cannot be settled');
        }
        if (obligation.status === 'SETTLED') {
          throw new ConflictException('Obligation is already settled');
        }

        const existing = await tx.financialObligationSettlement.findFirst({
          where: {
            obligationId: obligation.id,
            idempotencyKey,
          },
          include: { entry: true },
        });
        if (existing) {
          return existing;
        }

        const account = await tx.financialAccount.findFirst({
          where: {
            id: input.accountId,
            tenantId: input.tenantId,
            companyId: input.companyId,
            archivedAt: null,
          },
          select: { id: true },
        });
        if (!account) {
          throw new NotFoundException('Active account not found in company scope');
        }

        const remaining = obligation.totalAmount.minus(obligation.settledAmount);
        if (amount.gt(remaining)) {
          throw new ConflictException('Settlement amount exceeds remaining balance');
        }

        const entry = await tx.financialEntry.create({
          data: {
            tenantId: input.tenantId,
            companyId: input.companyId,
            accountId: input.accountId,
            categoryId: obligation.categoryId,
            direction: obligation.direction,
            amount,
            occurredOn: settledOn,
            description: description ?? obligation.description ?? null,
          },
        });

        const settlement = await tx.financialObligationSettlement.create({
          data: {
            tenantId: input.tenantId,
            companyId: input.companyId,
            obligationId: obligation.id,
            entryId: entry.id,
            amount,
            settledOn,
            idempotencyKey,
            description,
          },
          include: { entry: true },
        });

        const nextSettledAmount = obligation.settledAmount.plus(amount);
        const nextStatus: FinancialObligationStatus = nextSettledAmount.eq(obligation.totalAmount)
          ? 'SETTLED'
          : 'PARTIALLY_SETTLED';

        await tx.financialObligation.update({
          where: { id: obligation.id },
          data: {
            settledAmount: nextSettledAmount,
            status: nextStatus,
          },
        });

        return settlement;
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('Settlement idempotency key already used');
      }
      throw error;
    }
  }

  async listObligationSettlements(tenantId: string, companyId: string, obligationId: string) {
    const obligation = await this.prisma.financialObligation.findFirst({
      where: { id: obligationId, tenantId, companyId },
      select: { id: true },
    });
    if (!obligation) {
      throw new NotFoundException('Obligation not found in company scope');
    }

    return this.prisma.financialObligationSettlement.findMany({
      where: { obligationId, tenantId, companyId },
      orderBy: [{ settledOn: 'asc' }, { createdAt: 'asc' }],
    });
  }

  private async ensureCompany(tenantId: string, companyId: string) {
    const company = await this.prisma.company.findFirst({
      where: { tenantId, id: companyId },
      select: { id: true },
    });
    if (!company) {
      throw new NotFoundException('Company not found in tenant');
    }
  }

  private parseAmount(amount: string): Prisma.Decimal {
    const raw = amount.trim();
    if (!/^\d+(\.\d{1,2})?$/.test(raw)) {
      throw new BadRequestException('Amount must be a positive decimal with up to 2 fraction digits');
    }
    const parsed = new Prisma.Decimal(raw);
    if (parsed.lte(0)) {
      throw new BadRequestException('Amount must be greater than zero');
    }
    return parsed;
  }

  private parseSignedAmount(amount: string, field: string): Prisma.Decimal {
    const raw = amount.trim();
    if (!/^-?\d+(\.\d{1,2})?$/.test(raw)) {
      throw new BadRequestException(`${field} must be a decimal with up to 2 fraction digits`);
    }
    return new Prisma.Decimal(raw);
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

  private async ensureAccountAndCategoryScope(input: {
    tenantId: string;
    companyId: string;
    accountId: string;
    categoryId: string;
  }) {
    const [account, category] = await Promise.all([
      this.prisma.financialAccount.findFirst({
        where: {
          id: input.accountId,
          tenantId: input.tenantId,
          companyId: input.companyId,
          archivedAt: null,
        },
        select: { id: true },
      }),
      this.prisma.financialCategory.findFirst({
        where: {
          id: input.categoryId,
          tenantId: input.tenantId,
          companyId: input.companyId,
          archivedAt: null,
        },
        select: { direction: true },
      }),
    ]);

    if (!account) {
      throw new NotFoundException('Active account not found in company scope');
    }
    if (!category) {
      throw new NotFoundException('Active category not found in company scope');
    }
    return { categoryDirection: category.direction };
  }
}
