import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Inject,
  Param,
  Post,
  Query,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard.js';
import type { AuthRequest } from '../auth/auth.types.js';
import { CapabilityGuard } from '../auth/capability.guard.js';
import { RequireCapability } from '../auth/require-capability.decorator.js';
import { TenantRoleGuard } from '../auth/tenant-role.guard.js';
import { MobileService } from './mobile.service.js';

@Controller('mobile')
@UseGuards(AuthGuard)
export class MobileController {
  constructor(@Inject(MobileService) private readonly mobile: MobileService) {}

  @Get('companies/:companyId/summary')
  @UseGuards(CapabilityGuard)
  @RequireCapability('financial.read')
  summary(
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
    return this.mobile.summary({
      tenantId: request.tenantId,
      companyId,
      from,
      to,
    });
  }

  @Post('companies/:companyId/quick-entry')
  @UseGuards(TenantRoleGuard, CapabilityGuard)
  @RequireCapability('financial.write')
  quickEntry(
    @Req() request: AuthRequest,
    @Param('companyId') companyId: string,
    @Body() body: {
      accountId: string;
      categoryId: string;
      amount: string;
      occurredOn: string;
      description?: string;
    },
  ) {
    if (!request.tenantId) {
      throw new UnauthorizedException('Tenant scope required');
    }
    return this.mobile.quickEntry({
      tenantId: request.tenantId,
      companyId,
      accountId: body.accountId,
      categoryId: body.categoryId,
      amount: body.amount,
      occurredOn: body.occurredOn,
      description: body.description,
    });
  }
}
