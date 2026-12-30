import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsOptional, IsString } from 'class-validator';

export class SearchRoomsDto {
  @ApiPropertyOptional({ description: 'Check-in date', type: String, example: '2026-07-01' })
  @IsDateString()
  @IsOptional()
  checkIn?: string;

  @ApiPropertyOptional({ description: 'Check-out date', type: String, example: '2026-07-05' })
  @IsDateString()
  @IsOptional()
  checkOut?: string;

  @ApiPropertyOptional({ description: 'Room category identifier' })
  @IsString()
  @IsOptional()
  categoryId?: string;
}
