import { Body, Controller, Get, Inject, Param, Post, Query, Req, UnauthorizedException, UseGuards } from '@nestjs/common';
import { ClassificationKind } from '@prisma/client';
import { AuthGuard } from '../auth/auth.guard.js';
import type { AuthRequest } from '../auth/auth.types.js';
import { TenantRoleGuard } from '../auth/tenant-role.guard.js';
import { CapabilityGuard } from '../auth/capability.guard.js';
import { RequireCapability } from '../auth/require-capability.decorator.js';
import { ProfileService, type BusinessProfileInput } from './profile.service.js';

@Controller('enterprise')
@UseGuards(AuthGuard)
export class ProfileController {
  constructor(@Inject(ProfileService) private readonly profiles: ProfileService) {}

  @Get('classification-catalog')
  @UseGuards(CapabilityGuard)
  @RequireCapability('profile.read')
  catalog(
    @Req() request: AuthRequest,
    @Query('kind') kind?: ClassificationKind,
  ) {
    return this.profiles.catalog(kind);
  }

  @Get('companies/:companyId/profiles')
  @UseGuards(CapabilityGuard)
  @RequireCapability('profile.read')
  list(@Req() request: AuthRequest, @Param('companyId') companyId: string) {
    if (!request.tenantId) {
      throw new UnauthorizedException('Tenant scope required');
    }
    return this.profiles.list(request.tenantId, companyId);
  }

  @Post('companies/:companyId/profiles')
  @UseGuards(TenantRoleGuard, CapabilityGuard)
  @RequireCapability('profile.write')
  create(
    @Req() request: AuthRequest,
    @Param('companyId') companyId: string,
    @Body() body: Omit<BusinessProfileInput, 'companyId'>,
  ) {
    return this.profiles.create(request.tenantId!, {
      ...body,
      companyId,
    });
  }
}
