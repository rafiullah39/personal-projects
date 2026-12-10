import { Body, Controller, Post } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { PortfolioInquiryDto } from './portfolio.dto';
import { PortfolioService } from './portfolio.service';
@Controller('portfolio') export class PortfolioController {
  constructor(private readonly portfolio:PortfolioService){}
  @Post('inquiries') @Throttle({default:{ttl:60000,limit:4}}) inquiry(@Body() input:PortfolioInquiryDto){return this.portfolio.createInquiry(input);}
}
