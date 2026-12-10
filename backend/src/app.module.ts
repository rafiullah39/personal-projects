import { Controller, Get, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { RestaurantController } from './restaurant/restaurant.controller';
import { RestaurantService } from './restaurant/restaurant.service';
import { RestaurantAdminController } from './restaurant/admin.controller';
import { StaffGuard } from './restaurant/staff.guard';
import { AuthService } from './auth/auth.service';
import { AuthController } from './auth/auth.controller';
import { GalleryService } from './restaurant/gallery.service';

@Controller('health')
export class HealthController {
  @Get()
  check() { return { status: 'ok' }; }
}

@Module({ controllers: [HealthController, RestaurantController, RestaurantAdminController, AuthController], providers: [PrismaService, RestaurantService, StaffGuard, AuthService, GalleryService] })
export class AppModule {}
