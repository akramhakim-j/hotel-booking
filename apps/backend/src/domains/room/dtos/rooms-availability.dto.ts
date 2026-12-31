import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsEnum,
  IsInt,
  IsNumber,
  IsString,
  ValidateNested,
} from 'class-validator';
import { RoomStatus } from '@prisma/client';

export class RoomCategoryAvailabilityDto {
  @ApiProperty({ description: 'Room category identifier' })
  @IsString()
  id!: string;

  @ApiProperty({ description: 'Room category name' })
  @IsString()
  name!: string;

  @ApiProperty({ description: 'Base nightly price', example: 150 })
  @IsNumber()
  basePrice!: number;

  @ApiProperty({ description: 'Maximum room occupancy', example: 2 })
  @IsInt()
  maxOccupancy!: number;

  @ApiProperty({ description: 'Room amenities', type: [String], example: ['Wi-Fi', 'TV'] })
  @IsArray()
  @IsString({ each: true })
  amenities!: string[];

  @ApiProperty({ description: 'Room category slug' })
  @IsString()
  slug!: string;
}

export class HotelAvailabilityDto {
  @ApiProperty({ description: 'Hotel identifier' })
  @IsString()
  id!: string;

  @ApiProperty({ description: 'Hotel name' })
  @IsString()
  name!: string;

  @ApiProperty({ description: 'Hotel address' })
  @IsString()
  address!: string;

  @ApiProperty({ description: 'Hotel slug' })
  @IsString()
  slug!: string;
}

export class RoomsAvailabilityDto {
  @ApiProperty({ description: 'Room identifier' })
  @IsString()
  id!: string;

  @ApiProperty({ description: 'Room number', example: 101 })
  @IsInt()
  roomNumber!: number;

  @ApiProperty({ description: 'Room floor', example: 1 })
  @IsInt()
  floor!: number;

  @ApiProperty({ description: 'Current room status', enum: RoomStatus })
  @IsEnum(RoomStatus)
  status!: RoomStatus;

  @ApiProperty({ type: RoomCategoryAvailabilityDto })
  @ValidateNested()
  @Type(() => RoomCategoryAvailabilityDto)
  category!: RoomCategoryAvailabilityDto;

  @ApiProperty({ type: HotelAvailabilityDto })
  @ValidateNested()
  @Type(() => HotelAvailabilityDto)
  hotel!: HotelAvailabilityDto;
}