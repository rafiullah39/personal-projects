import { Body, Controller, Headers, Post, UseGuards } from '@nestjs/common';
import { IsEmail, IsString, MinLength } from 'class-validator';
import { AuthService } from './auth.service';
import { Throttle } from '@nestjs/throttler';
import { StaffGuard } from '../restaurant/staff.guard';

class LoginDto {
  @IsEmail() email!: string;
  @IsString() @MinLength(1) password!: string;
}

@Controller('staff/auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('login')
  @Throttle({ default: { ttl: 60000, limit: 10 } })
  login(@Body() input: LoginDto) { return this.auth.login(input.email, input.password); }

  @Post('logout')
  @UseGuards(StaffGuard)
  logout(@Headers('authorization') authorization: string) { return this.auth.logout(authorization.slice(7)); }
}
