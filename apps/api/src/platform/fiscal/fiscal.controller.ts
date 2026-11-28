import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Inject,
  Param,
  Patch,
  ParseEnumPipe,
  Post,
  Query,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import {
  FiscalComplianceStatus,
  FiscalComplianceType,
  FiscalLimitCategory,
} from '@prisma/client';
import { AuthGuard } from '../auth/auth.guard.js';
import type { AuthRequest } from '../auth/auth.types.js';
import { CapabilityGuard } from '../auth/capability.guard.js';
import { RequireCapability } from '../auth/require-capability.decorator.js';
import { TenantRoleGuard } from '../auth/tenant-role.guard.js';
import { FiscalService } from './fiscal.service.js';

@Controller('fiscal')
@UseGuards(AuthGuard)
export class FiscalController {
  constructor(@Inject(FiscalService) private readonly fiscal: FiscalService) {}

  @Post('companies/:companyId/revenue-records')
  @UseGuards(TenantRoleGuard, CapabilityGuard)
  @RequireCapability('fiscal.write')
  createRevenueRecord(
    @Req() request: AuthRequest,
    @Param('companyId') companyId: string,
    @Body() body: { recognizedOn: string; grossAmount: string; eligible?: boolean; description?: string },
  ) {
    if (!request.tenantId) {
      throw new UnauthorizedException('Tenant scope required');
    }
    return this.fiscal.createRevenueRecord({
      tenantId: request.tenantId,
      companyId,
      recognizedOn: body.recognizedOn,
      grossAmount: body.grossAmount,
      eligible: body.eligible,
      description: body.description,
    });
  }

  @Get('companies/:companyId/gross-revenue')
  @UseGuards(CapabilityGuard)
  @RequireCapability('fiscal.read')
  grossRevenueByPeriod(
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
    return this.fiscal.grossRevenueByPeriod({
      tenantId: request.tenantId,
      companyId,
      from,
      to,
    });
  }

  @Post('companies/:companyId/limit-rules')
  @UseGuards(TenantRoleGuard, CapabilityGuard)
  @RequireCapability('fiscal.write')
  createLimitRule(
    @Req() request: AuthRequest,
    @Param('companyId') companyId: string,
    @Body() body: {
      category: FiscalLimitCategory;
      annualLimitAmount: string;
      warningThresholdPercent: string;
      validFrom: string;
      validTo?: string;
      sourceUrl: string;
      sourceNote?: string;
      applicableQualificationCode?: string;
    },
  ) {
    if (!request.tenantId) {
      throw new UnauthorizedException('Tenant scope required');
    }
    return this.fiscal.createLimitRule({
      tenantId: request.tenantId,
      companyId,
      category: body.category,
      annualLimitAmount: body.annualLimitAmount,
      warningThresholdPercent: body.warningThresholdPercent,
      validFrom: body.validFrom,
      validTo: body.validTo,
      sourceUrl: body.sourceUrl,
      sourceNote: body.sourceNote,
      applicableQualificationCode: body.applicableQualificationCode,
    });
  }

  @Get('companies/:companyId/limit-alert')
  @UseGuards(CapabilityGuard)
  @RequireCapability('fiscal.read')
  limitAlert(
    @Req() request: AuthRequest,
    @Param('companyId') companyId: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query(
      'category',
      new ParseEnumPipe(FiscalLimitCategory, { optional: true }),
    )
    category: FiscalLimitCategory = FiscalLimitCategory.MEI_GROSS_REVENUE,
  ) {
    if (!request.tenantId) {
      throw new UnauthorizedException('Tenant scope required');
    }
    if (!from || !to) {
      throw new BadRequestException('from and to are required');
    }
    return this.fiscal.limitAlert({
      tenantId: request.tenantId,
      companyId,
      category,
      from,
      to,
    });
  }

  @Post('companies/:companyId/compliance-items')
  @UseGuards(TenantRoleGuard, CapabilityGuard)
  @RequireCapability('fiscal.write')
  createComplianceItem(
    @Req() request: AuthRequest,
    @Param('companyId') companyId: string,
    @Body() body: {
      type: FiscalComplianceType;
      competenceStart: string;
      competenceEnd: string;
      dueOn: string;
      amountDue?: string;
      sourceUrl?: string;
      sourceNote?: string;
      description?: string;
    },
  ) {
    if (!request.tenantId) {
      throw new UnauthorizedException('Tenant scope required');
    }
    return this.fiscal.createComplianceItem({
      tenantId: request.tenantId,
      companyId,
      type: body.type,
      competenceStart: body.competenceStart,
      competenceEnd: body.competenceEnd,
      dueOn: body.dueOn,
      amountDue: body.amountDue,
      sourceUrl: body.sourceUrl,
      sourceNote: body.sourceNote,
      description: body.description,
    });
  }

  @Get('companies/:companyId/compliance-items')
  @UseGuards(CapabilityGuard)
  @RequireCapability('fiscal.read')
  listComplianceItems(
    @Req() request: AuthRequest,
    @Param('companyId') companyId: string,
    @Query('type', new ParseEnumPipe(FiscalComplianceType, { optional: true }))
    type?: FiscalComplianceType,
    @Query('status', new ParseEnumPipe(FiscalComplianceStatus, { optional: true }))
    status?: FiscalComplianceStatus,
    @Query('fromDueOn') fromDueOn?: string,
    @Query('toDueOn') toDueOn?: string,
  ) {
    if (!request.tenantId) {
      throw new UnauthorizedException('Tenant scope required');
    }
    return this.fiscal.listComplianceItems({
      tenantId: request.tenantId,
      companyId,
      type,
      status,
      fromDueOn,
      toDueOn,
    });
  }

  @Patch('companies/:companyId/compliance-items/:itemId/complete')
  @UseGuards(TenantRoleGuard, CapabilityGuard)
  @RequireCapability('fiscal.write')
  completeComplianceItem(
    @Req() request: AuthRequest,
    @Param('companyId') companyId: string,
    @Param('itemId') itemId: string,
    @Body() body: { completedOn: string; completionProtocol?: string; completionNote?: string },
  ) {
    if (!request.tenantId) {
      throw new UnauthorizedException('Tenant scope required');
    }
    return this.fiscal.completeComplianceItem({
      tenantId: request.tenantId,
      companyId,
      itemId,
      completedOn: body.completedOn,
      completionProtocol: body.completionProtocol,
      completionNote: body.completionNote,
    });
  }
}
