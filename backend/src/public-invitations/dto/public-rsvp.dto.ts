import {
  IsEmail,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export enum PublicRsvpChoiceDto {
  ATTENDING = 'ATTENDING',
  DECLINED = 'DECLINED',
  MAYBE = 'MAYBE',
}

export class VerifyInvitationPinDto {
  @IsString()
  @MinLength(1)
  @MaxLength(20)
  pin!: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  token?: string;
}

export class SubmitPublicRsvpDto {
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

  @IsEnum(PublicRsvpChoiceDto)
  rsvpStatus!: PublicRsvpChoiceDto;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(10)
  plusOnesCount?: number;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  dietaryNotes?: string;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  songRequest?: string;

  @IsOptional()
  @IsString()
  @MaxLength(600)
  personalMessage?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  inviteToken?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  pin?: string;

  /**
   * Optional anti-spam honeypot field; must remain empty for real submissions.
   */
  @IsOptional()
  @IsString()
  @MaxLength(100)
  website?: string;
}

