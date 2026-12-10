import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { AutomotiveInquiryDto, AutomotiveTestDriveDto, AutomotiveVehicleDto } from './automotive.dto';

const slugify=(value:string)=>value.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
@Injectable()
export class AutomotiveService {
  constructor(private readonly db:PrismaService){}
  async catalog(query:Record<string,string|undefined>){
    const page=Math.max(1,Number(query.page)||1),limit=Math.min(24,Math.max(1,Number(query.limit)||12));
    const where:any={published:true,archivedAt:null,...(query.category?{category:{equals:query.category,mode:'insensitive'}}:{}),...(query.make?{make:{contains:query.make,mode:'insensitive'}}:{}),...(query.q?{OR:[{make:{contains:query.q,mode:'insensitive'}},{model:{contains:query.q,mode:'insensitive'}},{trim:{contains:query.q,mode:'insensitive'}}]}:{}),...(query.minPrice||query.maxPrice?{price:{...(query.minPrice?{gte:Number(query.minPrice)}:{}),...(query.maxPrice?{lte:Number(query.maxPrice)}:{})}}:{})};
    if((query.minPrice&&!Number.isFinite(+query.minPrice))||(query.maxPrice&&!Number.isFinite(+query.maxPrice)))throw new BadRequestException('Price filters must be valid numbers.');
    const [items,total]=await Promise.all([this.db.automotiveVehicle.findMany({where,include:{images:{where:{visible:true},orderBy:{sortOrder:'asc'}}},orderBy:{createdAt:'desc'},skip:(page-1)*limit,take:limit}),this.db.automotiveVehicle.count({where})]);return {items,total,page,limit};
  }
  async detail(slug:string){const item=await this.db.automotiveVehicle.findFirst({where:{slug,published:true,archivedAt:null},include:{images:{where:{visible:true},orderBy:{sortOrder:'asc'}}}});if(!item)throw new NotFoundException('Vehicle not found.');return item;}
  async saveVehicle(input:AutomotiveVehicleDto,id?:string){
    const slug=slugify(input.slug||`${input.modelYear}-${input.make}-${input.model}-${input.trim||''}`);if(!slug)throw new BadRequestException('Vehicle URL slug is required.');
    const stockCount=input.stockCount??0,status=input.status||(stockCount>0?'AVAILABLE':'UNAVAILABLE');if(stockCount===0&&status==='AVAILABLE')throw new BadRequestException('A vehicle with no stock cannot be marked available.');
    const data:any={slug,make:input.make.trim(),model:input.model.trim(),trim:input.trim?.trim()||null,modelYear:input.modelYear,category:input.category.trim(),price:input.price,currency:(input.currency||'USD').toUpperCase(),description:input.description.trim(),specifications:input.specifications||{},colors:input.colors||[],stockCount,status,published:input.published??false,seoTitle:input.seoTitle,seoDescription:input.seoDescription};
    try{if(id){const exists=await this.db.automotiveVehicle.findUnique({where:{id}});if(!exists)throw new NotFoundException('Vehicle not found.');return await this.db.$transaction(async tx=>{const vehicle=await tx.automotiveVehicle.update({where:{id},data});if(input.images){await tx.automotiveVehicleImage.deleteMany({where:{vehicleId:id}});if(input.images.length)await tx.automotiveVehicleImage.createMany({data:input.images.map((image,index)=>({...image,vehicleId:id,sortOrder:index}))});}return tx.automotiveVehicle.findUnique({where:{id:vehicle.id},include:{images:{orderBy:{sortOrder:'asc'}}}});});}
    return await this.db.automotiveVehicle.create({data:{...data,...(input.images?.length?{images:{create:input.images.map((image,sortOrder)=>({...image,sortOrder}))}}:{})},include:{images:true}});}catch(error:any){if(error?.code==='P2002')throw new ConflictException('That vehicle URL slug is already in use.');if(error?.code==='P2025')throw new NotFoundException('Vehicle not found.');throw error;}
  }
  async inquiry(input:AutomotiveInquiryDto){if(input.vehicleId)await this.validVehicle(input.vehicleId);return this.db.automotiveInquiry.create({data:{...input,email:input.email.toLowerCase().trim(),name:input.name.trim(),phone:input.phone?.trim(),message:input.message.trim()}});}
  async testDrive(input:AutomotiveTestDriveDto){if(input.vehicleId)await this.validVehicle(input.vehicleId);const preferredAt=new Date(input.preferredAt);if(preferredAt<new Date())throw new BadRequestException('Choose a future preferred time.');return this.db.automotiveTestDrive.create({data:{...input,email:input.email.toLowerCase().trim(),name:input.name.trim(),phone:input.phone.trim(),preferredAt,message:input.message?.trim()}});}
  async validVehicle(id:string){const vehicle=await this.db.automotiveVehicle.findFirst({where:{id,published:true,archivedAt:null}});if(!vehicle)throw new NotFoundException('Vehicle is not available.');return vehicle;}
}
