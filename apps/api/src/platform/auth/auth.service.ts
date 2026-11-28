import { ConflictException, Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { PrismaService } from '../../prisma/prisma.service.js';

@Injectable()
export class AuthService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async register(input: { email: string; password: string; displayName: string; tenantName: string }) {
    const email = input.email.trim().toLowerCase();
    const displayName = input.displayName.trim();
    const tenantName = input.tenantName.trim();
    if (!email || !displayName || !tenantName || input.password.length < 12) {
      throw new ConflictException('Invalid registration data');
    }

    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new ConflictException('Email already registered');
    }

    const passwordHash = await bcrypt.hash(input.password, 12);
    const result = await this.prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: { email, displayName, passwordHash },
        select: { id: true, email: true, displayName: true },
      });
      const tenant = await tx.tenant.create({
        data: { name: tenantName },
        select: { id: true, name: true },
      });
      await tx.membership.create({
        data: { userId: user.id, tenantId: tenant.id, role: 'OWNER' },
      });
      await tx.tenantCapability.createMany({
        data: [
          { tenantId: tenant.id, capabilityCode: 'enterprise.read', enabled: true, validFrom: new Date() },
          { tenantId: tenant.id, capabilityCode: 'enterprise.write', enabled: true, validFrom: new Date() },
          { tenantId: tenant.id, capabilityCode: 'profile.read', enabled: true, validFrom: new Date() },
          { tenantId: tenant.id, capabilityCode: 'profile.write', enabled: true, validFrom: new Date() },
          { tenantId: tenant.id, capabilityCode: 'financial.read', enabled: true, validFrom: new Date() },
          { tenantId: tenant.id, capabilityCode: 'financial.write', enabled: true, validFrom: new Date() },
          { tenantId: tenant.id, capabilityCode: 'fiscal.read', enabled: true, validFrom: new Date() },
          { tenantId: tenant.id, capabilityCode: 'fiscal.write', enabled: true, validFrom: new Date() },
        ],
      });
      return { user, tenant };
    });

    return { user: result.user, tenant: result.tenant, accessToken: this.sign(result.user.id) };
  }

  async login(input: { email: string; password: string }) {
    const email = input.email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user || !(await bcrypt.compare(input.password, user.passwordHash))) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return {
      user: { id: user.id, email: user.email, displayName: user.displayName },
      accessToken: this.sign(user.id),
    };
  }

  async memberships(userId: string) {
    return this.prisma.membership.findMany({
      where: { userId },
      select: {
        role: true,
        tenant: { select: { id: true, name: true } },
        organizationId: true,
        companyId: true,
        establishmentId: true,
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  private sign(userId: string): string {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new Error('JWT_SECRET is not configured');
    }
    return jwt.sign({ typ: 'access' }, secret, { subject: userId, expiresIn: '15m' });
  }
}
