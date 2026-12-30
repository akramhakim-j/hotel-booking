import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDateString, IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';
import { BookingSource } from '@prisma/client';

const BookingSourceEnum = BookingSource ?? {
  WEBSITE: 'WEBSITE',
  PHONE: 'PHONE',
  THIRD_PARTY: 'THIRD_PARTY',
} as const;

export class CreateBookingDto {
  @ApiProperty({ description: 'Customer identifier' })
  @IsString()
  @IsNotEmpty()
  customerId!: string;

  @ApiProperty({ description: 'Room identifier' })
  @IsString()
  @IsNotEmpty()
  roomId!: string;

  @ApiProperty({ description: 'Check-in date in ISO format' })
  @IsDateString()
  checkIn!: string;

  @ApiProperty({ description: 'Check-out date in ISO format' })
  @IsDateString()
  checkOut!: string;

  @ApiProperty({ description: 'Total price for the booking' })
  @Type(() => Number)
  @IsNumber()
  totalPrice!: number;

  @ApiProperty({ description: 'Booking source channel', enum: BookingSourceEnum, required: false })
  @IsEnum(BookingSourceEnum)
  @IsOptional()
  source?: BookingSource = BookingSource?.WEBSITE ?? 'WEBSITE';

  @ApiProperty({ description: 'Special requests for the booking', required: false })
  @IsString()
  @IsOptional()
  specialRequests?: string;
}
