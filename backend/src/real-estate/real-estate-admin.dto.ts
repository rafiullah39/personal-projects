import { IsBoolean, IsEmail, IsEnum, IsInt, IsNumberString, IsOptional, IsString, IsUrl, Max, MaxLength, Min, MinLength } from 'class-validator';
import { ListingType, PropertyStatus, PropertyType } from '@prisma/client';

export class PropertyUpsertDto {
  @IsString() @MinLength(4) @MaxLength(140) title!: string;
  @IsString() @MinLength(20) @MaxLength(10000) description!: string;
  @IsNumberString({ no_symbols: false }) price!: string;
  @IsEnum(PropertyType) propertyType!: PropertyType;
  @IsEnum(ListingType) listingType!: ListingType;
  @IsEnum(PropertyStatus) status!: PropertyStatus;
  @IsString() @MinLength(2) @MaxLength(160) location!: string;
  @IsString() @MinLength(2) @MaxLength(100) city!: string;
  @IsString() @MaxLength(2) countryCode!: string;
  @IsOptional() @IsInt() @Min(0) @Max(30) bedrooms?: number;
  @IsOptional() @IsInt() @Min(0) @Max(30) bathrooms?: number;
  @IsOptional() @IsNumberString() areaSqM?: string;
  @IsOptional() @IsString() agentId?: string;
  @IsOptional() @IsBoolean() featured?: boolean;
}

export class LeadStatusDto { @IsEnum(['NEW', 'CONTACTED', 'CLOSED']) status!: 'NEW' | 'CONTACTED' | 'CLOSED'; }
export class ViewingStatusDto { @IsEnum(['REQUESTED', 'CONFIRMED', 'CANCELLED', 'COMPLETED']) status!: 'REQUESTED' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED'; }
export class AgentProfileDto {
  @IsString() @MinLength(2) @MaxLength(100) fullName!: string;
  @IsEmail() email!: string;
  @IsOptional() @IsString() @MaxLength(40) phone?: string;
  @IsOptional() @IsString() @MaxLength(1500) bio?: string;
  @IsOptional() @IsUrl({ require_protocol: true }) @MaxLength(500) avatarUrl?: string;
}
