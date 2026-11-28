import { Module } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { AuthModule } from '../auth/auth.module.js';
import { AuthGuard } from '../auth/auth.guard.js';
import { CapabilityGuard } from '../auth/capability.guard.js';
import { TenantRoleGuard } from '../auth/tenant-role.guard.js';
import { FinancialModule } from '../financial/financial.module.js';
import { MobileController } from './mobile.controller.js';
import { MobileService } from './mobile.service.js';

@Module({
  imports: [AuthModule, FinancialModule],
  controllers: [MobileController],
  providers: [MobileService, PrismaService, AuthGuard, TenantRoleGuard, CapabilityGuard],
})
export class MobileModule {}
