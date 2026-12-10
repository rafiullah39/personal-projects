import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { PortfolioInquiryDto } from './portfolio.dto';
@Injectable() export class PortfolioService {
  constructor(private readonly db:PrismaService){}
  createInquiry(input:PortfolioInquiryDto){return this.db.portfolioInquiry.create({data:{name:input.name.trim(),email:input.email.toLowerCase().trim(),organization:input.organization?.trim(),subject:input.subject.trim(),message:input.message.trim()}}).then(({id,createdAt})=>({received:true,reference:id,receivedAt:createdAt}));}
}
