import { Module } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { AuthGuard } from '../auth/auth.guard.js';
import { TenantRoleGuard } from '../auth/tenant-role.guard.js';
import { EnterpriseController } from './enterprise.controller.js';
import { EnterpriseService } from './enterprise.service.js';
import { ProfileController } from './profile.controller.js';
import { ProfileService } from './profile.service.js';
import { AuthModule } from '../auth/auth.module.js';
import { CapabilityGuard } from '../auth/capability.guard.js';

@Module({
  imports: [AuthModule],
  controllers: [EnterpriseController, ProfileController],
  providers: [
    EnterpriseService,
    ProfileService,
    PrismaService,
    AuthGuard,
    TenantRoleGuard,
    CapabilityGuard,
  ],
})
export class EnterpriseModule {}
