import { Body, Controller, Delete, Get, Param, Patch, Post, Put, Query, Req, Res, SetMetadata, StreamableFile, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Throttle } from '@nestjs/throttler';
import { Request } from 'express';
import type { Response } from 'express';
import { StaffRole } from '@prisma/client';
import { StaffGuard, STAFF_ROLES } from '../restaurant/staff.guard';
import { AgencyConsultationRequestDto, AgencyConsultationStatusDto, AgencyInquiryDto, AgencyLeadUpdateDto, AgencyProfileDto, AgencyProjectBriefDto, AgencyPublicationDto, AgencyTestimonialDto, CreateAgencyArticleDto, CreateAgencyProjectDto, CreateAgencyServiceDto, CreateAgencySlotDto, CreateAgencyTeamDto, PublicAgencyListDto, UpdateAgencyArticleDto, UpdateAgencyProjectDto, UpdateAgencyServiceDto, UpdateAgencyTeamDto } from './digital-agency.dto';
import { DigitalAgencyService } from './digital-agency.service';
type StaffRequest=Request&{staffUser:{id:string;role:StaffRole}};

@Controller('agency')
export class DigitalAgencyController {
  constructor(private readonly agency:DigitalAgencyService){}
  @Get('profile') profile(){return this.agency.profile();}
  @Get('services') services(){return this.agency.servicesPublic();}
  @Get('services/:slug') service(@Param('slug') slug:string){return this.agency.servicePublic(slug);}
  @Get('projects') projects(@Query() query:PublicAgencyListDto){return this.agency.projectsPublic(query.page,query.limit);}
  @Get('projects/:slug') project(@Param('slug') slug:string){return this.agency.projectPublic(slug);}
  @Get('projects/:projectId/images/:imageId/file') async image(@Param('projectId') projectId:string,@Param('imageId') imageId:string,@Res({passthrough:true}) response:Response){const file=await this.agency.projectImage(projectId,imageId);response.set({'Content-Type':file.mimeType,'Cache-Control':'public, max-age=86400, immutable','X-Content-Type-Options':'nosniff'});return new StreamableFile(file.bytes);}
  @Get('team') team(){return this.agency.teamPublic();}
  @Get('testimonials') testimonials(){return this.agency.testimonialsPublic();}
  @Get('articles') articles(@Query() query:PublicAgencyListDto){return this.agency.articlesPublic(query.page,query.limit);}
  @Get('articles/:slug') article(@Param('slug') slug:string){return this.agency.articlePublic(slug);}
  @Post('inquiries') @Throttle({default:{ttl:60000,limit:4}}) inquiry(@Body() input:AgencyInquiryDto){return this.agency.createInquiry(input);}
  @Post('briefs') @Throttle({default:{ttl:60000,limit:3}}) brief(@Body() input:AgencyProjectBriefDto){return this.agency.createBrief(input);}
  @Get('consultations/slots') slots(@Query('from') from?:string,@Query('to') to?:string){return this.agency.slots(from,to);}
  @Post('consultations/requests') @Throttle({default:{ttl:60000,limit:4}}) consultation(@Body() input:AgencyConsultationRequestDto){return this.agency.requestConsultation(input);}
}

@Controller('agency/admin')
@UseGuards(StaffGuard)
@SetMetadata(STAFF_ROLES,[StaffRole.ADMIN])
export class DigitalAgencyAdminController {
  constructor(private readonly agency:DigitalAgencyService){}
  @Get('staff') staff(){return this.agency.staffDirectory();}
  @Get('profile') profile(){return this.agency.adminProfile();}
  @Put('profile') profileSave(@Body() input:AgencyProfileDto,@Req() req:StaffRequest){return this.agency.saveProfile(input,req.staffUser.id);}
  @Get('services') services(){return this.agency.adminServices();}
  @Post('services') serviceCreate(@Body() input:CreateAgencyServiceDto,@Req() req:StaffRequest){return this.agency.createService(input,req.staffUser.id);}
  @Patch('services/:id') serviceUpdate(@Param('id') id:string,@Body() input:UpdateAgencyServiceDto,@Req() req:StaffRequest){return this.agency.updateService(id,input,req.staffUser.id);}
  @Patch('services/:id/publication') servicePublish(@Param('id') id:string,@Body() input:AgencyPublicationDto,@Req() req:StaffRequest){return this.agency.setServicePublished(id,input.published,req.staffUser.id);}
  @Get('projects') projects(){return this.agency.adminProjects();}
  @Post('projects') projectCreate(@Body() input:CreateAgencyProjectDto,@Req() req:StaffRequest){return this.agency.createProject(input,req.staffUser.id);}
  @Patch('projects/:id') projectUpdate(@Param('id') id:string,@Body() input:UpdateAgencyProjectDto,@Req() req:StaffRequest){return this.agency.updateProject(id,input,req.staffUser.id);}
  @Patch('projects/:id/publication') projectPublish(@Param('id') id:string,@Body() input:AgencyPublicationDto,@Req() req:StaffRequest){return this.agency.setProjectPublished(id,input.published,req.staffUser.id);}
  @Post('projects/:id/images') @UseInterceptors(FileInterceptor('image',{limits:{fileSize:8*1024*1024},storage:require('multer').memoryStorage()})) imageUpload(@Param('id') id:string,@UploadedFile() image:Express.Multer.File,@Body('alt') alt:string,@Req() req:StaffRequest){return this.agency.uploadProjectImage(id,image,alt,req.staffUser.id);}
  @Delete('projects/:id/images/:imageId') imageDelete(@Param('id') id:string,@Param('imageId') imageId:string,@Req() req:StaffRequest){return this.agency.deleteProjectImage(id,imageId,req.staffUser.id);}
  @Get('team') team(){return this.agency.adminTeam();}
  @Post('team') teamCreate(@Body() input:CreateAgencyTeamDto,@Req() req:StaffRequest){return this.agency.createTeam(input,req.staffUser.id);}
  @Patch('team/:id') teamUpdate(@Param('id') id:string,@Body() input:UpdateAgencyTeamDto,@Req() req:StaffRequest){return this.agency.updateTeam(id,input,req.staffUser.id);}
  @Get('articles') articles(){return this.agency.adminArticles();}
  @Post('articles') articleCreate(@Body() input:CreateAgencyArticleDto,@Req() req:StaffRequest){return this.agency.createArticle(input,req.staffUser.id);}
  @Patch('articles/:id') articleUpdate(@Param('id') id:string,@Body() input:UpdateAgencyArticleDto,@Req() req:StaffRequest){return this.agency.updateArticle(id,input,req.staffUser.id);}
  @Get('testimonials') testimonials(){return this.agency.adminTestimonials();}
  @Post('testimonials') testimonialCreate(@Body() input:AgencyTestimonialDto,@Req() req:StaffRequest){return this.agency.createTestimonial(input,req.staffUser.id);}
  @Patch('testimonials/:id') testimonialUpdate(@Param('id') id:string,@Body() input:AgencyTestimonialDto,@Req() req:StaffRequest){return this.agency.updateTestimonial(id,input,req.staffUser.id);}
  @Get('consultations/slots') consultationSlots(){return this.agency.adminSlots();}
  @Post('consultations/slots') consultationSlotCreate(@Body() input:CreateAgencySlotDto,@Req() req:StaffRequest){return this.agency.createSlot(input,req.staffUser.id);}
  @Patch('consultations/requests/:id') consultationUpdate(@Param('id') id:string,@Body() input:AgencyConsultationStatusDto,@Req() req:StaffRequest){return this.agency.updateConsultation(id,input.status,req.staffUser.id);}
}

@Controller('agency/admin')
@UseGuards(StaffGuard)
@SetMetadata(STAFF_ROLES,[StaffRole.ADMIN,StaffRole.MANAGER])
export class DigitalAgencyLeadController {
  constructor(private readonly agency:DigitalAgencyService){}
  @Get('inquiries') inquiries(@Req() req:StaffRequest,@Query('status') status?:string){return this.agency.adminInquiries(req.staffUser.id,req.staffUser.role,status);}
  @Patch('inquiries/:id') inquiryUpdate(@Param('id') id:string,@Body() input:AgencyLeadUpdateDto,@Req() req:StaffRequest){return this.agency.updateInquiry(id,input,req.staffUser.id,req.staffUser.role);}
}
