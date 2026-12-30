import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { RoomStatus } from '@prisma/client';

@Injectable()
export class RoomService {
  constructor(private readonly prisma: PrismaService) {}

  async findAvailable(checkIn?: string, checkOut?: string, categoryId?: string) {
    if ((checkIn && !checkOut) || (!checkIn && checkOut)) {
      throw new BadRequestException('Both checkIn and checkOut must be provided for availability search');
    }

    if (!checkIn || !checkOut) {
      return this.prisma.room.findMany({
        where: { categoryId: categoryId ?? undefined },
        include: { 
          category: true,
          hotel: true,
        },
        orderBy: { roomNumber: 'asc' }
      });
    }

    const start = new Date(checkIn);
    const end = new Date(checkOut);
    const now = new Date();

    if (end <= start) {
      throw new BadRequestException('checkOut must be after checkIn');
    }

    if (start < now) {
      throw new BadRequestException('checkIn must be in the future');
    }

    const bookedRooms = await this.prisma.booking.findMany({
      where: {
        status: { in: ['PENDING', 'CONFIRMED', 'CHECKED_IN'] },
        AND: [{ checkIn: { lt: end } }, { checkOut: { gt: start } }],
      },
      select: { roomId: true },
    });

    const notAvailableIds = bookedRooms.map((booking) => booking.roomId);

    return this.prisma.room.findMany({
      where: {
        status: RoomStatus.AVAILABLE,
        categoryId: categoryId ?? undefined,
        id: notAvailableIds.length ? { notIn: notAvailableIds } : undefined,
      },
      include: { 
        category: true,
        hotel: true,
      },
      orderBy: { roomNumber: 'asc' }
    });
  }

  getCategories() {
    return this.prisma.roomCategory.findMany();
  }

  async getRoomById(id: string) {
    const room = await this.prisma.room.findUnique({
      where: { id },
      include: { category: true, hotel: true },
    });
    if (!room) {
      throw new NotFoundException('Room not found');
    }
    return room;
  }

  getRoomHistory(id: string) {
    return this.prisma.auditLog.findMany({
      where: { entityType: 'ROOM', entityId: id },
      orderBy: { createdAt: 'desc' },
    });
  }
}
