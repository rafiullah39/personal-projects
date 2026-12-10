import { Body, ConflictException, Controller, Delete, ForbiddenException, Get, Headers, NotFoundException, Param, Patch, Post, Req, SetMetadata, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { HealthcareAppointmentStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma.service';
import { StaffGuard, STAFF_ROLES } from '../restaurant/staff.guard';
import { AppointmentStatusDto, DepartmentDto, DoctorDto, HealthcareServiceDto, InquiryDto, PatientLoginDto, PatientRegisterDto, ReceptionistDto, RequestAppointmentDto, SlotDto } from './healthcare.dto';
import { HealthcareService } from './healthcare.service';
import { PatientGuard, patientTokenHash } from './patient.guard';
type PatientRequest=import('express').Request&{patient:{id:string}};
type StaffRequest=import('express').Request&{staffUser:{id:string;role:'ADMIN'|'MANAGER'}};

@Controller('healthcare')
export class HealthcareController {
 constructor(private readonly care:HealthcareService,private readonly db:PrismaService){}
 @Get('departments') departments(){return this.care.departments();}
 @Get('services') services(){return this.care.services();}
 @Get('doctors') doctors(){return this.care.doctors();}
 @Get('doctors/:slug/availability') availability(@Param('slug') slug:string){return this.care.availability(slug);}
 @Post('patients/register') @Throttle({default:{ttl:60000,limit:4}}) register(@Body() dto:PatientRegisterDto){return this.care.register(dto);}
 @Post('patients/login') @Throttle({default:{ttl:60000,limit:8}}) login(@Body() dto:PatientLoginDto){return this.care.login(dto);}
 @Post('patients/logout') @UseGuards(PatientGuard) async logout(@Headers('authorization') auth:string){await this.db.healthcarePatientSession.deleteMany({where:{tokenHash:patientTokenHash(auth.slice(7))}});return{signedOut:true};}
 @Post('appointments') @UseGuards(PatientGuard) request(@Req() req:PatientRequest,@Body() dto:RequestAppointmentDto){return this.care.request(req.patient.id,dto.slotId);}
 @Get('patients/me') @UseGuards(PatientGuard) me(@Req() req:PatientRequest){return this.db.healthcarePatient.findUnique({where:{id:req.patient.id},select:{id:true,name:true,email:true,phone:true,createdAt:true}});}
 @Get('patients/me/appointments') @UseGuards(PatientGuard) history(@Req() req:PatientRequest){return this.care.history(req.patient.id);}
 @Patch('patients/me/appointments/:id/cancel') @UseGuards(PatientGuard) cancel(@Req() req:PatientRequest,@Param('id') id:string){return this.care.cancel(req.patient.id,id);}
 @Post('inquiries') @Throttle({default:{ttl:60000,limit:4}}) inquire(@Body() dto:InquiryDto){return this.care.inquire(dto);}
}

@Controller('healthcare/doctor') @UseGuards(StaffGuard)
export class HealthcareDoctorController {
 constructor(private readonly care:HealthcareService,private readonly db:PrismaService){}
 @Get('appointments') schedule(@Req() req:StaffRequest){return this.care.doctorSchedule(req.staffUser.id).then(async doctor=>{if(!doctor)throw new NotFoundException('No doctor profile is assigned to this account.');return doctor.appointments;});}
 @Patch('appointments/:id/status') async update(@Req() req:StaffRequest,@Param('id') id:string,@Body() dto:AppointmentStatusDto){const doctor=await this.db.healthcareDoctor.findUnique({where:{staffUserId:req.staffUser.id},select:{id:true}});if(!doctor)throw new NotFoundException();const appt=await this.db.healthcareAppointment.findFirst({where:{id,doctorId:doctor.id},select:{id:true}});if(!appt)throw new NotFoundException();if(!['CONFIRMED','REJECTED','CANCELLED','COMPLETED'].includes(dto.status))throw new ConflictException();return this.care.setStatus(id,dto.status as HealthcareAppointmentStatus,dto.slotId);}
}

@Controller('healthcare/staff') @UseGuards(StaffGuard)
export class HealthcareStaffController {
 constructor(private readonly care:HealthcareService,private readonly db:PrismaService){}
 @Get('appointments') @SetMetadata(STAFF_ROLES,['ADMIN','MANAGER']) async queue(@Req() req:StaffRequest){if(req.staffUser.role!=='ADMIN'){if(await this.db.healthcareDoctor.findUnique({where:{staffUserId:req.staffUser.id},select:{id:true}}))throw new ForbiddenException('Doctors must use their assigned schedule.');if(!await this.db.healthcareReceptionist.findUnique({where:{staffUserId:req.staffUser.id}}))throw new ForbiddenException('Receptionist access has not been assigned.');}return this.db.healthcareAppointment.findMany({where:{status:{in:['REQUESTED','CONFIRMED']}},select:{id:true,status:true,createdAt:true,patient:{select:{name:true,email:true,phone:true}},doctor:{select:{id:true,name:true}},slot:{select:{startsAt:true,endsAt:true,timezone:true}}},orderBy:{slot:{startsAt:'asc'}},take:300});}
 @Get('availability') @SetMetadata(STAFF_ROLES,['ADMIN','MANAGER']) async availability(@Req() req:StaffRequest){if(req.staffUser.role!=='ADMIN'&&(!await this.db.healthcareReceptionist.findUnique({where:{staffUserId:req.staffUser.id}})||await this.db.healthcareDoctor.findUnique({where:{staffUserId:req.staffUser.id},select:{id:true}})))throw new ForbiddenException();return this.db.healthcareAvailabilitySlot.findMany({where:{active:true,startsAt:{gt:new Date()},doctor:{published:true}},select:{id:true,doctorId:true,startsAt:true,endsAt:true,timezone:true,doctor:{select:{name:true}}},orderBy:{startsAt:'asc'},take:500});}
 @Patch('appointments/:id/status') @SetMetadata(STAFF_ROLES,['ADMIN','MANAGER']) async update(@Req() req:StaffRequest,@Param('id') id:string,@Body() dto:AppointmentStatusDto){if(req.staffUser.role!=='ADMIN'&&(!await this.db.healthcareReceptionist.findUnique({where:{staffUserId:req.staffUser.id}})||await this.db.healthcareDoctor.findUnique({where:{staffUserId:req.staffUser.id},select:{id:true}})))throw new ForbiddenException('Receptionist access has not been assigned.');if(!['CONFIRMED','REJECTED','CANCELLED','COMPLETED'].includes(dto.status))throw new ConflictException();return this.care.setStatus(id,dto.status as HealthcareAppointmentStatus,dto.slotId);}
 @Get('inquiries') @SetMetadata(STAFF_ROLES,['ADMIN','MANAGER']) inquiries(){return this.db.healthcareInquiry.findMany({select:{id:true,name:true,email:true,message:true,status:true,createdAt:true},orderBy:{createdAt:'desc'},take:200});}
}

@Controller('healthcare/admin') @UseGuards(StaffGuard)
export class HealthcareAdminController {
 constructor(private readonly db:PrismaService){}
 @Get('departments') @SetMetadata(STAFF_ROLES,['ADMIN']) departments(){return this.db.healthcareDepartment.findMany({orderBy:{sortOrder:'asc'}});}
 @Post('departments') @SetMetadata(STAFF_ROLES,['ADMIN']) createDepartment(@Body() dto:DepartmentDto){return this.db.healthcareDepartment.create({data:dto});}
 @Patch('departments/:id') @SetMetadata(STAFF_ROLES,['ADMIN']) async updateDepartment(@Param('id') id:string,@Body() dto:DepartmentDto){if(!await this.db.healthcareDepartment.findUnique({where:{id}}))throw new NotFoundException();return this.db.healthcareDepartment.update({where:{id},data:dto});}
 @Delete('departments/:id') @SetMetadata(STAFF_ROLES,['ADMIN']) async deleteDepartment(@Param('id') id:string){try{await this.db.healthcareDepartment.delete({where:{id}});return{deleted:true};}catch{throw new ConflictException('Department is in use or does not exist.');}}
 @Get('services') @SetMetadata(STAFF_ROLES,['ADMIN']) services(){return this.db.healthcareService.findMany({include:{department:{select:{name:true}}},orderBy:{sortOrder:'asc'}});}
 @Post('services') @SetMetadata(STAFF_ROLES,['ADMIN']) createService(@Body() dto:HealthcareServiceDto){return this.db.healthcareService.create({data:dto});}
 @Patch('services/:id') @SetMetadata(STAFF_ROLES,['ADMIN']) async updateService(@Param('id') id:string,@Body() dto:HealthcareServiceDto){if(!await this.db.healthcareService.findUnique({where:{id}}))throw new NotFoundException();return this.db.healthcareService.update({where:{id},data:dto});}
 @Delete('services/:id') @SetMetadata(STAFF_ROLES,['ADMIN']) async deleteService(@Param('id') id:string){const result=await this.db.healthcareService.deleteMany({where:{id}});if(!result.count)throw new NotFoundException();return{deleted:true};}
 @Get('doctors') @SetMetadata(STAFF_ROLES,['ADMIN']) doctors(){return this.db.healthcareDoctor.findMany({include:{department:{select:{name:true}},staffUser:{select:{id:true,email:true}}},orderBy:{name:'asc'}});}
 @Post('doctors') @SetMetadata(STAFF_ROLES,['ADMIN']) createDoctor(@Body() dto:DoctorDto){return this.db.healthcareDoctor.create({data:dto});}
 @Patch('doctors/:id') @SetMetadata(STAFF_ROLES,['ADMIN']) async updateDoctor(@Param('id') id:string,@Body() dto:DoctorDto){if(!await this.db.healthcareDoctor.findUnique({where:{id}}))throw new NotFoundException();return this.db.healthcareDoctor.update({where:{id},data:dto});}
 @Delete('doctors/:id') @SetMetadata(STAFF_ROLES,['ADMIN']) async deleteDoctor(@Param('id') id:string){try{await this.db.healthcareDoctor.delete({where:{id}});return{deleted:true};}catch{throw new ConflictException('Doctor has appointment history and cannot be deleted. Unpublish the profile instead.');}}
 @Post('availability') @SetMetadata(STAFF_ROLES,['ADMIN']) async createSlot(@Body() dto:SlotDto){const start=new Date(dto.startsAt),end=new Date(dto.endsAt);if(start<=new Date()||end<=start||end.getTime()-start.getTime()<15*60*1000||end.getTime()-start.getTime()>4*60*60*1000)throw new ConflictException('Availability time range is invalid.');try{new Intl.DateTimeFormat('en',{timeZone:dto.timezone});}catch{throw new ConflictException('Time zone must be a valid IANA name.');}if(!await this.db.healthcareDoctor.findFirst({where:{id:dto.doctorId,published:true}}))throw new NotFoundException('Published doctor not found.');try{return await this.db.$transaction(async tx=>{if(await tx.healthcareAvailabilitySlot.findFirst({where:{doctorId:dto.doctorId,startsAt:{lt:end},endsAt:{gt:start}}}))throw new ConflictException('This time overlaps another availability slot.');return tx.healthcareAvailabilitySlot.create({data:{doctorId:dto.doctorId,startsAt:start,endsAt:end,timezone:dto.timezone}});},{isolationLevel:Prisma.TransactionIsolationLevel.Serializable});}catch(error){if(error instanceof ConflictException)throw error;if(error instanceof Prisma.PrismaClientKnownRequestError&&['P2002','P2034'].includes(error.code))throw new ConflictException('This time overlaps another availability slot.');throw error;}}
 @Get('availability') @SetMetadata(STAFF_ROLES,['ADMIN']) slots(){return this.db.healthcareAvailabilitySlot.findMany({include:{doctor:{select:{name:true}}},orderBy:{startsAt:'asc'},take:500});}
 @Delete('availability/:id') @SetMetadata(STAFF_ROLES,['ADMIN']) async deleteSlot(@Param('id') id:string){const slot=await this.db.healthcareAvailabilitySlot.findUnique({where:{id},include:{appointments:{where:{status:{in:['REQUESTED','CONFIRMED']}}}}});if(!slot)throw new NotFoundException();if(slot.appointments.length)throw new ConflictException('An active appointment uses this slot. Cancel or reschedule it first.');await this.db.healthcareAvailabilitySlot.delete({where:{id}});return{deleted:true};}
 @Post('receptionists') @SetMetadata(STAFF_ROLES,['ADMIN']) async assignReceptionist(@Body() dto:ReceptionistDto){const user=await this.db.staffUser.findFirst({where:{id:dto.staffUserId,active:true,role:'MANAGER'}});if(!user)throw new NotFoundException('Active manager account not found.');return this.db.healthcareReceptionist.create({data:dto});}
 @Get('receptionists') @SetMetadata(STAFF_ROLES,['ADMIN']) receptionists(){return this.db.healthcareReceptionist.findMany({include:{staffUser:{select:{email:true,active:true}}},orderBy:{displayName:'asc'}});}
 @Delete('receptionists/:userId') @SetMetadata(STAFF_ROLES,['ADMIN']) async removeReceptionist(@Param('userId') userId:string){const result=await this.db.healthcareReceptionist.deleteMany({where:{staffUserId:userId}});if(!result.count)throw new NotFoundException();return{removed:true};}
}
