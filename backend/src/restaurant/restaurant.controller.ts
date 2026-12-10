import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { CreateReservationDto, ManageReservationDto } from './dto';
import { CreateInquiryDto } from './admin.dto';
import { PrismaService } from '../prisma.service';
import { RestaurantService } from './restaurant.service';

@Controller('restaurant')
export class RestaurantController {
  constructor(private readonly restaurant: RestaurantService, private readonly db: PrismaService) {}

  @Get('menu')
  menu(@Query('q') query?: string, @Query('category') category?: string) {
    return this.restaurant.menu(query, category);
  }

  @Get('hours')
  hours() { return this.restaurant.hours(); }

  @Post('inquiries')
  inquire(@Body() input: CreateInquiryDto) { return this.db.contactInquiry.create({ data: input }); }

  @Post('reservations/manage')
  manage(@Body() input: ManageReservationDto) { return this.restaurant.manage(input); }

  @Post('reservations/cancel')
  cancel(@Body() input: ManageReservationDto) { return this.restaurant.cancel(input); }

  @Post('reservations')
  reserve(@Body() input: CreateReservationDto) {
    return this.restaurant.reserve(input);
  }
}
