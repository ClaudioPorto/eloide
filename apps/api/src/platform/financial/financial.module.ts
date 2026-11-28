import { Module } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { AuthModule } from '../auth/auth.module.js';
import { AuthGuard } from '../auth/auth.guard.js';
import { CapabilityGuard } from '../auth/capability.guard.js';
import { TenantRoleGuard } from '../auth/tenant-role.guard.js';
import { FinancialController } from './financial.controller.js';
import { FinancialService } from './financial.service.js';

@Module({
  imports: [AuthModule],
  controllers: [FinancialController],
  providers: [FinancialService, PrismaService, AuthGuard, TenantRoleGuard, CapabilityGuard],
  exports: [FinancialService],
})
export class FinancialModule {}
