import {
  Body,
  BadRequestException,
  Controller,
  Get,
  Inject,
  Param,
  ParseBoolPipe,
  ParseEnumPipe,
  Patch,
  Post,
  Query,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import {
  FinancialAccountType,
  FinancialCategoryDirection,
  FinancialObligationStatus,
} from '@prisma/client';
import { AuthGuard } from '../auth/auth.guard.js';
import type { AuthRequest } from '../auth/auth.types.js';
import { CapabilityGuard } from '../auth/capability.guard.js';
import { RequireCapability } from '../auth/require-capability.decorator.js';
import { TenantRoleGuard } from '../auth/tenant-role.guard.js';
import { FinancialService } from './financial.service.js';

@Controller('financial')
@UseGuards(AuthGuard)
export class FinancialController {
  constructor(@Inject(FinancialService) private readonly financial: FinancialService) {}

  @Get('companies/:companyId/accounts')
  @UseGuards(CapabilityGuard)
  @RequireCapability('financial.read')
  listAccounts(
    @Req() request: AuthRequest,
    @Param('companyId') companyId: string,
    @Query('includeArchived', new ParseBoolPipe({ optional: true })) includeArchived?: boolean,
  ) {
    if (!request.tenantId) {
      throw new UnauthorizedException('Tenant scope required');
    }
    return this.financial.listAccounts(request.tenantId, companyId, Boolean(includeArchived));
  }

  @Post('companies/:companyId/accounts')
  @UseGuards(TenantRoleGuard, CapabilityGuard)
  @RequireCapability('financial.write')
  createAccount(
    @Req() request: AuthRequest,
    @Param('companyId') companyId: string,
    @Body() body: { name: string; type: FinancialAccountType },
  ) {
    return this.financial.createAccount({
      tenantId: request.tenantId!,
      companyId,
      name: body.name,
      type: body.type,
    });
  }

  @Patch('companies/:companyId/accounts/:accountId/archive')
  @UseGuards(TenantRoleGuard, CapabilityGuard)
  @RequireCapability('financial.write')
  archiveAccount(
    @Req() request: AuthRequest,
    @Param('companyId') companyId: string,
    @Param('accountId') accountId: string,
  ) {
    return this.financial.archiveAccount(request.tenantId!, companyId, accountId);
  }

  @Patch('companies/:companyId/accounts/:accountId')
  @UseGuards(TenantRoleGuard, CapabilityGuard)
  @RequireCapability('financial.write')
  updateAccount(
    @Req() request: AuthRequest,
    @Param('companyId') companyId: string,
    @Param('accountId') accountId: string,
    @Body() body: { name: string; type: FinancialAccountType },
  ) {
    return this.financial.updateAccount({
      tenantId: request.tenantId!,
      companyId,
      accountId,
      name: body.name,
      type: body.type,
    });
  }

  @Get('companies/:companyId/categories')
  @UseGuards(CapabilityGuard)
  @RequireCapability('financial.read')
  listCategories(
    @Req() request: AuthRequest,
    @Param('companyId') companyId: string,
    @Query('includeArchived', new ParseBoolPipe({ optional: true })) includeArchived?: boolean,
  ) {
    if (!request.tenantId) {
      throw new UnauthorizedException('Tenant scope required');
    }
    return this.financial.listCategories(request.tenantId, companyId, Boolean(includeArchived));
  }

  @Get('companies/:companyId/entries')
  @UseGuards(CapabilityGuard)
  @RequireCapability('financial.read')
  listEntries(
    @Req() request: AuthRequest,
    @Param('companyId') companyId: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('direction', new ParseEnumPipe(FinancialCategoryDirection, { optional: true }))
    direction?: FinancialCategoryDirection,
  ) {
    if (!request.tenantId) {
      throw new UnauthorizedException('Tenant scope required');
    }
    return this.financial.listEntries({
      tenantId: request.tenantId,
      companyId,
      from,
      to,
      direction,
    });
  }

  @Get('companies/:companyId/cash-flow')
  @UseGuards(CapabilityGuard)
  @RequireCapability('financial.read')
  cashFlow(
    @Req() request: AuthRequest,
    @Param('companyId') companyId: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('openingBalance') openingBalance?: string,
  ) {
    if (!request.tenantId) {
      throw new UnauthorizedException('Tenant scope required');
    }
    if (!from || !to) {
      throw new BadRequestException('from and to are required');
    }
    return this.financial.cashFlow({
      tenantId: request.tenantId,
      companyId,
      from,
      to,
      openingBalance,
    });
  }

  @Get('companies/:companyId/managerial-result')
  @UseGuards(CapabilityGuard)
  @RequireCapability('financial.read')
  managerialResult(
    @Req() request: AuthRequest,
    @Param('companyId') companyId: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    if (!request.tenantId) {
      throw new UnauthorizedException('Tenant scope required');
    }
    if (!from || !to) {
      throw new BadRequestException('from and to are required');
    }
    return this.financial.managerialResult({
      tenantId: request.tenantId,
      companyId,
      from,
      to,
    });
  }

  @Post('companies/:companyId/entries')
  @UseGuards(TenantRoleGuard, CapabilityGuard)
  @RequireCapability('financial.write')
  createEntry(
    @Req() request: AuthRequest,
    @Param('companyId') companyId: string,
    @Body() body: { accountId: string; categoryId: string; amount: string; occurredOn: string; description?: string },
  ) {
    if (!request.tenantId) {
      throw new UnauthorizedException('Tenant scope required');
    }
    return this.financial.createEntry({
      tenantId: request.tenantId,
      companyId,
      accountId: body.accountId,
      categoryId: body.categoryId,
      amount: body.amount,
      occurredOn: body.occurredOn,
      description: body.description,
    });
  }

  @Patch('companies/:companyId/entries/:entryId/correct')
  @UseGuards(TenantRoleGuard, CapabilityGuard)
  @RequireCapability('financial.write')
  correctEntry(
    @Req() request: AuthRequest,
    @Param('companyId') companyId: string,
    @Param('entryId') entryId: string,
    @Body() body: {
      reason: string;
      accountId?: string;
      categoryId?: string;
      amount?: string;
      occurredOn?: string;
      description?: string | null;
    },
  ) {
    if (!request.tenantId) {
      throw new UnauthorizedException('Tenant scope required');
    }
    return this.financial.correctEntry({
      tenantId: request.tenantId,
      companyId,
      entryId,
      changedByUserId: request.authUser?.id,
      reason: body.reason,
      accountId: body.accountId,
      categoryId: body.categoryId,
      amount: body.amount,
      occurredOn: body.occurredOn,
      description: body.description,
    });
  }

  @Get('companies/:companyId/entries/:entryId/revisions')
  @UseGuards(CapabilityGuard)
  @RequireCapability('financial.read')
  listEntryRevisions(
    @Req() request: AuthRequest,
    @Param('companyId') companyId: string,
    @Param('entryId') entryId: string,
  ) {
    if (!request.tenantId) {
      throw new UnauthorizedException('Tenant scope required');
    }
    return this.financial.listEntryRevisions(request.tenantId, companyId, entryId);
  }

  @Post('companies/:companyId/categories')
  @UseGuards(TenantRoleGuard, CapabilityGuard)
  @RequireCapability('financial.write')
  createCategory(
    @Req() request: AuthRequest,
    @Param('companyId') companyId: string,
    @Body() body: { name: string; direction: FinancialCategoryDirection },
  ) {
    return this.financial.createCategory({
      tenantId: request.tenantId!,
      companyId,
      name: body.name,
      direction: body.direction,
    });
  }

  @Get('companies/:companyId/obligations')
  @UseGuards(CapabilityGuard)
  @RequireCapability('financial.read')
  listObligations(
    @Req() request: AuthRequest,
    @Param('companyId') companyId: string,
    @Query('status', new ParseEnumPipe(FinancialObligationStatus, { optional: true }))
    status?: FinancialObligationStatus,
  ) {
    if (!request.tenantId) {
      throw new UnauthorizedException('Tenant scope required');
    }
    return this.financial.listObligations({
      tenantId: request.tenantId,
      companyId,
      status,
    });
  }

  @Post('companies/:companyId/obligations')
  @UseGuards(TenantRoleGuard, CapabilityGuard)
  @RequireCapability('financial.write')
  createObligation(
    @Req() request: AuthRequest,
    @Param('companyId') companyId: string,
    @Body() body: { categoryId: string; totalAmount: string; dueOn: string; description?: string },
  ) {
    if (!request.tenantId) {
      throw new UnauthorizedException('Tenant scope required');
    }
    return this.financial.createObligation({
      tenantId: request.tenantId,
      companyId,
      categoryId: body.categoryId,
      totalAmount: body.totalAmount,
      dueOn: body.dueOn,
      description: body.description,
    });
  }

  @Get('companies/:companyId/obligations/:obligationId/settlements')
  @UseGuards(CapabilityGuard)
  @RequireCapability('financial.read')
  listObligationSettlements(
    @Req() request: AuthRequest,
    @Param('companyId') companyId: string,
    @Param('obligationId') obligationId: string,
  ) {
    if (!request.tenantId) {
      throw new UnauthorizedException('Tenant scope required');
    }
    return this.financial.listObligationSettlements(request.tenantId, companyId, obligationId);
  }

  @Post('companies/:companyId/obligations/:obligationId/settlements')
  @UseGuards(TenantRoleGuard, CapabilityGuard)
  @RequireCapability('financial.write')
  settleObligation(
    @Req() request: AuthRequest,
    @Param('companyId') companyId: string,
    @Param('obligationId') obligationId: string,
    @Body() body: {
      accountId: string;
      amount: string;
      settledOn: string;
      idempotencyKey: string;
      description?: string;
    },
  ) {
    if (!request.tenantId) {
      throw new UnauthorizedException('Tenant scope required');
    }
    return this.financial.settleObligation({
      tenantId: request.tenantId,
      companyId,
      obligationId,
      accountId: body.accountId,
      amount: body.amount,
      settledOn: body.settledOn,
      idempotencyKey: body.idempotencyKey,
      description: body.description,
    });
  }

  @Patch('companies/:companyId/categories/:categoryId/archive')
  @UseGuards(TenantRoleGuard, CapabilityGuard)
  @RequireCapability('financial.write')
  archiveCategory(
    @Req() request: AuthRequest,
    @Param('companyId') companyId: string,
    @Param('categoryId') categoryId: string,
  ) {
    return this.financial.archiveCategory(request.tenantId!, companyId, categoryId);
  }

  @Patch('companies/:companyId/categories/:categoryId')
  @UseGuards(TenantRoleGuard, CapabilityGuard)
  @RequireCapability('financial.write')
  updateCategory(
    @Req() request: AuthRequest,
    @Param('companyId') companyId: string,
    @Param('categoryId') categoryId: string,
    @Body() body: { name: string; direction: FinancialCategoryDirection },
  ) {
    return this.financial.updateCategory({
      tenantId: request.tenantId!,
      companyId,
      categoryId,
      name: body.name,
      direction: body.direction,
    });
  }
}
