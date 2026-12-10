import { CanActivate, ExecutionContext, Injectable, UnauthorizedException, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { StaffRole } from '@prisma/client';
import { PrismaService } from '../prisma.service';
import { hashToken } from '../auth/auth.service';

export const STAFF_ROLES = 'staffRoles';

@Injectable()
export class StaffGuard implements CanActivate {
  constructor(private readonly db: PrismaService, private readonly reflector: Reflector) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const supplied = context.switchToHttp().getRequest().headers.authorization;
    if (typeof supplied !== 'string' || !/^Bearer [a-f0-9]{64}$/.test(supplied)) throw new UnauthorizedException();
    const session = await this.db.staffSession.findUnique({
      where: { tokenHash: hashToken(supplied.slice(7)) }, include: { user: true },
    });
    if (!session || session.expiresAt <= new Date() || !session.user.active) throw new UnauthorizedException();
    const roles = this.reflector.getAllAndOverride<StaffRole[]>(STAFF_ROLES, [context.getHandler(), context.getClass()]);
    if (roles && !roles.includes(session.user.role)) throw new ForbiddenException();
    context.switchToHttp().getRequest().staffUser = { id: session.user.id, role: session.user.role };
    return true;
  }
}
