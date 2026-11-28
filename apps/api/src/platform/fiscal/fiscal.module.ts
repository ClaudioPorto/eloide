import { Module } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { AuthModule } from '../auth/auth.module.js';
import { AuthGuard } from '../auth/auth.guard.js';
import { CapabilityGuard } from '../auth/capability.guard.js';
import { TenantRoleGuard } from '../auth/tenant-role.guard.js';
import { FiscalController } from './fiscal.controller.js';
import { FiscalService } from './fiscal.service.js';

@Module({
  imports: [AuthModule],
  controllers: [FiscalController],
  providers: [FiscalService, PrismaService, AuthGuard, TenantRoleGuard, CapabilityGuard],
})
export class FiscalModule {}
