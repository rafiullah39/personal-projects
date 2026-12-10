import { IsEmail, IsInt, IsOptional, IsString, IsUUID, Max, MaxLength, Min, MinLength, Matches, IsIn, IsBoolean } from 'class-validator';
import { Type } from 'class-transformer';

export class StoreProductsQueryDto {
  @IsOptional() @IsString() @MaxLength(100) q?: string;
  @IsOptional() @IsString() @MaxLength(100) category?: string;
  @IsOptional() @Matches(/^\d+(\.\d{1,2})?$/) minPrice?: string;
  @IsOptional() @Matches(/^\d+(\.\d{1,2})?$/) maxPrice?: string;
  @IsOptional() @IsIn(['newest', 'price-asc', 'price-desc']) sort?: 'newest' | 'price-asc' | 'price-desc';
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) page = 1;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(50) limit = 12;
}
export class StoreAddCartDto {
  @IsString() @MinLength(20) @MaxLength(128) productId!: string;
  @IsInt() @Min(1) @Max(20) quantity!: number;
}
export class StoreUpdateCartDto { @IsInt() @Min(0) @Max(20) quantity!: number; }
export class StoreCheckoutDto {
  @IsEmail() @MaxLength(254) email!: string;
  @IsString() @MinLength(1) @MaxLength(100) firstName!: string;
  @IsString() @MinLength(1) @MaxLength(100) lastName!: string;
  @IsOptional() @IsString() @MaxLength(40) phone?: string;
  @IsString() @MinLength(3) @MaxLength(160) shippingAddress1!: string;
  @IsOptional() @IsString() @MaxLength(160) shippingAddress2?: string;
  @IsString() @MinLength(2) @MaxLength(100) shippingCity!: string;
  @IsOptional() @IsString() @MaxLength(100) shippingRegion?: string;
  @IsString() @MinLength(2) @MaxLength(20) shippingPostalCode!: string;
  @IsString() @Matches(/^[A-Za-z]{2}$/) shippingCountryCode!: string;
}
export class StoreCategoryDto { @IsString() @MinLength(2) @MaxLength(80) name!: string; @IsString() @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/) slug!: string; @IsOptional() @IsInt() @Min(0) sortOrder?: number; }
export class StoreProductDto { @IsString() @MinLength(2) @MaxLength(140) name!: string; @IsString() @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/) slug!: string; @IsString() @MinLength(10) @MaxLength(5000) description!: string; @IsString() @MinLength(2) @MaxLength(80) sku!: string; @IsInt() @Min(0) priceCents!: number; @IsOptional() @IsInt() @Min(0) compareAtCents?: number; @IsInt() @Min(0) @Max(1000000) stockQuantity!: number; @IsString() @IsUUID() categoryId!: string; @IsOptional() @IsBoolean() active?: boolean; @IsOptional() @IsBoolean() featured?: boolean; }
export class StoreInventoryDto { @IsInt() @Min(0) @Max(1000000) stockQuantity!: number; }
export class StoreOrderStatusDto { @IsIn(['PROCESSING', 'SHIPPED', 'CANCELLED']) status!: 'PROCESSING' | 'SHIPPED' | 'CANCELLED'; }
