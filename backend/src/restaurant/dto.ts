import { IsEmail, IsInt, IsISO8601, IsOptional, IsString, Length, Max, Min } from 'class-validator';

export class CreateReservationDto {
  @IsString() @Length(2, 100) guestName!: string;
  @IsEmail() guestEmail!: string;
  @IsOptional() @IsString() @Length(6, 30) guestPhone?: string;
  @IsInt() @Min(1) @Max(12) partySize!: number;
  @IsISO8601({ strict: true }) startsAt!: string;
  @IsOptional() @IsString() @Length(0, 500) notes?: string;
}

export class ManageReservationDto {
  @IsString() @Length(64, 64) token!: string;
}
