import { PrismaClient, BookingStatus, BookingSource, RoomStatus } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const hotel = await prisma.hotel.upsert({
    where: { id: 'hotel-grand-oak' },
    update: {},
    create: {
      id: 'hotel-grand-oak',
      name: 'Grand Oak Hotel',
      address: '123 Forest Avenue, Lakeside',
    },
  });

  const categories = await Promise.all([
    prisma.roomCategory.upsert({
      where: { id: 'single-category' },
      update: {},
      create: {
        id: 'single-category',
        hotelId: hotel.id,
        name: 'SINGLE',
        basePrice: 120.0,
        maxOccupancy: 1,
        amenities: ['Free Wi-Fi', 'Air Conditioning', 'Desk'],
      },
    }),
    prisma.roomCategory.upsert({
      where: { id: 'double-category' },
      update: {},
      create: {
        id: 'double-category',
        hotelId: hotel.id,
        name: 'DOUBLE',
        basePrice: 190.0,
        maxOccupancy: 2,
        amenities: ['Free Wi-Fi', 'Air Conditioning', 'Mini Bar'],
      },
    }),
    prisma.roomCategory.upsert({
      where: { id: 'suite-category' },
      update: {},
      create: {
        id: 'suite-category',
        hotelId: hotel.id,
        name: 'SUITE',
        basePrice: 330.0,
        maxOccupancy: 4,
        amenities: ['Suite Living Area', 'Complimentary Breakfast', 'Balcony'],
      },
    }),
  ]);

  await Promise.all(
    Array.from({ length: 10 }, (_, index) => index + 1).map((index) => {
      const category = categories[Math.floor(Math.random() * categories.length)];
      return prisma.room.upsert({
        where: { id: `room-${index}` },
        update: {},
        create: {
          id: `room-${index}`,
          hotelId: hotel.id,
          categoryId: category.id,
          roomNumber: `10${index}`,
          floor: 1 + Math.floor((index - 1) / 4),
          status: RoomStatus.AVAILABLE,
        },
      });
    }),
  );

  const customer = await prisma.customer.upsert({
    where: { email: 'guest@example.com' },
    update: {},
    create: {
      firstName: 'Jordan',
      lastName: 'Miles',
      email: 'guest@example.com',
      phone: '+1234567890',
    },
  });

  const rooms = await prisma.room.findMany({ take: 2 });

  if (rooms.length === 2) {
    await prisma.booking.upsert({
      where: { id: 'booking-sample' },
      update: {},
      create: {
        id: 'booking-sample',
        customerId: customer.id,
        roomId: rooms[0].id,
        checkIn: new Date(Date.now() + 24 * 60 * 60 * 1000),
        checkOut: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
        status: BookingStatus.CONFIRMED,
        totalPrice: 240.0,
        source: BookingSource.WEBSITE,
        specialRequests: 'Late arrival',
      },
    });
  }

  console.log('Seed complete');
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
