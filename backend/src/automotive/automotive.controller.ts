import { BadRequestException, Body, Controller, Delete, Get, Param, Patch, Post, Query, SetMetadata, UseGuards } from '@nestjs/common';
import { StaffGuard, STAFF_ROLES } from '../restaurant/staff.guard';
import { PrismaService } from '../prisma.service';
import { AutomotiveService } from './automotive.service';
import { AutomotiveInquiryDto, AutomotiveStatusDto, AutomotiveTestDriveDto, AutomotiveVehicleDto } from './automotive.dto';

@Controller('automotive')
export class AutomotiveController {
  constructor(private readonly service:AutomotiveService){}
  @Get('vehicles') catalog(@Query() query:Record<string,string>){return this.service.catalog(query);}
  @Get('vehicles/:slug') detail(@Param('slug') slug:string){return this.service.detail(slug);}
  @Post('inquiries') inquiry(@Body() input:AutomotiveInquiryDto){return this.service.inquiry(input);}
  @Post('test-drives') testDrive(@Body() input:AutomotiveTestDriveDto){return this.service.testDrive(input);}
}
@Controller('automotive/admin')
@UseGuards(StaffGuard)
export class AutomotiveAdminController {
  constructor(private readonly service:AutomotiveService,private readonly db:PrismaService){}
  @Get('vehicles') @SetMetadata(STAFF_ROLES,['ADMIN']) vehicles(){return this.db.automotiveVehicle.findMany({where:{archivedAt:null},include:{images:{orderBy:{sortOrder:'asc'}}},orderBy:{updatedAt:'desc'},take:300});}
  @Post('vehicles') @SetMetadata(STAFF_ROLES,['ADMIN']) create(@Body() input:AutomotiveVehicleDto){return this.service.saveVehicle(input);}
  @Patch('vehicles/:id') @SetMetadata(STAFF_ROLES,['ADMIN']) update(@Param('id') id:string,@Body() input:AutomotiveVehicleDto){return this.service.saveVehicle(input,id);}
  @Delete('vehicles/:id') @SetMetadata(STAFF_ROLES,['ADMIN']) archive(@Param('id') id:string){return this.db.automotiveVehicle.update({where:{id},data:{archivedAt:new Date(),published:false,status:'ARCHIVED'}});}
  @Get('inquiries') inquiries(){return this.db.automotiveInquiry.findMany({include:{vehicle:{select:{make:true,model:true,modelYear:true}}},orderBy:{createdAt:'desc'},take:300});}
  @Patch('inquiries/:id') updateInquiry(@Param('id') id:string,@Body() input:AutomotiveStatusDto){if(!['NEW','CONTACTED','QUALIFIED','CLOSED'].includes(input.status))throw new BadRequestException('Unknown inquiry status.');return this.db.automotiveInquiry.update({where:{id},data:{status:input.status}});}
  @Get('test-drives') testDrives(){return this.db.automotiveTestDrive.findMany({include:{vehicle:{select:{make:true,model:true,modelYear:true}}},orderBy:{preferredAt:'asc'},take:300});}
  @Patch('test-drives/:id') updateTestDrive(@Param('id') id:string,@Body() input:AutomotiveStatusDto){if(!['REQUESTED','CONFIRMED','COMPLETED','CANCELLED'].includes(input.status))throw new BadRequestException('Unknown test-drive status.');return this.db.automotiveTestDrive.update({where:{id},data:{status:input.status}});}
}
