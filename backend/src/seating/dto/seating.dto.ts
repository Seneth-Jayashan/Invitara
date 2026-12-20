import {
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export enum TableShapeDto {
  ROUND = 'ROUND',
  SQUARE = 'SQUARE',
  LONG = 'LONG',
  HEAD = 'HEAD',
}

export class CreateTableDto {
  @IsString()
  @MinLength(1)
  @MaxLength(60)
  name!: string;

  @IsOptional()
  @IsEnum(TableShapeDto)
  shape?: TableShapeDto;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(40)
  capacity?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(2000)
  posX?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(2000)
  posY?: number;
}

export class UpdateTableDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(60)
  name?: string;

  @IsOptional()
  @IsEnum(TableShapeDto)
  shape?: TableShapeDto;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(40)
  capacity?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(2000)
  posX?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(2000)
  posY?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(360)
  rotation?: number;
}

export class AssignSeatDto {
  @IsString()
  guestId!: string;

  @IsOptional()
  @IsString()
  tableId?: string | null;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(40)
  seatNumber?: number | null;
}

