import { Module } from '@nestjs/common';
import { HealthcareAdminController, HealthcareController, HealthcareDoctorController, HealthcareStaffController } from './healthcare.controller';
import { HealthcareService } from './healthcare.service';
import { PatientGuard } from './patient.guard';
import { PrismaService } from '../prisma.service';
import { StaffGuard } from '../restaurant/staff.guard';
@Module({controllers:[HealthcareController,HealthcareDoctorController,HealthcareStaffController,HealthcareAdminController],providers:[HealthcareService,PatientGuard,PrismaService,StaffGuard]})
export class HealthcareModule{}
