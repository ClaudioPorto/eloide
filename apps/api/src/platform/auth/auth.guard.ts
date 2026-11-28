import {
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import jwt from 'jsonwebtoken';
import { PrismaService } from '../../prisma/prisma.service.js';
import { AuthRequest } from './auth.types.js';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthRequest & { headers: Record<string, string>; }>();
    const authorization = request.headers.authorization;

    if (!authorization?.startsWith('Bearer ')) {
      throw new UnauthorizedException('Bearer token required');
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new UnauthorizedException('Authentication is not configured');
    }

    let payload: jwt.JwtPayload;
    try {
      payload = jwt.verify(authorization.slice(7), secret) as jwt.JwtPayload;
    } catch {
      throw new UnauthorizedException('Invalid or expired token');
    }

    if (typeof payload.sub !== 'string') {
      throw new UnauthorizedException('Invalid token subject');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, email: true, displayName: true },
    });
    if (!user) {
      throw new UnauthorizedException('User no longer exists');
    }

    request.authUser = user;

    const tenantId = request.headers['x-tenant-id'];
    if (tenantId) {
      const membership = await this.prisma.membership.findFirst({
        where: { userId: user.id, tenantId },
        select: { role: true },
      });
      if (!membership) {
        throw new UnauthorizedException('Tenant membership required');
      }
      request.tenantId = tenantId;
      request.membershipRole = membership.role;
    }

    return true;
  }
}
