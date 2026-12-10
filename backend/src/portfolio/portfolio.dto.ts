import { IsEmail, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
export class PortfolioInquiryDto {
  @IsString() @MinLength(2) @MaxLength(100) name!:string;
  @IsEmail() @MaxLength(254) email!:string;
  @IsOptional() @IsString() @MaxLength(120) organization?:string;
  @IsString() @MinLength(4) @MaxLength(160) subject!:string;
  @IsString() @MinLength(20) @MaxLength(4000) message!:string;
}
