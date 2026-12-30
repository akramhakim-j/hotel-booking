import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { RoomService } from './room.service';
import { SearchRoomsDto } from './dtos/search-rooms.dto';
import { createListResponse } from '../../common/utils/response-utils';

@ApiTags('rooms')
@Controller('rooms')
export class RoomController {
  constructor(private readonly roomService: RoomService) {}

  @Get('available')
  @ApiOkResponse({ description: 'List available rooms' })
  async getAvailableRooms(@Query() query: SearchRoomsDto) {
    const rooms = await this.roomService.findAvailable(query.checkIn, query.checkOut, query.categoryId);
    return createListResponse(rooms);
  }

  @Get('categories')
  @ApiOkResponse({ description: 'List room categories' })
  async getCategories() {
    const categories = await this.roomService.getCategories();
    return createListResponse(categories);
  }

  @Get(':id')
  @ApiOkResponse({ description: 'Get room details' })
  getRoom(@Param('id') id: string) {
    return this.roomService.getRoomById(id);
  }

  @Get(':id/history')
  @ApiOkResponse({ description: 'Get room audit history' })
  async getRoomHistory(@Param('id') id: string) {
    const history = await this.roomService.getRoomHistory(id);
    return createListResponse(history);
  }
}
