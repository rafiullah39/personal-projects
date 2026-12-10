import { ConflictException, Injectable, NotFoundException, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { randomBytes } from 'node:crypto';
import { Prisma, HealthcareAppointmentStatus } from '@prisma/client';
import { hashPassword, verifyPassword } from '../auth/password';
import { PrismaService } from '../prisma.service';
import { patientTokenHash } from './patient.guard';
@Injectable()
export class HealthcareService {
  constructor(private readonly db:PrismaService){}
  async register(input:{name:string;email:string;password:string;phone?:string}){
    const email=input.email.trim().toLowerCase();
    if(await this.db.healthcarePatient.findUnique({where:{email}})) throw new ConflictException('An account with this email cannot be created.');
    const patient=await this.db.healthcarePatient.create({data:{name:input.name.trim(),email,passwordHash:hashPassword(input.password),phone:input.phone?.trim()}});
    return {id:patient.id,email:patient.email,name:patient.name};
  }
  async login(input:{email:string;password:string}){
    const patient=await this.db.healthcarePatient.findUnique({where:{email:input.email.trim().toLowerCase()}});
    if(!patient||!patient.active||!verifyPassword(input.password,patient.passwordHash))throw new UnauthorizedException('Invalid credentials.');
    const token=randomBytes(32).toString('hex'),expiresAt=new Date(Date.now()+12*60*60*1000);
    await this.db.healthcarePatientSession.create({data:{patientId:patient.id,tokenHash:patientTokenHash(token),expiresAt}});
    return {token,expiresAt,patient:{id:patient.id,name:patient.name,email:patient.email}};
  }
  departments(){return this.db.healthcareDepartment.findMany({where:{published:true},select:{id:true,name:true,slug:true,summary:true},orderBy:{sortOrder:'asc'}});}
  services(){return this.db.healthcareService.findMany({where:{published:true,department:{published:true}},select:{id:true,name:true,slug:true,summary:true,department:{select:{name:true,slug:true}}},orderBy:{sortOrder:'asc'}});}
  doctors(){return this.db.healthcareDoctor.findMany({where:{published:true,department:{published:true}},select:{id:true,name:true,slug:true,credentials:true,biography:true,portraitUrl:true,department:{select:{name:true,slug:true}}},orderBy:{name:'asc'}});}
  async availability(slug:string){const doctor=await this.db.healthcareDoctor.findFirst({where:{slug,published:true,department:{published:true}},select:{id:true}});if(!doctor)throw new NotFoundException();return this.db.healthcareAvailabilitySlot.findMany({where:{doctorId:doctor.id,active:true,startsAt:{gt:new Date()}},select:{id:true,startsAt:true,endsAt:true,timezone:true},orderBy:{startsAt:'asc'},take:50});}
  async request(patientId:string,slotId:string){
    try{return await this.db.$transaction(async tx=>{
      const slot=await tx.healthcareAvailabilitySlot.findFirst({where:{id:slotId,active:true,startsAt:{gt:new Date()},doctor:{published:true,department:{published:true}}},include:{doctor:{select:{id:true,name:true,credentials:true}}}});
      if(!slot)throw new ConflictException('That time is no longer available.');
      const claim=await tx.healthcareAvailabilitySlot.updateMany({where:{id:slot.id,active:true},data:{active:false}});
      if(claim.count!==1)throw new ConflictException('That time is no longer available.');
      const appointment=await tx.healthcareAppointment.create({data:{patientId,doctorId:slot.doctorId,slotId:slot.id},select:{id:true,status:true,createdAt:true,doctor:{select:{name:true,credentials:true}},slot:{select:{startsAt:true,endsAt:true,timezone:true}}}});
      return appointment;
    },{isolationLevel:Prisma.TransactionIsolationLevel.Serializable});}catch(error){if(error instanceof ConflictException)throw error;if(error instanceof Prisma.PrismaClientKnownRequestError&&error.code==='P2034')throw new ConflictException('That time is no longer available.');throw error;}
  }
  history(patientId:string){return this.db.healthcareAppointment.findMany({where:{patientId},select:{id:true,status:true,createdAt:true,updatedAt:true,doctor:{select:{name:true,credentials:true}},slot:{select:{startsAt:true,endsAt:true,timezone:true}}},orderBy:{slot:{startsAt:'desc'}},take:100});}
  async cancel(patientId:string,id:string){return this.db.$transaction(async tx=>{const appt=await tx.healthcareAppointment.findFirst({where:{id,patientId}});if(!appt)throw new NotFoundException();if(!['REQUESTED','CONFIRMED'].includes(appt.status))throw new BadRequestException('This appointment cannot be cancelled.');await tx.healthcareAppointment.update({where:{id},data:{status:'CANCELLED'}});await tx.healthcareAvailabilitySlot.update({where:{id:appt.slotId},data:{active:true}});return{cancelled:true};});}
  async setStatus(id:string,status:HealthcareAppointmentStatus,slotId?:string){
    const appt=await this.db.healthcareAppointment.findUnique({where:{id},include:{slot:true}});if(!appt)throw new NotFoundException();
    if(['CANCELLED','REJECTED'].includes(status)){return this.db.$transaction(async tx=>{const updated=await tx.healthcareAppointment.update({where:{id},data:{status}});await tx.healthcareAvailabilitySlot.update({where:{id:appt.slotId},data:{active:true}});return updated;});}
    if(slotId&&slotId!==appt.slotId){try{return await this.db.$transaction(async tx=>{const target=await tx.healthcareAvailabilitySlot.findFirst({where:{id:slotId,doctorId:appt.doctorId,active:true,startsAt:{gt:new Date()}}});if(!target)throw new ConflictException('Selected replacement time is unavailable.');const claimed=await tx.healthcareAvailabilitySlot.updateMany({where:{id:slotId,active:true},data:{active:false}});if(!claimed.count)throw new ConflictException('Selected replacement time is unavailable.');await tx.healthcareAvailabilitySlot.update({where:{id:appt.slotId},data:{active:true}});return tx.healthcareAppointment.update({where:{id},data:{slotId,status}});},{isolationLevel:Prisma.TransactionIsolationLevel.Serializable});}catch(error){if(error instanceof ConflictException)throw error;if(error instanceof Prisma.PrismaClientKnownRequestError&&error.code==='P2034')throw new ConflictException('Selected replacement time is unavailable.');throw error;}}
    return this.db.healthcareAppointment.update({where:{id},data:{status}});
  }
  doctorSchedule(staffUserId:string){return this.db.healthcareDoctor.findUnique({where:{staffUserId},select:{id:true,appointments:{where:{status:{in:['REQUESTED','CONFIRMED']}},select:{id:true,status:true,slot:{select:{startsAt:true,endsAt:true,timezone:true}}},orderBy:{slot:{startsAt:'asc'}},take:100}}});}
  async inquire(input:{name:string;email:string;message:string}){if(/diagnos|symptom|medical record|prescription/i.test(input.message))throw new BadRequestException('Please do not include health information. Contact the clinic directly for care questions.');return this.db.healthcareInquiry.create({data:{name:input.name.trim(),email:input.email.toLowerCase().trim(),message:input.message.trim()},select:{id:true,createdAt:true}});}
}
