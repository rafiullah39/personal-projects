import { IsArray, IsBoolean, IsEmail, IsIn, IsInt, IsISO8601, IsNumber, IsOptional, IsString, IsUrl, Max, MaxLength, Min, MinLength } from 'class-validator';

export class ArchitectureProjectDto {
  @IsString() @MinLength(3) @MaxLength(160) title!: string;
  @IsOptional() @IsString() slug?: string;
  @IsString() @MinLength(2) @MaxLength(60) category!: string;
  @IsOptional() @IsString() @MaxLength(120) clientName?: string;
  @IsOptional() @IsString() @MaxLength(160) location?: string;
  @IsOptional() @IsInt() @Min(1900) @Max(new Date().getUTCFullYear()+2) completionYear?: number;
  @IsOptional() @IsNumber() @Min(0) areaSqM?: number;
  @IsString() @MinLength(20) @MaxLength(500) summary!: string;
  @IsString() @MinLength(40) @MaxLength(12000) description!: string;
  @IsOptional() @IsArray() materials?: string[];
  @IsOptional() specifications?: Record<string,string>;
  @IsOptional() @IsBoolean() featured?: boolean;
  @IsOptional() @IsBoolean() published?: boolean;
  @IsOptional() @IsArray() images?: {url:string;alt:string}[];
  @IsOptional() @IsString() seoTitle?: string;
  @IsOptional() @IsString() seoDescription?: string;
}
export class ArchitectureServiceDto { @IsOptional() @IsString() slug?:string;@IsString() @MinLength(3) @MaxLength(120) title!:string;@IsString() @MinLength(10) @MaxLength(400) summary!:string;@IsString() @MinLength(20) @MaxLength(8000) body!:string;@IsOptional() @IsInt() @Min(0) sortOrder?:number;@IsOptional() @IsBoolean() published?:boolean; }
export class ArchitectureTeamDto { @IsString() @MinLength(2) @MaxLength(100) name!:string;@IsString() @MinLength(2) @MaxLength(100) role!:string;@IsString() @MinLength(20) @MaxLength(2000) biography!:string;@IsOptional() @IsUrl({require_protocol:true}) portraitUrl?:string;@IsOptional() @IsInt() @Min(0) sortOrder?:number;@IsOptional() @IsBoolean() published?:boolean; }
export class ArchitectureInquiryDto { @IsOptional() @IsString() projectId?:string;@IsOptional() @IsString() consultationSlotId?:string;@IsString() @MinLength(2) @MaxLength(100) name!:string;@IsEmail() email!:string;@IsOptional() @IsString() @MaxLength(40) phone?:string;@IsString() @MinLength(2) @MaxLength(80) projectType!:string;@IsOptional() @IsIn(['QUOTE','CONSULTATION','GENERAL']) inquiryType?:string;@IsString() @MinLength(15) @MaxLength(4000) message!:string;@IsOptional() @IsString() @MaxLength(100) budgetRange?:string;@IsOptional() @IsString() @MaxLength(100) timeframe?:string;@IsOptional() @IsISO8601() preferredAt?:string; }
export class ArchitectureSlotDto { @IsISO8601() startsAt!:string;@IsISO8601() endsAt!:string;@IsString() @MinLength(1) @MaxLength(64) timezone!:string; }
export class ArchitectureStatusDto { @IsIn(['NEW','IN_REVIEW','CONTACTED','QUALIFIED','CLOSED','CANCELLED']) status!:'NEW'|'IN_REVIEW'|'CONTACTED'|'QUALIFIED'|'CLOSED'|'CANCELLED';@IsOptional() @IsString() assignedStaffId?:string|null; }
