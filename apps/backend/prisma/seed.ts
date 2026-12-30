import { PrismaClient, BookingStatus, BookingSource, RoomStatus } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const hotel = await prisma.hotel.upsert({
    where: { slug: 'hotel-grand-oak' },
    update: {},
    create: {
      name: 'Grand Oak Hotel',
      address: '123 Forest Avenue, Lakeside',
      slug: 'hotel-grand-oak',
    },
  });

  const categories = await Promise.all([
    prisma.roomCategory.upsert({
      where: { slug: 'single-category' },
      update: {},
      create: {
        hotelId: hotel.id,
        name: 'SINGLE',
        basePrice: 120.0,
        maxOccupancy: 1,
        slug: 'single-category',
        amenities: ['Free Wi-Fi', 'Air Conditioning', 'Desk'],
      },
    }),
    prisma.roomCategory.upsert({
      where: { slug: 'double-category' },
      update: {},
      create: {
        hotelId: hotel.id,
        name: 'DOUBLE',
        basePrice: 190.0,
        maxOccupancy: 2,
        slug: 'double-category',
        amenities: ['Free Wi-Fi', 'Air Conditioning', 'Mini Bar'],
      },
    }),
    prisma.roomCategory.upsert({
      where: { slug: 'suite-category' },
      update: {},
      create: {
        hotelId: hotel.id,
        name: 'SUITE',
        basePrice: 330.0,
        maxOccupancy: 4,
        slug: 'suite-category',
        amenities: ['Suite Living Area', 'Complimentary Breakfast', 'Balcony'],
      },
    }),
  ]);

  await Promise.all(
    Array.from({ length: 10 }, (_, index) => index + 1).map((index) => {
      const category = categories[Math.floor(Math.random() * categories.length)];
      const floor = Math.floor((index - 1) / 4) + 1;
      const roomNumber = floor * 100 + ((index - 1) % 4) + 1;

      return prisma.room.upsert({
        where: { hotelId_roomNumber: { hotelId: hotel.id, roomNumber } },
        update: {},
        create: {
          hotelId: hotel.id,
          categoryId: category.id,
          roomNumber,
          floor,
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
    await prisma.booking.create({
      data: {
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
