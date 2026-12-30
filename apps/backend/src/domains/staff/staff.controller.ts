import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { StaffService } from './staff.service';
import { createListResponse } from '../../common/utils/response-utils';

@ApiTags('staff')
@Controller('staff')
export class StaffController {
  constructor(private readonly staffService: StaffService) {}

  @Get('dashboard')
  @ApiOkResponse({ description: 'Staff dashboard summary' })
  getDashboard() {
    return this.staffService.getDashboard();
  }

  @Get('rooms/status')
  @ApiOkResponse({ description: 'Current room statuses' })
  async getRoomStatuses() {
    const statuses = await this.staffService.getRoomStatuses();
    return createListResponse(statuses);
  }
}
