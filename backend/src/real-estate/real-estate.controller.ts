import { Body, Controller, Delete, Get, Param, Post, Query } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { ListPropertiesDto } from './list-properties.dto';
import { PropertyInquiryDto, ViewingRequestDto } from './property-lead.dto';
import { FavoriteVisitorDto } from './favorite.dto';
import { RealEstateService } from './real-estate.service';

@Controller('real-estate')
export class RealEstateController {
  constructor(private readonly realEstate: RealEstateService) {}
  @Get('properties')
  properties(@Query() query: ListPropertiesDto) { return this.realEstate.list(query); }
  @Get('properties/:slug')
  property(@Param('slug') slug: string) { return this.realEstate.detail(slug); }
  @Get('agents')
  agents() { return this.realEstate.agents(); }
  @Post('properties/:slug/inquiries')
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  inquire(@Param('slug') slug: string, @Body() input: PropertyInquiryDto) { return this.realEstate.inquire(slug, input); }
  @Post('properties/:slug/viewings')
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  requestViewing(@Param('slug') slug: string, @Body() input: ViewingRequestDto) { return this.realEstate.requestViewing(slug, input); }
  @Get('favorites')
  favorites(@Query() input: FavoriteVisitorDto) { return this.realEstate.favorites(input.visitorKey); }
  @Post('properties/:slug/favorite')
  favorite(@Param('slug') slug: string, @Body() input: FavoriteVisitorDto) { return this.realEstate.addFavorite(slug, input.visitorKey); }
  @Delete('properties/:slug/favorite')
  unfavorite(@Param('slug') slug: string, @Body() input: FavoriteVisitorDto) { return this.realEstate.removeFavorite(slug, input.visitorKey); }
}
