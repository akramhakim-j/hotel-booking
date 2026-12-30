import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { BookingStatus, RoomStatus } from '@prisma/client';

@Injectable()
export class StaffService {
  constructor(private readonly prisma: PrismaService) {}

  async getDashboard() {
    const rooms = await this.prisma.room.count();
    const occupiedRooms = await this.prisma.room.count({ where: { status: RoomStatus.OCCUPIED } });

    const today = new Date();
    const startOfDay = new Date(today);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(today);
    endOfDay.setHours(23, 59, 59, 999);

    const arrivals = await this.prisma.booking.count({
      where: {
        checkIn: { gte: startOfDay, lte: endOfDay },
        status: { in: [BookingStatus.CONFIRMED, BookingStatus.CHECKED_IN] },
      },
    });

    const departures = await this.prisma.booking.count({
      where: {
        checkOut: { gte: startOfDay, lte: endOfDay },
        status: { in: [BookingStatus.CONFIRMED, BookingStatus.CHECKED_IN] },
      },
    });

    const totalBookings = await this.prisma.booking.count();

    return {
      occupancyRate: rooms === 0 ? 0 : Number(((occupiedRooms / rooms) * 100).toFixed(2)),
      totalRooms: rooms,
      occupiedRooms,
      arrivals,
      departures,
      totalBookings,
    };
  }

  getRoomStatuses() {
    return this.prisma.room.findMany({
      include: { category: true, hotel: true },
      orderBy: { roomNumber: 'asc' },
    });
  }
}
