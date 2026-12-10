import { IsBoolean, IsEmail, IsIn, IsInt, IsOptional, IsString, Length, Matches, Max, Min } from 'class-validator';

export class CreateCategoryDto {
  @IsString() @Length(2, 80) name!: string;
  @IsOptional() @IsInt() @Min(0) @Max(1000) sortOrder?: number;
}
export class CreateDishDto {
  @IsString() @Length(2, 100) name!: string;
  @IsString() @Matches(/^[a-z0-9-]{2,100}$/) slug!: string;
  @IsString() @Length(5, 1000) description!: string;
  @IsInt() @Min(1) @Max(10000000) priceCents!: number;
  @IsString() categoryId!: string;
  @IsOptional() @IsBoolean() available?: boolean;
}
export class UpdateDishDto {
  @IsOptional() @IsString() @Length(2, 100) name?: string;
  @IsOptional() @IsString() @Length(5, 1000) description?: string;
  @IsOptional() @IsInt() @Min(1) @Max(10000000) priceCents?: number;
  @IsOptional() @IsBoolean() available?: boolean;
}
export class SetHoursDto {
  @IsInt() @Min(0) @Max(6) dayOfWeek!: number;
  @IsBoolean() closed!: boolean;
  @IsOptional() @Matches(/^([01]\d|2[0-3]):[0-5]\d$/) opensAt?: string;
  @IsOptional() @Matches(/^([01]\d|2[0-3]):[0-5]\d$/) closesAt?: string;
}
export class UpdateReservationDto {
  @IsIn(['PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED']) status!: 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED';
}
export class CreateInquiryDto {
  @IsString() @Length(2, 100) name!: string;
  @IsEmail() email!: string;
  @IsString() @Length(10, 3000) message!: string;
}
