import { Body, Controller, Get, NotFoundException, Param, Post, Query, Res, StreamableFile } from '@nestjs/common';
import { CreateReservationDto, ManageReservationDto } from './dto';
import { CreateInquiryDto } from './admin.dto';
import { PrismaService } from '../prisma.service';
import { GalleryService } from './gallery.service';
import { Throttle } from '@nestjs/throttler';
import type { Response } from 'express';
import { RestaurantService } from './restaurant.service';

@Controller('restaurant')
export class RestaurantController {
  constructor(private readonly restaurant: RestaurantService, private readonly db: PrismaService, private readonly gallery: GalleryService) {}

  @Get('menu')
  menu(@Query('q') query?: string, @Query('category') category?: string) {
    return this.restaurant.menu(query, category);
  }

  @Get('menu/:slug')
  async dish(@Param('slug') slug: string) {
    const row = await this.db.dish.findFirst({ where: { slug, available: true, archivedAt: null }, include: { category: true } });
    if (!row) throw new NotFoundException('Dish not found.');
    return row;
  }

  @Get('profile')
  async profile() { return { profile: await this.db.restaurantProfile.findFirst({ where: { id: 'saffron', published: true } }) }; }

  @Get('gallery')
  galleryItems() { return this.gallery.listPublic(); }

  @Get('gallery/:id/file')
  async galleryFile(@Param('id') id: string, @Res({ passthrough: true }) response: Response) {
    const file = await this.gallery.file(id);
    response.setHeader('Content-Type', file.mimeType);
    response.setHeader('Cache-Control', 'public, max-age=3600');
    return new StreamableFile(file.bytes);
  }

  @Get('hours')
  hours() { return this.restaurant.hours(); }

  @Post('inquiries')
  @Throttle({ default: { ttl: 60000, limit: 5 } })
  inquire(@Body() input: CreateInquiryDto) { return this.db.contactInquiry.create({ data: input }); }

  @Post('reservations/manage')
  manage(@Body() input: ManageReservationDto) { return this.restaurant.manage(input); }

  @Post('reservations/cancel')
  cancel(@Body() input: ManageReservationDto) { return this.restaurant.cancel(input); }

  @Post('reservations')
  @Throttle({ default: { ttl: 60000, limit: 10 } })
  reserve(@Body() input: CreateReservationDto) {
    return this.restaurant.reserve(input);
  }
}
