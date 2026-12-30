import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { PrismaService } from '../../prisma/prisma.service';
import { BookingCreatedEvent } from './events/booking-created.event';
import { BookingCancelledEvent } from './events/booking-cancelled.event';
import { CreateBookingDto } from './dtos/create-booking.dto';
import { BookingStatus } from '@prisma/client';

@Injectable()
export class BookingService {
  constructor(private prisma: PrismaService, private eventEmitter: EventEmitter2) {}

  async createBooking(dto: CreateBookingDto) {
    const checkIn = new Date(dto.checkIn);
    const checkOut = new Date(dto.checkOut);

    if (checkOut <= checkIn) {
      throw new ConflictException('checkOut must be later than checkIn');
    }

    return this.prisma.$transaction(async (tx) => {
      const conflict = await tx.booking.findFirst({
        where: {
          roomId: dto.roomId,
          status: { in: [BookingStatus.PENDING, BookingStatus.CONFIRMED, BookingStatus.CHECKED_IN] },
          AND: [{ checkIn: { lt: checkOut } }, { checkOut: { gt: checkIn } }],
        },
      });

      if (conflict) {
        throw new ConflictException('Room is not available for the selected dates');
      }

      const booking = await tx.booking.create({
        data: {
          customerId: dto.customerId,
          roomId: dto.roomId,
          checkIn,
          checkOut,
          totalPrice: dto.totalPrice,
          source: dto.source ?? 'WEBSITE',
          specialRequests: dto.specialRequests,
        },
      });

      await tx.auditLog.create({
        data: {
          entityType: 'BOOKING',
          entityId: booking.id,
          action: 'CREATED',
          details: {
            roomId: booking.roomId,
            customerId: booking.customerId,
            checkIn: booking.checkIn.toISOString(),
            checkOut: booking.checkOut.toISOString(),
          },
          performedBy: booking.customerId,
        },
      });

      this.eventEmitter.emit('booking.created', new BookingCreatedEvent(booking.id, booking.roomId, booking.customerId, booking.customerId));
      return booking;
    });
  }

  async cancelBooking(bookingId: string) {
    const booking = await this.prisma.booking.findUnique({ where: { id: bookingId } });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    if (booking.status === BookingStatus.CANCELLED) {
      return booking;
    }

    const updated = await this.prisma.booking.update({
      where: { id: bookingId },
      data: { status: BookingStatus.CANCELLED },
    });

    await this.prisma.auditLog.create({
      data: {
        entityType: 'BOOKING',
        entityId: updated.id,
        action: 'CANCELLED',
        details: { reason: 'Cancelled by staff or system' },
        performedBy: 'SYSTEM',
      },
    });

    this.eventEmitter.emit('booking.cancelled', new BookingCancelledEvent(updated.id, updated.roomId, updated.customerId, 'SYSTEM'));

    return updated;
  }
}
