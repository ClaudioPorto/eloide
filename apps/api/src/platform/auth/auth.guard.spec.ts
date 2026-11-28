import jwt from 'jsonwebtoken';
import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from './auth.guard.js';
import { PrismaService } from '../../prisma/prisma.service.js';

describe('AuthGuard', () => {
  const secret = 'test-secret-with-enough-length';

  beforeEach(() => {
    process.env.JWT_SECRET = secret;
  });

  function context(headers: Record<string, string>, request: Record<string, unknown> = {}) {
    Object.assign(request, { headers });
    return {
      switchToHttp: () => ({
        getRequest: () => request,
      }),
    } as ExecutionContext;
  }

  it('rejects a tenant selected without a membership', async () => {
    const prisma = {
      user: {
        findUnique: async () => ({ id: 'user-1', email: 'user@example.com', displayName: 'User' }),
      },
      membership: {
        findFirst: async () => null,
      },
    } as unknown as PrismaService;
    const guard = new AuthGuard(prisma);
    const token = jwt.sign({ typ: 'access' }, secret, { subject: 'user-1' });
    const request: Record<string, unknown> = {};

    await expect(
      guard.canActivate(context({ authorization: `Bearer ${token}`, 'x-tenant-id': 'tenant-b' }, request)),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('accepts a tenant only after matching membership', async () => {
    const prisma = {
      user: {
        findUnique: async () => ({ id: 'user-1', email: 'user@example.com', displayName: 'User' }),
      },
      membership: {
        findFirst: async () => ({ role: 'ADMIN' }),
      },
    } as unknown as PrismaService;
    const guard = new AuthGuard(prisma);
    const token = jwt.sign({ typ: 'access' }, secret, { subject: 'user-1' });
    const request: Record<string, unknown> = {};

    await expect(
      guard.canActivate(context({ authorization: `Bearer ${token}`, 'x-tenant-id': 'tenant-a' }, request)),
    ).resolves.toBe(true);
    expect(request).toMatchObject({ tenantId: 'tenant-a', membershipRole: 'ADMIN' });
  });
});
