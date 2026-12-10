import { BadRequestException, Body, Controller, Delete, Get, NotFoundException, Param, Patch, Post, Put, Req, Res, SetMetadata, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { Prisma, PropertyStatus, StaffRole } from '@prisma/client';
import { Request } from 'express';
import { StaffGuard, STAFF_ROLES } from '../restaurant/staff.guard';
import { PrismaService } from '../prisma.service';
import { AgentProfileDto, LeadStatusDto, PropertyUpsertDto, ViewingStatusDto } from './real-estate-admin.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { mkdir, readFile, unlink, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { randomUUID } from 'node:crypto';
import { Response } from 'express';

const propertyUploadDir = resolve(process.env.REALESTATE_UPLOAD_DIR ?? resolve(__dirname, '../../../uploads/real-estate'));

function sniffImage(bytes: Buffer) {
  if (bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return { ext: 'png', mime: 'image/png' };
  if (bytes.subarray(0, 3).equals(Buffer.from([255, 216, 255]))) return { ext: 'jpg', mime: 'image/jpeg' };
  if (bytes.subarray(0, 4).toString() === 'RIFF' && bytes.subarray(8, 12).toString() === 'WEBP') return { ext: 'webp', mime: 'image/webp' };
  return null;
}

type StaffRequest = Request & { staffUser: { id: string; role: StaffRole } };

@Controller('real-estate/admin')
@UseGuards(StaffGuard)
export class RealEstateAdminController {
  constructor(private readonly db: PrismaService) {}

  private async ownerScope(staff: StaffRequest) {
    if (staff.staffUser.role === 'ADMIN') return {};
    const user = await this.db.staffUser.findUnique({ where: { id: staff.staffUser.id } });
    if (!user) throw new BadRequestException('Staff account not found.');
    const agent = await this.db.agentProfile.findFirst({ where: { OR: [{ email: { equals: user.email, mode: 'insensitive' } }, { staffUserId: user.id }] } });
    if (!agent) throw new BadRequestException('No agent profile is linked to this account.');
    return { agentId: agent.id };
  }

  @Get('properties')
  async properties(@Req() staff: StaffRequest) {
    const where = await this.ownerScope(staff);
    return this.db.property.findMany({ where, include: { agent: { select: { fullName: true, email: true } }, images: { orderBy: { sortOrder: 'asc' } }, _count: { select: { inquiries: true, viewings: true } } }, orderBy: { updatedAt: 'desc' }, take: 200 });
  }

  @Post('properties')
  async createProperty(@Req() staff: StaffRequest, @Body() input: PropertyUpsertDto) {
    const owner = await this.ownerScope(staff);
    const agentId = staff.staffUser.role === 'ADMIN' ? input.agentId ?? null : owner.agentId ?? null;
    if (input.agentId && staff.staffUser.role !== 'ADMIN') throw new BadRequestException('Agents cannot assign a different owner.');
    if (agentId) { const agent = await this.db.agentProfile.findUnique({ where: { id: agentId } }); if (!agent || !agent.active) throw new BadRequestException('Choose an active agent profile.'); }
    const slug = await this.uniqueSlug(input.title);
    const created = await this.db.property.create({ data: this.propertyData(input, slug, agentId) });
    return created;
  }

  @Patch('properties/:id')
  async updateProperty(@Req() staff: StaffRequest, @Param('id') id: string, @Body() input: PropertyUpsertDto) {
    const owner = await this.ownerScope(staff);
    const current = await this.db.property.findFirst({ where: { id, ...owner } });
    if (!current) throw new BadRequestException('Property not found in your portfolio.');
    if (input.status === PropertyStatus.ACTIVE && !current.agentId && !input.agentId && staff.staffUser.role !== 'ADMIN') throw new BadRequestException('Assign an agent before publishing this listing.');
    const agentId = staff.staffUser.role === 'ADMIN' ? input.agentId ?? current.agentId : owner.agentId ?? null;
    if (input.agentId && staff.staffUser.role !== 'ADMIN') throw new BadRequestException('Agents cannot assign a different owner.');
    if (agentId) { const agent = await this.db.agentProfile.findUnique({ where: { id: agentId } }); if (!agent || !agent.active) throw new BadRequestException('Choose an active agent profile.'); }
    return this.db.property.update({ where: { id }, data: this.propertyData(input, current.slug, agentId) });
  }

  @Get('properties/:id')
  async adminProperty(@Req() staff: StaffRequest, @Param('id') id: string) {
    const owner = await this.ownerScope(staff);
    const property = await this.db.property.findFirst({ where: { id, ...owner }, include: { images: { orderBy: { sortOrder: 'asc' } } } });
    if (!property) throw new NotFoundException('Property not found in your portfolio.');
    return property;
  }

  @Post('properties/:id/images')
  @UseInterceptors(FileInterceptor('image', { limits: { fileSize: 8 * 1024 * 1024 }, storage: require('multer').memoryStorage() }))
  async uploadImage(@Req() staff: StaffRequest, @Param('id') id: string, @UploadedFile() image: Express.Multer.File, @Body('alt') alt: string) {
    const owner = await this.ownerScope(staff); const property = staff.staffUser.role === 'ADMIN' ? await this.db.property.findUnique({ where: { id } }) : await this.db.property.findFirst({ where: { id, ...owner } });
    if (!property) throw new BadRequestException('Property not found in your portfolio.');
    if (!image?.buffer || image.size > 8 * 1024 * 1024) throw new BadRequestException('Choose an image up to 8 MB.');
    if (!alt || alt.trim().length < 3 || alt.trim().length > 160) throw new BadRequestException('Image description must be 3–160 characters.');
    const type = sniffImage(image.buffer); if (!type) throw new BadRequestException('Only PNG, JPEG, and WebP images are supported.');
    await mkdir(propertyUploadDir, { recursive: true });
    const fileName = `${randomUUID()}.${type.ext}`; await writeFile(resolve(propertyUploadDir, fileName), image.buffer, { flag: 'wx' });
    try {
      const count = await this.db.propertyImage.count({ where: { propertyId: id } });
      if (count >= 30) throw new BadRequestException('A listing can have up to 30 images.');
      return await this.db.propertyImage.create({ data: { propertyId: id, fileName, mimeType: type.mime, alt: alt.trim(), sortOrder: count } });
    } catch (error) { await unlink(resolve(propertyUploadDir, fileName)); throw error; }
  }

  @Patch('properties/:id/images/:imageId')
  async updateImage(@Req() staff: StaffRequest, @Param('id') id: string, @Param('imageId') imageId: string, @Body('alt') alt: string) {
    const owner = await this.ownerScope(staff); const row = await this.db.propertyImage.findFirst({ where: { id: imageId, propertyId: id, property: owner } });
    if (!row) throw new BadRequestException('Image not found in your portfolio.');
    if (typeof alt !== 'string' || alt.trim().length < 3 || alt.trim().length > 160) throw new BadRequestException('Image description must be 3–160 characters.');
    return this.db.propertyImage.update({ where: { id: imageId }, data: { alt: alt.trim() } });
  }

  @Post('properties/:id/images/:imageId/cover')
  async setCover(@Req() staff: StaffRequest, @Param('id') id: string, @Param('imageId') imageId: string) {
    const owner = await this.ownerScope(staff); const row = await this.db.propertyImage.findFirst({ where: { id: imageId, propertyId: id, property: owner } });
    if (!row) throw new BadRequestException('Image not found in your portfolio.');
    await this.db.$transaction(async (tx) => {
      const images = await tx.propertyImage.findMany({ where: { propertyId: id }, orderBy: { sortOrder: 'asc' }, select: { id: true } });
      for (const [index, image] of images.entries()) await tx.propertyImage.update({ where: { id: image.id }, data: { sortOrder: image.id === row.id ? 0 : index + 1 } });
    });
    return { coverImageId: row.id };
  }

  @Delete('properties/:id/images/:imageId')
  async deleteImage(@Req() staff: StaffRequest, @Param('id') id: string, @Param('imageId') imageId: string) {
    const owner = await this.ownerScope(staff); const row = await this.db.propertyImage.findFirst({ where: { id: imageId, propertyId: id, property: owner } });
    if (!row) throw new NotFoundException('Image not found in your portfolio.');
    await this.db.propertyImage.delete({ where: { id: imageId } });
    try { await unlink(resolve(propertyUploadDir, row.fileName)); } catch { /* Stale files are handled by storage reconciliation. */ }
    return { deleted: true };
  }

  @Get('inquiries')
  async inquiries(@Req() staff: StaffRequest) {
    const owner = await this.ownerScope(staff);
    return this.db.propertyInquiry.findMany({ where: { property: owner }, include: { property: { select: { id: true, title: true, slug: true, agentId: true } } }, orderBy: { createdAt: 'desc' }, take: 300 });
  }

  @Patch('inquiries/:id')
  async updateInquiry(@Req() staff: StaffRequest, @Param('id') id: string, @Body() input: LeadStatusDto) {
    const owner = await this.ownerScope(staff);
    const lead = await this.db.propertyInquiry.findFirst({ where: { id, property: owner } });
    if (!lead) throw new BadRequestException('Inquiry not found in your portfolio.');
    return this.db.propertyInquiry.update({ where: { id }, data: { status: input.status } });
  }

  @Get('viewings')
  async viewings(@Req() staff: StaffRequest) {
    const owner = await this.ownerScope(staff);
    return this.db.viewingAppointment.findMany({ where: { property: owner }, include: { property: { select: { id: true, title: true, slug: true, agentId: true } } }, orderBy: { requestedAt: 'asc' }, take: 300 });
  }

  @Patch('viewings/:id')
  async updateViewing(@Req() staff: StaffRequest, @Param('id') id: string, @Body() input: ViewingStatusDto) {
    const owner = await this.ownerScope(staff);
    const appointment = await this.db.viewingAppointment.findFirst({ where: { id, property: owner } });
    if (!appointment) throw new BadRequestException('Viewing not found in your portfolio.');
    return this.db.viewingAppointment.update({ where: { id }, data: { status: input.status } });
  }

  @Get('agents')
  @SetMetadata(STAFF_ROLES, ['ADMIN'])
  listAgents() { return this.db.agentProfile.findMany({ orderBy: { fullName: 'asc' } }); }

  @Post('agents')
  @SetMetadata(STAFF_ROLES, ['ADMIN'])
  async createAgent(@Body() input: AgentProfileDto) {
    const email = input.email.toLowerCase().trim();
    const user = await this.db.staffUser.findUnique({ where: { email } });
    return this.db.agentProfile.create({ data: { ...input, email, ...(user ? { staffUserId: user.id } : {}) } });
  }

  @Put('agents/:id')
  @SetMetadata(STAFF_ROLES, ['ADMIN'])
  async updateAgent(@Param('id') id: string, @Body() input: AgentProfileDto) {
    const email = input.email.toLowerCase().trim(); const user = await this.db.staffUser.findUnique({ where: { email } });
    return this.db.agentProfile.update({ where: { id }, data: { ...input, email, staffUserId: user?.id ?? null } });
  }

  private async uniqueSlug(title: string) {
    const base = title.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 110) || 'property';
    let slug = base; let suffix = 2;
    while (await this.db.property.findUnique({ where: { slug }, select: { id: true } })) slug = `${base}-${suffix++}`;
    return slug;
  }

  private propertyData(input: PropertyUpsertDto, slug: string, agentId: string | null) {
    const price = Number(input.price);
    if (!Number.isFinite(price) || price <= 0 || !/^\d+(\.\d{1,2})?$/.test(input.price)) throw new BadRequestException('Price must be a positive amount with at most two decimal places.');
    const countryCode = input.countryCode.toUpperCase();
    if (!/^[A-Z]{2}$/.test(countryCode)) throw new BadRequestException('Country code must be two letters.');
    if (input.areaSqM !== undefined && Number(input.areaSqM) <= 0) throw new BadRequestException('Area must be positive.');
    if (input.status === PropertyStatus.ACTIVE && !agentId) throw new BadRequestException('Assign an agent before publishing this listing.');
    return { slug, title: input.title.trim(), description: input.description.trim(), price: input.price, propertyType: input.propertyType, listingType: input.listingType, status: input.status, location: input.location.trim(), city: input.city.trim(), countryCode, bedrooms: input.bedrooms ?? null, bathrooms: input.bathrooms ?? null, areaSqM: input.areaSqM ?? null, agentId, featured: input.featured ?? false };
  }
}
