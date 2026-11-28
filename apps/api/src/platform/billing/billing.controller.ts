import {
  Body,
  Controller,
  Get,
  Inject,
  Param,
  Patch,
  Post,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard.js';
import type { AuthRequest } from '../auth/auth.types.js';
import { TenantRoleGuard } from '../auth/tenant-role.guard.js';
import { BillingService } from './billing.service.js';

@Controller('billing')
@UseGuards(AuthGuard)
export class BillingController {
  constructor(@Inject(BillingService) private readonly billing: BillingService) {}

  @Get('tenant/subscriptions')
  listSubscriptions(@Req() request: AuthRequest) {
    if (!request.tenantId) {
      throw new UnauthorizedException('Tenant scope required');
    }
    return this.billing.listSubscriptions(request.tenantId);
  }

  @Post('tenant/subscriptions')
  @UseGuards(TenantRoleGuard)
  createSubscription(
    @Req() request: AuthRequest,
    @Body() body: {
      name: string;
      startsAt: string;
      endsAt?: string;
      capabilityCodes: string[];
      sourceUrl?: string;
      sourceNote?: string;
    },
  ) {
    if (!request.tenantId) {
      throw new UnauthorizedException('Tenant scope required');
    }
    return this.billing.createSubscription({
      tenantId: request.tenantId,
      name: body.name,
      startsAt: body.startsAt,
      endsAt: body.endsAt,
      capabilityCodes: body.capabilityCodes,
      sourceUrl: body.sourceUrl,
      sourceNote: body.sourceNote,
    });
  }

  @Patch('tenant/subscriptions/:subscriptionId/cancel')
  @UseGuards(TenantRoleGuard)
  cancelSubscription(
    @Req() request: AuthRequest,
    @Param('subscriptionId') subscriptionId: string,
    @Body() body: { canceledAt: string; reason?: string },
  ) {
    if (!request.tenantId) {
      throw new UnauthorizedException('Tenant scope required');
    }
    return this.billing.cancelSubscription({
      tenantId: request.tenantId,
      subscriptionId,
      canceledAt: body.canceledAt,
      reason: body.reason,
    });
  }
}
