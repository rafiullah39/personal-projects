import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { CreateReservationDto } from './dto';
import { RestaurantService } from './restaurant.service';

@Controller('restaurant')
export class RestaurantController {
  constructor(private readonly restaurant: RestaurantService) {}

  @Get('menu')
  menu(@Query('q') query?: string, @Query('category') category?: string) {
    return this.restaurant.menu(query, category);
  }

  @Post('reservations')
  reserve(@Body() input: CreateReservationDto) {
    return this.restaurant.reserve(input);
  }
}
