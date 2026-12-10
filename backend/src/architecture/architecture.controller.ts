import { BadRequestException, Body, Controller, Delete, Get, NotFoundException, Param, Patch, Post, Query, Req, SetMetadata, UseGuards } from '@nestjs/common';
import { IsBoolean, IsInt, IsISO8601, IsOptional, IsString, IsUrl, MaxLength, Min, MinLength } from 'class-validator';
import { PrismaService } from '../prisma.service';
import { StaffGuard, STAFF_ROLES } from '../restaurant/staff.guard';
import { ArchitectureInquiryDto, ArchitectureProjectDto, ArchitectureServiceDto, ArchitectureSlotDto, ArchitectureStatusDto, ArchitectureTeamDto } from './architecture.dto';
import { ArchitectureService } from './architecture.service';
class ArchitectureImageDto { @IsUrl({require_protocol:true}) url!:string;@IsString() @MinLength(3) @MaxLength(180) alt!:string;@IsOptional() @IsInt() @Min(0) sortOrder?:number; }
type StaffRequest=import('express').Request&{staffUser:{id:string;role:'ADMIN'|'MANAGER'}};
@Controller('architecture')
export class ArchitectureController {
  constructor(private readonly studio:ArchitectureService,private readonly db:PrismaService){}
  @Get('projects') projects(@Query() q:Record<string,string>){return this.studio.projects(q);}
  @Get('projects/:slug') project(@Param('slug') slug:string){return this.studio.project(slug);}
  @Get('services') services(){return this.studio.services();}
  @Get('team') team(){return this.studio.team();}
  @Get('consultations') consultations(){return this.db.architectureConsultationSlot.findMany({where:{active:true,startsAt:{gt:new Date()},booking:null},orderBy:{startsAt:'asc'},take:50,select:{id:true,startsAt:true,endsAt:true,timezone:true}});}
  @Post('inquiries') inquire(@Body() input:ArchitectureInquiryDto){return this.studio.inquire(input);}
}
@Controller('architecture/admin') @UseGuards(StaffGuard)
export class ArchitectureAdminController {
  constructor(private readonly studio:ArchitectureService,private readonly db:PrismaService){}
  @Get('projects') @SetMetadata(STAFF_ROLES,['ADMIN']) projects(){return this.db.architectureProject.findMany({where:{archivedAt:null},include:{images:{orderBy:{sortOrder:'asc'}}},orderBy:{updatedAt:'desc'},take:300});}
  @Post('projects') @SetMetadata(STAFF_ROLES,['ADMIN']) createProject(@Body() dto:ArchitectureProjectDto){return this.studio.saveProject(dto);}
  @Patch('projects/:id') @SetMetadata(STAFF_ROLES,['ADMIN']) updateProject(@Param('id') id:string,@Body() dto:ArchitectureProjectDto){return this.studio.saveProject(dto,id);}
  @Delete('projects/:id') @SetMetadata(STAFF_ROLES,['ADMIN']) async archiveProject(@Param('id') id:string){const item=await this.db.architectureProject.update({where:{id},data:{archivedAt:new Date(),published:false}}).catch(()=>null);if(!item)throw new NotFoundException('Project not found.');return{archived:true};}
  @Post('projects/:id/images') @SetMetadata(STAFF_ROLES,['ADMIN']) async addImage(@Param('id') id:string,@Body() dto:ArchitectureImageDto){if(!await this.db.architectureProject.findUnique({where:{id}}))throw new NotFoundException('Project not found.');return this.db.architectureImage.create({data:{projectId:id,...dto}});}
  @Delete('projects/:id/images/:imageId') @SetMetadata(STAFF_ROLES,['ADMIN']) async deleteImage(@Param('id') id:string,@Param('imageId') imageId:string){const res=await this.db.architectureImage.deleteMany({where:{id:imageId,projectId:id}});if(!res.count)throw new NotFoundException('Project image not found.');return{deleted:true};}
  @Get('services') @SetMetadata(STAFF_ROLES,['ADMIN']) services(){return this.db.architectureService.findMany({orderBy:{sortOrder:'asc'},take:200});}
  @Post('services') @SetMetadata(STAFF_ROLES,['ADMIN']) createService(@Body() dto:ArchitectureServiceDto){return this.studio.saveService(dto);}
  @Patch('services/:id') @SetMetadata(STAFF_ROLES,['ADMIN']) updateService(@Param('id') id:string,@Body() dto:ArchitectureServiceDto){return this.studio.saveService(dto,id);}
  @Get('team') @SetMetadata(STAFF_ROLES,['ADMIN']) team(){return this.db.architectureTeamMember.findMany({orderBy:{sortOrder:'asc'},take:100});}
  @Post('team') @SetMetadata(STAFF_ROLES,['ADMIN']) createTeam(@Body() dto:ArchitectureTeamDto){return this.studio.saveTeam(dto);}
  @Patch('team/:id') @SetMetadata(STAFF_ROLES,['ADMIN']) updateTeam(@Param('id') id:string,@Body() dto:ArchitectureTeamDto){return this.studio.saveTeam(dto,id);}
  @Post('consultations/slots') @SetMetadata(STAFF_ROLES,['ADMIN']) createSlot(@Body() dto:ArchitectureSlotDto){return this.studio.addSlot(dto);}
  @Get('consultations/slots') @SetMetadata(STAFF_ROLES,['ADMIN']) slots(){return this.db.architectureConsultationSlot.findMany({include:{booking:{select:{id:true,name:true,email:true,status:true}}},orderBy:{startsAt:'asc'},take:200});}
  @Get('inquiries') inquiries(@Req() req:StaffRequest){return this.db.architectureInquiry.findMany({where:req.staffUser.role==='ADMIN'?{}:{assignedStaffId:req.staffUser.id},include:{project:{select:{title:true,slug:true}},consultationSlot:{select:{startsAt:true,endsAt:true,timezone:true}}},orderBy:{createdAt:'desc'},take:300});}
  @Patch('inquiries/:id') async updateInquiry(@Req() req:StaffRequest,@Param('id') id:string,@Body() dto:ArchitectureStatusDto){const existing=await this.db.architectureInquiry.findFirst({where:{id,...(req.staffUser.role==='ADMIN'?{}:{assignedStaffId:req.staffUser.id})}});if(!existing)throw new NotFoundException('Inquiry not found in your queue.');if(req.staffUser.role!=='ADMIN'&&dto.assignedStaffId!==undefined)throw new BadRequestException('Only administrators can assign inquiries.');const data:any={status:dto.status};if(req.staffUser.role==='ADMIN'&&dto.assignedStaffId!==undefined)data.assignedStaffId=dto.assignedStaffId;if(dto.status==='CANCELLED'&&existing.consultationSlotId)data.consultationSlotId=null;const result=await this.db.architectureInquiry.update({where:{id},data});if(dto.status==='CANCELLED'&&existing.consultationSlotId)await this.db.architectureConsultationSlot.update({where:{id:existing.consultationSlotId},data:{active:true}});return result;}
}
