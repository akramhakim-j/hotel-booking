import { Body, Controller, Param, Patch, Post } from '@nestjs/common';
import {
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { BookingService } from './booking.service';
import { CreateBookingDto } from './dtos/create-booking.dto';

@ApiTags('bookings')
@Controller('bookings')
export class BookingController {
  constructor(private readonly bookingService: BookingService) {}

  @Post()
  @ApiOperation({
    summary: 'Create a booking',
    description:
      'Creates a booking for the specified customer and room over the supplied check-in/check-out dates. Check-out must be later than check-in, and the room must not have an overlapping pending, confirmed, or checked-in booking. The source defaults to WEBSITE when omitted.',
  })
  @ApiCreatedResponse({ description: 'The newly created booking record.' })
  @ApiConflictResponse({
    description: 'The date range is invalid or the room is already booked for part of that range.',
  })
  createBooking(@Body() dto: CreateBookingDto) {
    return this.bookingService.createBooking(dto);
  }

  @Patch(':id/cancel')
  @ApiOperation({
    summary: 'Cancel a booking',
    description:
      'Marks the specified booking as cancelled and returns the updated record. Cancelling a booking that is already cancelled is idempotent and returns the existing record.',
  })
  @ApiParam({ name: 'id', description: 'Unique identifier of the booking to cancel.' })
  @ApiOkResponse({ description: 'The cancelled booking record.' })
  @ApiNotFoundResponse({ description: 'No booking exists with the specified identifier.' })
  cancelBooking(@Param('id') id: string) {
    return this.bookingService.cancelBooking(id);
  }
}
