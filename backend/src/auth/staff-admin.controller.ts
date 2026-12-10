import { BadRequestException, Body, Controller, Get, Param, Patch, Post, SetMetadata, UseGuards } from '@nestjs/common';
import { Prisma, StaffRole } from '@prisma/client';
import { IsBoolean, IsEmail, IsIn, IsOptional, IsString, MinLength } from 'class-validator';
import { PrismaService } from '../prisma.service';
import { StaffGuard, STAFF_ROLES } from '../restaurant/staff.guard';
import { hashPassword } from './password';

class CreateStaffDto {
  @IsEmail() email!: string;
  @IsString() @MinLength(14) password!: string;
  @IsIn(['ADMIN', 'MANAGER']) role!: StaffRole;
}
class UpdateStaffDto {
  @IsOptional() @IsBoolean() active?: boolean;
  @IsOptional() @IsIn(['ADMIN', 'MANAGER']) role?: StaffRole;
  @IsOptional() @IsString() @MinLength(14) password?: string;
}

@Controller('staff/users')
@UseGuards(StaffGuard)
@SetMetadata(STAFF_ROLES, ['ADMIN'])
export class StaffAdminController {
  constructor(private readonly db: PrismaService) {}

  @Get()
  list() {
    return this.db.staffUser.findMany({ select: { id: true, email: true, role: true, active: true, createdAt: true }, orderBy: { createdAt: 'desc' }, take: 100 });
  }

  @Post()
  async create(@Body() input: CreateStaffDto) {
    const email = input.email.toLowerCase().trim();
    const existing = await this.db.staffUser.findUnique({ where: { email } });
    if (existing) throw new BadRequestException('A staff account already uses this email.');
    return this.db.staffUser.create({ data: { email, passwordHash: hashPassword(input.password), role: input.role }, select: { id: true, email: true, role: true, active: true } });
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() input: UpdateStaffDto) {
    if (Object.keys(input).length === 0) throw new BadRequestException('No changes supplied.');
    const data = { ...(input.active !== undefined ? { active: input.active } : {}), ...(input.role ? { role: input.role } : {}), ...(input.password ? { passwordHash: hashPassword(input.password) } : {}) };
    const row = await this.db.$transaction(async (tx) => {
      const current = await tx.staffUser.findUnique({ where: { id } });
      if (!current) throw new BadRequestException('Staff account not found.');
      if (current.role === 'ADMIN' && current.active && (input.active === false || input.role === 'MANAGER')) {
        const activeAdmins = await tx.staffUser.count({ where: { role: 'ADMIN', active: true } });
        if (activeAdmins <= 1) throw new BadRequestException('At least one active administrator is required.');
      }
      const updated = await tx.staffUser.update({ where: { id }, data, select: { id: true, email: true, role: true, active: true } });
      if (input.password || input.active === false || input.role) await tx.staffSession.deleteMany({ where: { userId: id } });
      return updated;
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    return row;
  }
}
