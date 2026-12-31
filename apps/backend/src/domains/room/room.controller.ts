import {
  Controller,
  Get,
  InternalServerErrorException,
  Param,
  Query,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiExtraModels,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  getSchemaPath,
} from '@nestjs/swagger';
import { RoomService } from './room.service';
import { SearchRoomsDto } from './dtos/search-rooms.dto';
import { RoomsAvailabilityDto } from './dtos/rooms-availability.dto';
import { createListResponse } from '../../common/utils/response-utils';

@ApiTags('rooms')
@Controller('rooms')
export class RoomController {
  constructor(private readonly roomService: RoomService) {}

  @Get('available')
  @ApiOperation({
    summary: 'Search for available rooms',
    description:
      'Optionally filter rooms by categoryId and a check-in/check-out date range. If dates are supplied, both are required and check-out must be later than check-in; results include only rooms with AVAILABLE status and no overlapping pending, confirmed, or checked-in bookings. If dates are omitted, rooms are returned without an availability check. Each room includes its category.',
  })
  @ApiExtraModels(RoomsAvailabilityDto)
  @ApiOkResponse({
    description:
      'A response containing matching rooms in data.data and list metadata in data.meta.',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean' },
        data: {
          type: 'object',
          properties: {
            data: {
              type: 'array',
              items: { $ref: getSchemaPath(RoomsAvailabilityDto) },
            },
            meta: {
              type: 'object',
              properties: {
                total: { type: 'number' },
                page: { type: 'number' },
                limit: { type: 'number' },
                totalPages: { type: 'number' },
              },
            },
          },
        },
        timestamp: { type: 'string', format: 'date-time' },
        requestId: { type: 'string' },
      },
    },
  })
  @ApiBadRequestResponse({
    description:
      'Query parameters are invalid: dates must be supplied together, use valid date values, and check-out must be later than check-in.',
  })
  async getAvailableRooms(@Query() query: SearchRoomsDto) {
    const rooms = await this.roomService.findAvailable(query.checkIn, query.checkOut, query.categoryId);
    const items: RoomsAvailabilityDto[] = rooms.map((room) => {
      const amenities = room.category.amenities;
      if (
        !Array.isArray(amenities) ||
        !amenities.every((amenity): amenity is string => typeof amenity === 'string')
      ) {
        throw new InternalServerErrorException(
          `Room category ${room.category.id} has invalid amenities data`,
        );
      }

      return {
        id: room.id,
        roomNumber: room.roomNumber,
        floor: room.floor,
        status: room.status,
        category: {
          id: room.category.id,
          name: room.category.name,
          basePrice: room.category.basePrice.toNumber(),
          maxOccupancy: room.category.maxOccupancy,
          amenities,
          slug: room.category.slug,
        },
        hotel: {
          id: room.hotel.id,
          name: room.hotel.name,
          address: room.hotel.address,
          slug: room.hotel.slug,
        },
      };
    });

    return createListResponse<RoomsAvailabilityDto>(items);
  }

  @Get('categories')
  @ApiOperation({
    summary: 'List room categories',
    description: 'Returns all room categories available in the hotel system.',
  })
  @ApiOkResponse({
    description:
      'A list response containing room categories in items and list metadata in meta.',
  })
  async getCategories() {
    const categories = await this.roomService.getCategories();
    return createListResponse(categories);
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get room details',
    description:
      'Returns a room by its identifier, including its category and hotel information.',
  })
  @ApiParam({ name: 'id', description: 'Unique identifier of the room.' })
  @ApiOkResponse({ description: 'The room details, including category and hotel.' })
  @ApiNotFoundResponse({ description: 'No room exists with the specified identifier.' })
  getRoom(@Param('id') id: string) {
    return this.roomService.getRoomById(id);
  }

  @Get(':id/history')
  @ApiOperation({
    summary: 'Get room audit history',
    description:
      'Returns audit log entries associated with the specified room, ordered from newest to oldest. The items array is empty if no history is recorded.',
  })
  @ApiParam({ name: 'id', description: 'Identifier of the room whose history is requested.' })
  @ApiOkResponse({
    description:
      'A list response containing room audit entries in items and list metadata in meta.',
  })
  async getRoomHistory(@Param('id') id: string) {
    const history = await this.roomService.getRoomHistory(id);
    return createListResponse(history);
  }
}
