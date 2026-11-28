import { Controller, Get, Inject, UseGuards } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { AuthGuard } from './auth.guard.js';

@Controller('platform/capabilities')
@UseGuards(AuthGuard)
export class CapabilityController {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  @Get()
  catalog() {
    return this.prisma.capability.findMany({ orderBy: { code: 'asc' } });
  }
}
