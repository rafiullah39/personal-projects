import { Controller, Get, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { RestaurantController } from './restaurant/restaurant.controller';
import { RestaurantService } from './restaurant/restaurant.service';
import { RestaurantAdminController } from './restaurant/admin.controller';
import { StaffGuard } from './restaurant/staff.guard';
import { AuthService } from './auth/auth.service';
import { AuthController } from './auth/auth.controller';
import { GalleryService } from './restaurant/gallery.service';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { StaffAdminController } from './auth/staff-admin.controller';

@Controller('health')
export class HealthController {
  @Get()
  check() { return { status: 'ok' }; }
}

@Module({ imports: [ThrottlerModule.forRoot([{ ttl: 60000, limit: 60 }])], controllers: [HealthController, RestaurantController, RestaurantAdminController, AuthController, StaffAdminController], providers: [PrismaService, RestaurantService, StaffGuard, AuthService, GalleryService, { provide: APP_GUARD, useClass: ThrottlerGuard }] })
export class AppModule {}
