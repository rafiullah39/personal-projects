import { BadRequestException, Body, Controller, Delete, Get, Param, Patch, Post, Put, SetMetadata, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { STAFF_ROLES } from './staff.guard';
import { CreateReservationDto } from './dto';
import { RestaurantService } from './restaurant.service';
import { GalleryService } from './gallery.service';
import { FileInterceptor } from '@nestjs/platform-express';
import { CreateCategoryDto, CreateDishDto, SetHoursDto, UpdateDishDto, UpdateReservationDto, RestaurantProfileDto } from './admin.dto';
import { StaffGuard } from './staff.guard';

@Controller('restaurant/admin')
@UseGuards(StaffGuard)
export class RestaurantAdminController {
  constructor(private readonly db: PrismaService, private readonly gallery: GalleryService, private readonly restaurant: RestaurantService) {}

  @Get('categories')
  categories() { return this.db.menuCategory.findMany({ orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }] }); }
  @Get('dishes')
  dishes() { return this.db.dish.findMany({ where: { archivedAt: null }, include: { category: true }, orderBy: { name: 'asc' }, take: 200 }); }

  @Post('categories')
  @SetMetadata(STAFF_ROLES, ['ADMIN'])
  createCategory(@Body() input: CreateCategoryDto) {
    return this.db.menuCategory.create({ data: input });
  }
  @Post('dishes')
  async createDish(@Body() input: CreateDishDto) {
    const category = await this.db.menuCategory.findUnique({ where: { id: input.categoryId } });
    if (!category) throw new BadRequestException('Unknown category.');
    return this.db.dish.create({ data: input });
  }
  @Delete('dishes/:id')
  archiveDish(@Param('id') id: string) {
    return this.db.dish.update({ where: { id }, data: { archivedAt: new Date(), available: false } });
  }
  @Patch('dishes/:id')
  updateDish(@Param('id') id: string, @Body() input: UpdateDishDto) {
    return this.db.dish.update({ where: { id }, data: input });
  }
  @Post('hours')
  @SetMetadata(STAFF_ROLES, ['ADMIN'])
  setHours(@Body() input: SetHoursDto) {
    if (!input.closed && (!input.opensAt || !input.closesAt || input.opensAt >= input.closesAt)) {
      throw new BadRequestException('Open days need valid opening and closing times.');
    }
    const data = { opensAt: input.closed ? null : input.opensAt, closesAt: input.closed ? null : input.closesAt, closed: input.closed };
    return this.db.openingHours.upsert({ where: { dayOfWeek: input.dayOfWeek }, create: { dayOfWeek: input.dayOfWeek, ...data }, update: data });
  }
  @Get('profile')
  async profile() { return { profile: await this.db.restaurantProfile.findUnique({ where: { id: 'saffron' } }) }; }
  @Put('profile')
  @SetMetadata(STAFF_ROLES, ['ADMIN'])
  setProfile(@Body() input: RestaurantProfileDto) {
    return this.db.restaurantProfile.upsert({ where: { id: 'saffron' }, create: { id: 'saffron', ...input }, update: input });
  }

  @Get('gallery')
  galleryItems() { return this.gallery.listStaff(); }
  @Post('gallery')
  @UseInterceptors(FileInterceptor('image', { limits: { fileSize: 5 * 1024 * 1024 } }))
  uploadImage(@UploadedFile() image: Express.Multer.File, @Body('alt') alt: string) {
    return this.gallery.upload(image, alt);
  }
  @Patch('gallery/:id')
  setImageVisible(@Param('id') id: string, @Body('visible') visible: boolean) {
    if (typeof visible !== 'boolean') throw new BadRequestException('visible must be a boolean.');
    return this.gallery.setVisible(id, visible);
  }

  @Post('reservations')
  createReservation(@Body() input: CreateReservationDto) { return this.restaurant.reserve(input); }

  @Get('reservations')
  reservations() { return this.db.reservation.findMany({ orderBy: { startsAt: 'asc' }, take: 100, select: { id: true, guestName: true, guestEmail: true, partySize: true, startsAt: true, status: true } }); }
  @Patch('reservations/:id')
  updateReservation(@Param('id') id: string, @Body() input: UpdateReservationDto) {
    return this.db.reservation.update({ where: { id }, data: { status: input.status } });
  }
  @Get('inquiries')
  inquiries() { return this.db.contactInquiry.findMany({ orderBy: { createdAt: 'desc' }, take: 100 }); }
  @Patch('inquiries/:id/resolve')
  resolveInquiry(@Param('id') id: string) {
    return this.db.contactInquiry.update({ where: { id }, data: { resolved: true } });
  }
}
