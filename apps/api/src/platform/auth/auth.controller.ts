import { Body, Controller, Get, Inject, Post, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from './auth.guard.js';
import { AuthService } from './auth.service.js';
import type { AuthRequest } from './auth.types.js';

@Controller()
export class AuthController {
  constructor(@Inject(AuthService) private readonly auth: AuthService) {}

  @Post('auth/register')
  register(@Body() body: { email: string; password: string; displayName: string; tenantName: string }) {
    return this.auth.register(body);
  }

  @Post('auth/login')
  login(@Body() body: { email: string; password: string }) {
    return this.auth.login(body);
  }

  @Get('me/memberships')
  @UseGuards(AuthGuard)
  memberships(@Req() request: AuthRequest) {
    return this.auth.memberships(request.authUser!.id);
  }
}
