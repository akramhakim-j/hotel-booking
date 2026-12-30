import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { StaffService } from './staff.service';
import { createListResponse } from '../../common/utils/response-utils';

@ApiTags('staff')
@Controller('staff')
export class StaffController {
  constructor(private readonly staffService: StaffService) {}

  @Get('dashboard')
  @ApiOperation({
    summary: 'Get the staff dashboard summary',
    description:
      'Returns the hotel occupancy rate, total and occupied room counts, total bookings, and the number of arrivals and departures scheduled for today. Arrivals and departures include bookings that are confirmed or checked in.',
  })
  @ApiOkResponse({
    description:
      'Dashboard summary with occupancyRate (percentage), totalRooms, occupiedRooms, arrivals, departures, and totalBookings.',
  })
  getDashboard() {
    return this.staffService.getDashboard();
  }

  @Get('rooms/status')
  @ApiOperation({
    summary: 'List room statuses',
    description:
      'Returns all rooms with their current status, category, and hotel information. Results are ordered by room number in ascending order.',
  })
  @ApiOkResponse({
    description:
      'A list response containing the rooms in items and pagination metadata in meta. Each room includes its category and hotel.',
  })
  async getRoomStatuses() {
    const statuses = await this.staffService.getRoomStatuses();
    return createListResponse(statuses);
  }
}
