import { IsArray, IsBoolean, IsEmail, IsIn, IsInt, IsISO8601, IsNumber, IsOptional, IsString, Max, MaxLength, Min, MinLength } from 'class-validator';

export class AutomotiveVehicleDto {
  @IsString() @MinLength(2) @MaxLength(80) make!: string;
  @IsString() @MinLength(1) @MaxLength(100) model!: string;
  @IsOptional() @IsString() @MaxLength(100) trim?: string;
  @IsInt() @Min(1950) @Max(new Date().getUTCFullYear() + 2) modelYear!: number;
  @IsString() @MinLength(2) @MaxLength(50) category!: string;
  @IsNumber() @Min(0) price!: number;
  @IsOptional() @IsString() @MaxLength(3) currency?: string;
  @IsString() @MinLength(20) @MaxLength(10000) description!: string;
  @IsOptional() specifications?: Record<string, string>;
  @IsOptional() @IsArray() colors?: string[];
  @IsOptional() @IsInt() @Min(0) stockCount?: number;
  @IsOptional() @IsIn(['AVAILABLE','RESERVED','UNAVAILABLE']) status?: string;
  @IsOptional() @IsBoolean() published?: boolean;
  @IsOptional() @IsString() slug?: string;
  @IsOptional() @IsArray() images?: { url: string; alt: string }[];
  @IsOptional() @IsString() seoTitle?: string;
  @IsOptional() @IsString() seoDescription?: string;
}
export class AutomotiveInquiryDto {
  @IsOptional() @IsString() vehicleId?: string;
  @IsString() @MinLength(2) @MaxLength(100) name!: string;
  @IsEmail() email!: string;
  @IsOptional() @IsString() @MaxLength(40) phone?: string;
  @IsString() @MinLength(10) @MaxLength(3000) message!: string;
}
export class AutomotiveTestDriveDto {
  @IsOptional() @IsString() vehicleId?: string;
  @IsString() @MinLength(2) @MaxLength(100) name!: string;
  @IsEmail() email!: string;
  @IsString() @MinLength(7) @MaxLength(40) phone!: string;
  @IsISO8601() preferredAt!: string;
  @IsOptional() @IsString() @MaxLength(1000) message?: string;
}
export class AutomotiveStatusDto { @IsString() status!: string; }
