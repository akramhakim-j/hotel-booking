import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { PrismaService } from '../../prisma/prisma.service';
import { BookingCancelledEvent } from '../booking/events/booking-cancelled.event';
import { BookingCreatedEvent } from '../booking/events/booking-created.event';

@Injectable()
export class AuditService {
  constructor(private readonly prisma: PrismaService) {}

  @OnEvent('booking.created')
  async handleBookingCreated(event: BookingCreatedEvent) {
    await this.prisma.auditLog.create({
      data: {
        entityType: 'ROOM',
        entityId: event.roomId,
        action: 'BOOKING_CREATED',
        details: {
          bookingId: event.bookingId,
          customerId: event.customerId,
        },
        performedBy: event.performedBy,
      },
    });
  }

  @OnEvent('booking.cancelled')
  async handleBookingCancelled(event: BookingCancelledEvent) {
    await this.prisma.auditLog.create({
      data: {
        entityType: 'ROOM',
        entityId: event.roomId,
        action: 'BOOKING_CANCELLED',
        details: {
          bookingId: event.bookingId,
          customerId: event.customerId,
        },
        performedBy: event.performedBy,
      },
    });
  }
}
