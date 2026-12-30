import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { AuditModule } from './domains/audit/audit.module';
import { BookingModule } from './domains/booking/booking.module';
import { CustomerModule } from './domains/customer/customer.module';
import { RoomModule } from './domains/room/room.module';
import { StaffModule } from './domains/staff/staff.module';
import { PrismaModule } from './prisma/prisma.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    EventEmitterModule.forRoot(),
    PrismaModule,
    RoomModule,
    CustomerModule,
    BookingModule,
    StaffModule,
    AuditModule,
  ],
})
export class AppModule {}
