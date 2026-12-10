import { Body, Controller, Delete, Get, Param, Patch, Post, Query, Req, Res, SetMetadata, StreamableFile, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { FileInterceptor } from '@nestjs/platform-express';
import { Request } from 'express';
import type { Response } from 'express';
import { StaffRole } from '@prisma/client';
import { StaffGuard, STAFF_ROLES } from '../restaurant/staff.guard';
import { CreateHotelInquiryDto, CreateHotelOfferDto, CreateHotelRateDto, CreateHotelReservationDto, CreateHotelServiceDto, CreatePhysicalRoomDto, CreateRoomTypeDto, HotelActiveDto, HotelInquiryStatusDto, HotelPublishedDto, ManageStayDto, RecordHotelPaymentDto, SearchStayDto, UpdateHotelProfileDto, UpdateHotelStatusDto, UpdateOfferDto, UpdatePhysicalRoomDto, UpdateRateDto, UpdateRoomTypeDto, UpdateServiceDto } from './hospitality.dto';
import { HospitalityService } from './hospitality.service';
type StaffRequest=Request&{staffUser:{id:string}};

@Controller('hospitality')
export class HospitalityController {
  constructor(private readonly hotel:HospitalityService){}
  @Get('profile') profile(){return this.hotel.profile();}
  @Get('rooms') search(@Query() input:SearchStayDto){return this.hotel.search(input);}
  @Get('room-types') rooms(){return this.hotel.rooms();}
  @Get('room-types/:slug') room(@Param('slug') slug:string){return this.hotel.room(slug);}
  @Get('offers') offers(){return this.hotel.offers();}
  @Get('services') services(){return this.hotel.services();}
  @Get('room-types/:typeId/images/:imageId/file') async roomImage(@Param('typeId') typeId:string,@Param('imageId') imageId:string,@Res({passthrough:true}) response:Response){const file=await this.hotel.roomImage(typeId,imageId);response.set({'Content-Type':file.mimeType,'Cache-Control':'public, max-age=86400, immutable','X-Content-Type-Options':'nosniff'});return new StreamableFile(file.bytes);}
  @Post('inquiries') @Throttle({default:{ttl:60000,limit:4}}) inquire(@Body() input:CreateHotelInquiryDto){return this.hotel.inquire(input);}
  @Post('reservations') @Throttle({default:{ttl:60000,limit:5}}) book(@Body() input:CreateHotelReservationDto){return this.hotel.book(input);}
  @Post('reservations/manage') @Throttle({default:{ttl:60000,limit:10}}) manage(@Body() input:ManageStayDto){return this.hotel.manage(input.token);}
  @Post('reservations/cancel') @Throttle({default:{ttl:60000,limit:5}}) cancel(@Body() input:ManageStayDto){return this.hotel.cancel(input.token);}
}

@Controller('hospitality/admin')
@UseGuards(StaffGuard)
@SetMetadata(STAFF_ROLES,[StaffRole.ADMIN])
export class HospitalityAdminController {
  constructor(private readonly hotel:HospitalityService){}
  @Get('profile') profile(){return this.hotel.adminProfile();}
  @Get('inquiries') inquiries(){return this.hotel.adminInquiries();}
  @Patch('inquiries/:id') inquiryStatus(@Param('id') id:string,@Body() input:HotelInquiryStatusDto,@Req() req:StaffRequest){return this.hotel.updateInquiry(id,input.status,req.staffUser.id);}
  @Post('profile') saveProfile(@Body() input:UpdateHotelProfileDto,@Req() req:StaffRequest){return this.hotel.saveProfile(input,req.staffUser.id);}
  @Get('room-types') roomTypes(){return this.hotel.adminRoomTypes();}
  @Post('room-types') roomType(@Body() input:CreateRoomTypeDto,@Req() req:StaffRequest){return this.hotel.createRoomType(input,req.staffUser.id);}
  @Patch('room-types/:id') updateRoomType(@Param('id') id:string,@Body() input:UpdateRoomTypeDto,@Req() req:StaffRequest){return this.hotel.updateRoomType(id,input,req.staffUser.id);}
  @Patch('room-types/:id/availability') roomTypeActive(@Param('id') id:string,@Body() input:HotelActiveDto,@Req() req:StaffRequest){return this.hotel.setRoomTypeActive(id,input.active,req.staffUser.id);}
  @Post('room-types/:id/images') @UseInterceptors(FileInterceptor('image',{limits:{fileSize:8*1024*1024},storage:require('multer').memoryStorage()})) uploadRoomImage(@Param('id') id:string,@UploadedFile() image:Express.Multer.File,@Body('alt') alt:string,@Req() req:StaffRequest){return this.hotel.uploadRoomImage(id,image,alt,req.staffUser.id);}
  @Delete('room-types/:id/images/:imageId') deleteRoomImage(@Param('id') id:string,@Param('imageId') imageId:string,@Req() req:StaffRequest){return this.hotel.deleteRoomImage(id,imageId,req.staffUser.id);}
  @Get('rooms') rooms(){return this.hotel.adminRooms();}
  @Post('rooms') room(@Body() input:CreatePhysicalRoomDto,@Req() req:StaffRequest){return this.hotel.createRoom(input,req.staffUser.id);}
  @Patch('rooms/:id') updateRoom(@Param('id') id:string,@Body() input:UpdatePhysicalRoomDto,@Req() req:StaffRequest){return this.hotel.updateRoom(id,input,req.staffUser.id);}
  @Patch('rooms/:id/availability') roomActive(@Param('id') id:string,@Body() input:HotelActiveDto,@Req() req:StaffRequest){return this.hotel.setRoomActive(id,input.active,req.staffUser.id);}
  @Get('rates') rates(){return this.hotel.adminRates();}
  @Post('rates') rate(@Body() input:CreateHotelRateDto,@Req() req:StaffRequest){return this.hotel.createRate(input,req.staffUser.id);}
  @Patch('rates/:id') updateRate(@Param('id') id:string,@Body() input:UpdateRateDto,@Req() req:StaffRequest){return this.hotel.updateRate(id,input,req.staffUser.id);}
  @Patch('rates/:id/availability') rateActive(@Param('id') id:string,@Body() input:HotelActiveDto,@Req() req:StaffRequest){return this.hotel.setRateActive(id,input.active,req.staffUser.id);}
  @Get('offers') offers(){return this.hotel.adminOffers();}
  @Post('offers') offer(@Body() input:CreateHotelOfferDto,@Req() req:StaffRequest){return this.hotel.createOffer(input,req.staffUser.id);}
  @Patch('offers/:id') updateOffer(@Param('id') id:string,@Body() input:UpdateOfferDto,@Req() req:StaffRequest){return this.hotel.updateOffer(id,input,req.staffUser.id);}
  @Patch('offers/:id/publication') offerPublished(@Param('id') id:string,@Body() input:HotelPublishedDto,@Req() req:StaffRequest){return this.hotel.setOfferPublished(id,input.published,req.staffUser.id);}
  @Get('services') services(){return this.hotel.adminServices();}
  @Post('services') service(@Body() input:CreateHotelServiceDto,@Req() req:StaffRequest){return this.hotel.createService(input,req.staffUser.id);}
  @Patch('services/:id') updateService(@Param('id') id:string,@Body() input:UpdateServiceDto,@Req() req:StaffRequest){return this.hotel.updateService(id,input,req.staffUser.id);}
  @Patch('services/:id/publication') servicePublished(@Param('id') id:string,@Body() input:HotelPublishedDto,@Req() req:StaffRequest){return this.hotel.setServicePublished(id,input.published,req.staffUser.id);}
  @Get('reservations') reservations(){return this.hotel.adminReservations();}
  @Patch('reservations/:id') status(@Param('id') id:string,@Body() input:UpdateHotelStatusDto,@Req() req:StaffRequest){return this.hotel.updateStatus(id,input.status,req.staffUser.id);}
  @Post('reservations/:id/payments') payment(@Param('id') id:string,@Body() input:RecordHotelPaymentDto,@Req() req:StaffRequest){return this.hotel.recordPayment(id,input,req.staffUser.id);}
  @Get('reports/occupancy') occupancy(@Query('from') from:string,@Query('to') to:string){return this.hotel.occupancy(from,to);}
}
