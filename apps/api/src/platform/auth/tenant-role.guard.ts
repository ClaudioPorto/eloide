import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { AuthRequest } from './auth.types.js';

@Injectable()
export class TenantRoleGuard implements CanActivate {
  private readonly allowedRoles: Array<'OWNER' | 'ADMIN' | 'MEMBER'> = ['OWNER', 'ADMIN'];

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<AuthRequest>();
    if (!request.tenantId) {
      throw new UnauthorizedException('Tenant scope required');
    }
    if (!request.membershipRole || !this.allowedRoles.includes(request.membershipRole)) {
      throw new ForbiddenException('Tenant role does not allow this operation');
    }
    return true;
  }
}
