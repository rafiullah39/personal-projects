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
import { RealEstateController } from './real-estate/real-estate.controller';
import { RealEstateService } from './real-estate/real-estate.service';
import { RealEstateAdminController } from './real-estate/real-estate-admin.controller';
import { StoreAdminController, StoreController } from './store/store.controller';
import { StoreService } from './store/store.service';
import { EducationController, EducationAdminController, EducationStudentController, EducationTeacherController, EducationGuardianController } from './education/education.controller';
import { EducationService } from './education/education.service';
import { HospitalityController, HospitalityAdminController } from './hospitality/hospitality.controller';
import { HospitalityService } from './hospitality/hospitality.service';
import { DigitalAgencyController, DigitalAgencyAdminController, DigitalAgencyLeadController } from './digital-agency/digital-agency.controller';
import { DigitalAgencyService } from './digital-agency/digital-agency.service';
import { AutomotiveAdminController, AutomotiveController } from './automotive/automotive.controller';
import { AutomotiveService } from './automotive/automotive.service';
import { ArchitectureController, ArchitectureAdminController } from './architecture/architecture.controller';
import { ArchitectureService } from './architecture/architecture.service';
import { PortfolioController } from './portfolio/portfolio.controller';
import { PortfolioService } from './portfolio/portfolio.service';
import { HealthcareModule } from './healthcare/healthcare.module';

@Controller('health')
export class HealthController {
  @Get()
  check() { return { status: 'ok' }; }
}

@Module({ imports: [ThrottlerModule.forRoot([{ ttl: 60000, limit: 60 }]),HealthcareModule], controllers: [HealthController, RestaurantController, RestaurantAdminController, AuthController, StaffAdminController, RealEstateController, RealEstateAdminController, StoreController, StoreAdminController, EducationController, EducationAdminController, EducationStudentController, EducationTeacherController, EducationGuardianController, HospitalityController, HospitalityAdminController, DigitalAgencyController, DigitalAgencyAdminController, DigitalAgencyLeadController, AutomotiveController, AutomotiveAdminController, ArchitectureController, ArchitectureAdminController, PortfolioController], providers: [PrismaService, RestaurantService, StaffGuard, AuthService, GalleryService, RealEstateService, StoreService, EducationService, HospitalityService, DigitalAgencyService, AutomotiveService, ArchitectureService, PortfolioService, { provide: APP_GUARD, useClass: ThrottlerGuard }] })
export class AppModule {}
