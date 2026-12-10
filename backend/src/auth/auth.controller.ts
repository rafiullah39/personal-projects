import { Body, Controller, Get, Headers, Post, Req, UseGuards } from '@nestjs/common';
import { Request } from 'express';
import { IsEmail, IsString, MinLength } from 'class-validator';
import { AuthService } from './auth.service';
import { Throttle } from '@nestjs/throttler';
import { StaffGuard } from '../restaurant/staff.guard';

type AuthenticatedStaffRequest = Request & { staffUser: { id: string; role: string } };

class LoginDto {
  @IsEmail() email!: string;
  @IsString() @MinLength(1) password!: string;
}

@Controller('staff/auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('login')
  @Throttle({ default: { ttl: 60000, limit: Number(process.env.AUTH_LOGIN_RATE_LIMIT) || 10 } })
  login(@Body() input: LoginDto) { return this.auth.login(input.email, input.password); }

  @Get('me')
  @UseGuards(StaffGuard)
  me(@Req() req: AuthenticatedStaffRequest) { return req.staffUser; }

  @Post('logout')
  @UseGuards(StaffGuard)
  logout(@Headers('authorization') authorization: string) { return this.auth.logout(authorization.slice(7)); }
}
