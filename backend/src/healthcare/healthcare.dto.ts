import { IsEmail, IsISO8601, IsOptional, IsString, IsUrl, IsIn, MaxLength, MinLength } from 'class-validator';
export class PatientRegisterDto {
  @IsString() @MinLength(2) @MaxLength(100) name!: string;
  @IsEmail() @MaxLength(254) email!: string;
  @IsString() @MinLength(12) @MaxLength(128) password!: string;
  @IsOptional() @IsString() @MaxLength(30) phone?: string;
}
export class PatientLoginDto { @IsEmail() email!: string; @IsString() @MaxLength(128) password!: string; }
export class RequestAppointmentDto { @IsString() @MinLength(8) @MaxLength(32) slotId!: string; }
export class AppointmentStatusDto {
  @IsIn(['CONFIRMED','REJECTED','CANCELLED','COMPLETED']) status!: 'CONFIRMED'|'REJECTED'|'CANCELLED'|'COMPLETED';
  @IsOptional() @IsString() @MinLength(8) @MaxLength(32) slotId?: string;
}
export class DepartmentDto {
  @IsString() @MinLength(2) @MaxLength(100) name!: string;
  @IsString() @MinLength(2) @MaxLength(120) slug!: string;
  @IsString() @MinLength(10) @MaxLength(600) summary!: string;
  @IsOptional() published?: boolean;
}
export class HealthcareServiceDto {
  @IsString() departmentId!: string;
  @IsString() @MinLength(2) @MaxLength(120) name!: string;
  @IsString() @MinLength(2) @MaxLength(140) slug!: string;
  @IsString() @MinLength(10) @MaxLength(800) summary!: string;
  @IsOptional() published?: boolean;
}
export class DoctorDto {
  @IsOptional() @IsString() staffUserId?: string;
  @IsString() departmentId!: string;
  @IsString() @MinLength(2) @MaxLength(100) name!: string;
  @IsString() @MinLength(2) @MaxLength(120) slug!: string;
  @IsString() @MinLength(2) @MaxLength(120) credentials!: string;
  @IsString() @MinLength(20) @MaxLength(1200) biography!: string;
  @IsOptional() @IsUrl({ require_protocol: true }) portraitUrl?: string;
  @IsOptional() published?: boolean;
}
export class SlotDto {
  @IsString() doctorId!: string;
  @IsISO8601() startsAt!: string;
  @IsISO8601() endsAt!: string;
  @IsString() @MinLength(3) @MaxLength(80) timezone!: string;
}
export class InquiryDto {
  @IsString() @MinLength(2) @MaxLength(100) name!: string;
  @IsEmail() @MaxLength(254) email!: string;
  @IsString() @MinLength(10) @MaxLength(2000) message!: string;
}
export class ReceptionistDto {
  @IsString() @MinLength(8) @MaxLength(32) staffUserId!: string;
  @IsString() @MinLength(2) @MaxLength(100) displayName!: string;
}
