import { Injectable, UnauthorizedException } from '@nestjs/common';
import { createHash, randomBytes } from 'node:crypto';
import { PrismaService } from '../prisma.service';
import { verifyPassword } from './password';

export const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');

@Injectable()
export class AuthService {
  constructor(private readonly db: PrismaService) {}

  async login(email: string, password: string) {
    const user = await this.db.staffUser.findUnique({ where: { email: email.toLowerCase().trim() } });
    if (!user || !user.active || !verifyPassword(password, user.passwordHash)) {
      throw new UnauthorizedException('Invalid credentials.');
    }
    const token = randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 12 * 60 * 60 * 1000);
    await this.db.staffSession.create({ data: { userId: user.id, tokenHash: hashToken(token), expiresAt } });
    return { token, expiresAt, role: user.role };
  }

  async logout(token: string) {
    await this.db.staffSession.deleteMany({ where: { tokenHash: hashToken(token) } });
    return { signedOut: true };
  }
}
