import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma.service';
import { ListPropertiesDto } from './list-properties.dto';
import { PropertyInquiryDto, ViewingRequestDto } from './property-lead.dto';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const propertyUploadDir = resolve(process.env.REALESTATE_UPLOAD_DIR ?? resolve(__dirname, '../../../uploads/real-estate'));

@Injectable()
export class RealEstateService {
  constructor(private readonly db: PrismaService) {}

  async list(input: ListPropertiesDto) {
    if (input.minPrice && input.maxPrice && Number(input.minPrice) > Number(input.maxPrice)) throw new BadRequestException('Minimum price exceeds maximum price.');
    const page = input.page ?? 1;
    const limit = input.limit ?? 12;
    const where: Prisma.PropertyWhereInput = {
      status: 'ACTIVE',
      ...(input.location ? { OR: [{ city: { contains: input.location, mode: 'insensitive' } }, { location: { contains: input.location, mode: 'insensitive' } }] } : {}),
      ...(input.propertyType ? { propertyType: input.propertyType } : {}),
      ...(input.listingType ? { listingType: input.listingType } : {}),
      ...(input.bedrooms !== undefined ? { bedrooms: { gte: input.bedrooms } } : {}),
      ...(input.bathrooms !== undefined ? { bathrooms: { gte: input.bathrooms } } : {}),
      ...(input.minPrice || input.maxPrice ? { price: { ...(input.minPrice ? { gte: input.minPrice } : {}), ...(input.maxPrice ? { lte: input.maxPrice } : {}) } } : {}),
    };
    const orderBy: Prisma.PropertyOrderByWithRelationInput = input.sort === 'price-asc' ? { price: 'asc' } : input.sort === 'price-desc' ? { price: 'desc' } : { createdAt: 'desc' };
    const [items, total] = await this.db.$transaction([
      this.db.property.findMany({ where, orderBy, skip: (page - 1) * limit, take: limit, select: { id: true, slug: true, title: true, price: true, propertyType: true, listingType: true, status: true, location: true, city: true, bedrooms: true, bathrooms: true, areaSqM: true, featured: true, images: { take: 1, orderBy: { sortOrder: 'asc' }, select: { id: true, alt: true } } } }),
      this.db.property.count({ where }),
    ]);
    return { items, total, page, limit, pages: Math.ceil(total / limit) };
  }

  async detail(slug: string) {
    const row = await this.db.property.findFirst({ where: { slug, status: 'ACTIVE' }, include: { images: { orderBy: { sortOrder: 'asc' }, select: { id: true, alt: true, fileName: true } }, agent: { select: { id: true, fullName: true, bio: true, avatarUrl: true, email: true, phone: true } } } });
    if (!row) throw new NotFoundException('Property not found.');
    row.images = row.images.map((image) => ({ ...image, url: `/api/real-estate/properties/${row.id}/images/${image.id}/file` }));
    return row;
  }

  agents() { return this.db.agentProfile.findMany({ where: { active: true }, select: { id: true, fullName: true, bio: true, avatarUrl: true, email: true, phone: true }, orderBy: { fullName: 'asc' } }); }

  async publicImage(propertyId: string, imageId: string) {
    const image = await this.db.propertyImage.findFirst({ where: { id: imageId, propertyId, property: { status: 'ACTIVE' } } });
    if (!image) throw new NotFoundException('Image not found.');
    try { return { bytes: await readFile(resolve(propertyUploadDir, image.fileName)), mimeType: image.mimeType }; }
    catch { throw new NotFoundException('Image file is unavailable.'); }
  }

  private async activeProperty(slug: string) {
    const property = await this.db.property.findFirst({ where: { slug, status: 'ACTIVE' }, select: { id: true } });
    if (!property) throw new NotFoundException('Property not found.');
    return property;
  }

  async inquire(slug: string, input: PropertyInquiryDto) {
    const property = await this.activeProperty(slug);
    const lead = await this.db.propertyInquiry.create({ data: { propertyId: property.id, name: input.name.trim(), email: input.email.trim().toLowerCase(), phone: input.phone?.trim() || null, message: input.message.trim() } });
    return { id: lead.id, status: lead.status, createdAt: lead.createdAt };
  }

  async requestViewing(slug: string, input: ViewingRequestDto) {
    const property = await this.activeProperty(slug);
    const requestedAt = new Date(input.requestedAt);
    if (Number.isNaN(requestedAt.getTime()) || requestedAt.getTime() < Date.now() + 60 * 60 * 1000 || requestedAt.getTime() > Date.now() + 90 * 24 * 60 * 60 * 1000) {
      throw new BadRequestException('Choose a viewing time between one hour and 90 days from now.');
    }
    const viewing = await this.db.viewingAppointment.create({ data: { propertyId: property.id, name: input.name.trim(), email: input.email.trim().toLowerCase(), phone: input.phone?.trim() || null, requestedAt } });
    return { id: viewing.id, status: viewing.status, requestedAt: viewing.requestedAt };
  }

  private visitorHash(key: string) { return createHash('sha256').update(key.toLowerCase()).digest('hex'); }

  async favorites(key: string) {
    const rows = await this.db.propertyFavorite.findMany({ where: { visitorKeyHash: this.visitorHash(key), property: { status: 'ACTIVE' } }, select: { property: { select: { slug: true } } } });
    return { slugs: rows.map((row) => row.property.slug) };
  }

  async addFavorite(slug: string, key: string) {
    const property = await this.activeProperty(slug);
    await this.db.propertyFavorite.upsert({ where: { propertyId_visitorKeyHash: { propertyId: property.id, visitorKeyHash: this.visitorHash(key) } }, create: { propertyId: property.id, visitorKeyHash: this.visitorHash(key) }, update: {} });
    return { favorite: true };
  }

  async removeFavorite(slug: string, key: string) {
    const property = await this.activeProperty(slug);
    await this.db.propertyFavorite.deleteMany({ where: { propertyId: property.id, visitorKeyHash: this.visitorHash(key) } });
    return { favorite: false };
  }
}
