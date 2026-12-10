import { BadRequestException, Body, Controller, Get, Param, Patch, Post, Put, Req, SetMetadata, UseGuards } from '@nestjs/common';
import { Prisma, PropertyStatus, StaffRole } from '@prisma/client';
import { Request } from 'express';
import { StaffGuard, STAFF_ROLES } from '../restaurant/staff.guard';
import { PrismaService } from '../prisma.service';
import { AgentProfileDto, LeadStatusDto, PropertyUpsertDto, ViewingStatusDto } from './real-estate-admin.dto';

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
    return this.db.property.findMany({ where, include: { agent: { select: { fullName: true, email: true } }, _count: { select: { inquiries: true, viewings: true } } }, orderBy: { updatedAt: 'desc' }, take: 200 });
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
