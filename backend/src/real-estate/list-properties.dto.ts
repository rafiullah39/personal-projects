import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, IsString, Matches, Max, MaxLength, Min } from 'class-validator';
import { ListingType, PropertyType } from '@prisma/client';

export class ListPropertiesDto {
  @IsOptional() @IsString() @MaxLength(100) location?: string;
  @IsOptional() @IsEnum(PropertyType) propertyType?: PropertyType;
  @IsOptional() @IsEnum(ListingType) listingType?: ListingType;
  @IsOptional() @Matches(/^\d+(\.\d{1,2})?$/) minPrice?: string;
  @IsOptional() @Matches(/^\d+(\.\d{1,2})?$/) maxPrice?: string;
  @IsOptional() @Type(() => Number) @IsInt() @Min(0) @Max(30) bedrooms?: number;
  @IsOptional() @Type(() => Number) @IsInt() @Min(0) @Max(30) bathrooms?: number;
  @IsOptional() @IsEnum(['newest', 'price-asc', 'price-desc']) sort?: 'newest' | 'price-asc' | 'price-desc';
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) page?: number;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(50) limit?: number;
}
