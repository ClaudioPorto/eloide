import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from './platform/auth/auth.module.js';
import { EnterpriseModule } from './platform/enterprise/enterprise.module.js';
import { FinancialModule } from './platform/financial/financial.module.js';
import { FiscalModule } from './platform/fiscal/fiscal.module.js';
import { BillingModule } from './platform/billing/billing.module.js';
import { MobileModule } from './platform/mobile/mobile.module.js';
import { PrismaService } from './prisma/prisma.service.js';

@Module({
  imports: [AuthModule, EnterpriseModule, FinancialModule, FiscalModule, BillingModule, MobileModule],
  controllers: [AppController],
  providers: [AppService, PrismaService],
})
export class AppModule {}
