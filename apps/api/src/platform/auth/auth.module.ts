import { Module } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { AuthController } from './auth.controller.js';
import { AuthGuard } from './auth.guard.js';
import { AuthService } from './auth.service.js';
import { CapabilityController } from './capability.controller.js';
import { CapabilityGuard } from './capability.guard.js';

@Module({
  controllers: [AuthController, CapabilityController],
  providers: [AuthService, AuthGuard, CapabilityGuard, PrismaService],
  exports: [AuthGuard, CapabilityGuard],
})
export class AuthModule {}
