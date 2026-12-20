import {
  IsArray,
  IsBoolean,
  IsDateString,
  IsEnum,
  IsInt,
  IsObject,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export enum EventTypeDto {
  WEDDING = 'WEDDING',
  BIRTHDAY = 'BIRTHDAY',
  PARTIES = 'PARTIES',
  CORPORATE = 'CORPORATE',
  GALA = 'GALA',
  CONFERENCE = 'CONFERENCE',
  RELIGIOUS = 'RELIGIOUS',
  GRADUATION = 'GRADUATION',
  OTHER = 'OTHER',
}

export enum EventStatusDto {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED',
  ARCHIVED = 'ARCHIVED',
  CANCELLED = 'CANCELLED',
}

export class ScheduleItemDto {
  @IsString()
  @MaxLength(40)
  time!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(120)
  title!: string;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  description?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  location?: string;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  icon?: string;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  functionTag?: string;
}

export class FaqItemDto {
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  question!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(600)
  answer!: string;
}

export class RegistryLinkDto {
  @IsString()
  @MinLength(1)
  @MaxLength(80)
  label!: string;

  @IsString()
  @MaxLength(500)
  url!: string;
}

export class SectionConfigDto {
  @IsString()
  @MaxLength(40)
  id!: string;

  @IsString()
  @MaxLength(80)
  label!: string;

  @IsBoolean()
  enabled!: boolean;
}

export class CreateEventDto {
  @IsString()
  @MinLength(2)
  @MaxLength(140)
  title!: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  subtitle?: string;

  @IsOptional()
  @IsString()
  @MaxLength(4000)
  description?: string;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  storyTitle?: string;

  @IsOptional()
  @IsString()
  @MaxLength(4000)
  storyBody?: string;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  hostNames?: string;

  @IsOptional()
  @IsEnum(EventTypeDto)
  eventType?: EventTypeDto;

  @IsOptional()
  @IsEnum(EventStatusDto)
  status?: EventStatusDto;

  @IsDateString()
  startsAt!: string;

  @IsOptional()
  @IsDateString()
  endsAt?: string;

  @IsOptional()
  @IsString()
  @MaxLength(64)
  timezone?: string;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  venueName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  venueAddress?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  venueMapUrl?: string;

  @IsOptional()
  @IsBoolean()
  isVirtual?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  virtualMeetingUrl?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  coverImageUrl?: string;

  @IsOptional()
  @IsString()
  @MaxLength(64)
  themeId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  openingStyle?: string;

  @IsOptional()
  @IsString()
  @MaxLength(64)
  musicTrackId?: string;

  @IsOptional()
  @IsObject()
  designConfig?: Record<string, unknown>;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SectionConfigDto)
  sectionsConfig?: SectionConfigDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ScheduleItemDto)
  scheduleItems?: ScheduleItemDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FaqItemDto)
  faqItems?: FaqItemDto[];

  @IsOptional()
  @IsString()
  @MaxLength(160)
  dressCode?: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RegistryLinkDto)
  registryLinks?: RegistryLinkDto[];

  @IsOptional()
  @IsArray()
  galleryPhotos?: string[];

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  whatsappTemplate?: string;

  @IsOptional()
  @IsDateString()
  rsvpDeadline?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100000)
  maxCapacity?: number;

  @IsOptional()
  @IsBoolean()
  allowPlusOnes?: boolean;

  @IsOptional()
  @IsBoolean()
  requireApproval?: boolean;

  @IsOptional()
  @IsBoolean()
  collectDietary?: boolean;

  @IsOptional()
  @IsBoolean()
  seatingPublished?: boolean;

  @IsOptional()
  @IsBoolean()
  isPasswordProtected?: boolean;

  @IsOptional()
  @IsString()
  @MinLength(4)
  @MaxLength(20)
  accessPin?: string;
}

export class UpdateEventDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(140)
  title?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  subtitle?: string;

  @IsOptional()
  @IsString()
  @MaxLength(4000)
  description?: string;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  storyTitle?: string;

  @IsOptional()
  @IsString()
  @MaxLength(4000)
  storyBody?: string;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  hostNames?: string;

  @IsOptional()
  @IsEnum(EventTypeDto)
  eventType?: EventTypeDto;

  @IsOptional()
  @IsEnum(EventStatusDto)
  status?: EventStatusDto;

  @IsOptional()
  @IsDateString()
  startsAt?: string;

  @IsOptional()
  @IsDateString()
  endsAt?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(64)
  timezone?: string;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  venueName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  venueAddress?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  venueMapUrl?: string;

  @IsOptional()
  @IsBoolean()
  isVirtual?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  virtualMeetingUrl?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  coverImageUrl?: string;

  @IsOptional()
  @IsString()
  @MaxLength(64)
  themeId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  openingStyle?: string;

  @IsOptional()
  @IsString()
  @MaxLength(64)
  musicTrackId?: string | null;

  @IsOptional()
  @IsObject()
  designConfig?: Record<string, unknown>;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SectionConfigDto)
  sectionsConfig?: SectionConfigDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ScheduleItemDto)
  scheduleItems?: ScheduleItemDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FaqItemDto)
  faqItems?: FaqItemDto[];

  @IsOptional()
  @IsString()
  @MaxLength(160)
  dressCode?: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RegistryLinkDto)
  registryLinks?: RegistryLinkDto[];

  @IsOptional()
  @IsArray()
  galleryPhotos?: string[];

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  whatsappTemplate?: string;

  @IsOptional()
  @IsDateString()
  rsvpDeadline?: string | null;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100000)
  maxCapacity?: number | null;

  @IsOptional()
  @IsBoolean()
  allowPlusOnes?: boolean;

  @IsOptional()
  @IsBoolean()
  requireApproval?: boolean;

  @IsOptional()
  @IsBoolean()
  collectDietary?: boolean;

  @IsOptional()
  @IsBoolean()
  seatingPublished?: boolean;

  @IsOptional()
  @IsBoolean()
  isPasswordProtected?: boolean;

  @IsOptional()
  @IsString()
  @MinLength(4)
  @MaxLength(20)
  accessPin?: string;
}

export class EventQueryDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  search?: string;

  @IsOptional()
  @IsEnum(EventStatusDto)
  status?: EventStatusDto;
}
