import { Controller, Get, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { RestaurantController } from './restaurant/restaurant.controller';
import { RestaurantService } from './restaurant/restaurant.service';

@Controller('health')
export class HealthController {
  @Get()
  check() { return { status: 'ok' }; }
}

@Module({ controllers: [HealthController, RestaurantController], providers: [PrismaService, RestaurantService] })
export class AppModule {}
