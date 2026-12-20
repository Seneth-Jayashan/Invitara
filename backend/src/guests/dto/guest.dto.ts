import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsEmail,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export enum RsvpStatusDto {
  PENDING = 'PENDING',
  ATTENDING = 'ATTENDING',
  DECLINED = 'DECLINED',
  MAYBE = 'MAYBE',
  WAITLISTED = 'WAITLISTED',
}

export enum SalutationTypeDto {
  SOLO = 'SOLO',
  COUPLE = 'COUPLE',
  FAMILY = 'FAMILY',
}

export enum ApprovalStatusDto {
  APPROVED = 'APPROVED',
  PENDING_APPROVAL = 'PENDING_APPROVAL',
  REJECTED = 'REJECTED',
}

export class CreateGuestDto {
  @IsString()
  @MinLength(1)
  @MaxLength(120)
  fullName!: string;

  @IsOptional()
  @IsEmail()
  @MaxLength(160)
  email?: string;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  phone?: string;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  groupName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  side?: string;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  functionTag?: string;

  @IsOptional()
  @IsEnum(SalutationTypeDto)
  salutationType?: SalutationTypeDto;

  @IsOptional()
  @IsEnum(RsvpStatusDto)
  rsvpStatus?: RsvpStatusDto;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(20)
  plusOnesAllowed?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(20)
  plusOnesCount?: number;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  dietaryNotes?: string;
}

export class UpdateGuestDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(120)
  fullName?: string;

  @IsOptional()
  @IsEmail()
  @MaxLength(160)
  email?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  phone?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  groupName?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  side?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  functionTag?: string | null;

  @IsOptional()
  @IsEnum(SalutationTypeDto)
  salutationType?: SalutationTypeDto;

  @IsOptional()
  @IsEnum(RsvpStatusDto)
  rsvpStatus?: RsvpStatusDto;

  @IsOptional()
  @IsEnum(ApprovalStatusDto)
  approvalStatus?: ApprovalStatusDto;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(20)
  plusOnesAllowed?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(20)
  plusOnesCount?: number;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  dietaryNotes?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  tableId?: string | null;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100)
  seatNumber?: number | null;
}

export class ImportGuestsDto {
  @IsArray()
  @ArrayMaxSize(500)
  @ValidateNested({ each: true })
  @Type(() => CreateGuestDto)
  guests!: CreateGuestDto[];
}

export class CheckInToggleDto {
  @IsOptional()
  @IsBoolean()
  checkedIn?: boolean;
}

export class VerifyCheckInDto {
  @IsString()
  @MinLength(4)
  @MaxLength(256)
  token!: string;
}
