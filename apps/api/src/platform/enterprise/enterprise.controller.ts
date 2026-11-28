import { Body, Controller, Get, Inject, Post, Req, UnauthorizedException, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard.js';
import type { AuthRequest } from '../auth/auth.types.js';
import { TenantRoleGuard } from '../auth/tenant-role.guard.js';
import { CapabilityGuard } from '../auth/capability.guard.js';
import { RequireCapability } from '../auth/require-capability.decorator.js';
import { EnterpriseService } from './enterprise.service.js';

@Controller('enterprise')
@UseGuards(AuthGuard)
export class EnterpriseController {
  constructor(@Inject(EnterpriseService) private readonly enterprise: EnterpriseService) {}

  @Post('provision')
  @UseGuards(TenantRoleGuard, CapabilityGuard)
  @RequireCapability('enterprise.write')
  provision(
    @Req() request: AuthRequest,
    @Body() body: { organizationName: string; companyName: string; establishmentName: string },
  ) {
    return this.enterprise.provision({
      tenantId: request.tenantId!,
      userId: request.authUser!.id,
      ...body,
    });
  }

  @Get()
  @UseGuards(CapabilityGuard)
  @RequireCapability('enterprise.read')
  list(@Req() request: AuthRequest) {
    if (!request.tenantId) {
      throw new UnauthorizedException('Tenant scope required');
    }
    return this.enterprise.list(request.tenantId!);
  }
}
