import { CanActivate, ExecutionContext, Injectable, ServiceUnavailableException, UnauthorizedException } from '@nestjs/common';
import { createHash, timingSafeEqual } from 'node:crypto';

@Injectable()
export class StaffGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const secret = process.env.RESTAURANT_STAFF_TOKEN;
    if (!secret || secret.length < 32) throw new ServiceUnavailableException('Staff authentication is not configured.');
    const supplied = context.switchToHttp().getRequest().headers.authorization;
    if (typeof supplied !== 'string' || !supplied.startsWith('Bearer ')) throw new UnauthorizedException();
    const digest = (value: string) => createHash('sha256').update(value).digest();
    if (!timingSafeEqual(digest(supplied.slice(7)), digest(secret))) throw new UnauthorizedException();
    return true;
  }
}
