# Hotel Booking System — Project Planning

## Overview

Full-stack hotel booking platform for a medium-sized hotel chain. Designed for both customer-facing booking and internal staff management, with extensibility for multi-hotel rollout.

---

## Goals

- Customers can search for available rooms by date range and category
- Multi-step booking flow with form validation
- Prevent double-bookings (concurrent-safe)
- Staff dashboard: room status, bookings, occupancy stats
- Audit log per room and customer
- Data persistence using PostgreSQL with a well-structured relational schema

Out of scope (intentional): authentication/JWT, payments, email notifications, real-time WebSocket updates, loyalty program portal (data model is ready; portal deferred).

---

## Stack Decisions

### Backend: NestJS

- Modular architecture (module/controller/service) is easy to walk through and explain
- First-class TypeScript support
- `class-validator` + `ValidationPipe` for request validation — idiomatic and well-documented
- Extensible for guards, interceptors, and middleware when auth is added later

### ORM: Prisma

- Schema-first — `schema.prisma` is self-documenting and ideal for discussing data model decisions
- Type-safe query builder generated from the schema
- Migration tooling (`prisma migrate dev`) keeps the DB in sync without raw SQL
- `prisma.$transaction()` enables atomic operations critical for booking conflict prevention

### Database: PostgreSQL

- Chosen over SQLite specifically for transaction isolation support
- Row-level locking within transactions prevents race conditions on concurrent bookings
- Scales to the multi-hotel rollout use case

### Frontend: Next.js 14 (App Router) + Tailwind CSS

- App Router allows mixing Server Components (SSR for staff dashboard) and Client Components (interactive booking flow) in one app
- Tailwind enables fast, consistent UI without a component library dependency
- `react-hook-form` + `zod` resolver for the multi-step form — industry standard with excellent DX

### Monorepo: Turborepo

- Backend and frontend in one repo — single `git clone`, single `pnpm install`
- `packages/shared` for shared TypeScript types consumed by both apps without publishing to npm
- Smart build caching — unchanged apps are not rebuilt

---

## Data Model

### Entities

**Hotel**

- `id`, `name`, `address`, `createdAt`
- Extensibility anchor for multi-hotel rollout

**RoomCategory**

- `id`, `hotelId`, `name` (SINGLE / DOUBLE / SUITE / DELUXE), `basePrice`, `maxOccupancy`, `amenities` (JSON)

**Room**

- `id`, `hotelId`, `categoryId`, `roomNumber`, `floor`
- `status`: AVAILABLE | OCCUPIED | MAINTENANCE | CLEANING

**Customer**

- `id`, `firstName`, `lastName`, `email` (unique), `phone`, `loyaltyPoints`
- `loyaltyPoints` field is data-ready for a future loyalty program portal

**Booking**

- `id`, `customerId`, `roomId`, `checkIn` (date), `checkOut` (date)
- `status`: PENDING | CONFIRMED | CHECKED_IN | CHECKED_OUT | CANCELLED
- `totalPrice`, `source` (WEBSITE | PHONE | THIRD_PARTY), `specialRequests`
- `createdAt`, `updatedAt`

**AuditLog**

- `id`, `entityType`, `entityId`, `action`, `details` (JSON), `performedBy`, `createdAt`
- Written on every booking state change

### Relationships

```
Hotel          1──* RoomCategory
Hotel          1──* Room
RoomCategory   1──* Room
Room           1──* Booking
Customer       1──* Booking
Booking        1──* AuditLog
Room           1──* AuditLog
```

---

## API Design

### Rooms

| Method | Route                                             | Description                               |
| ------ | ------------------------------------------------- | ----------------------------------------- |
| GET    | `/rooms/available?checkIn=&checkOut=&categoryId=` | Available rooms — core availability query |
| GET    | `/rooms/categories`                               | List categories for search filters        |
| GET    | `/rooms/:id`                                      | Room detail                               |
| GET    | `/rooms/:id/history`                              | Audit log for a specific room             |

### Customers

| Method | Route        | Description                               |
| ------ | ------------ | ----------------------------------------- |
| POST   | `/customers` | Create or find customer by email (upsert) |

### Bookings

| Method | Route                  | Description                                             |
| ------ | ---------------------- | ------------------------------------------------------- |
| POST   | `/bookings`            | Create booking (with conflict check inside transaction) |
| PATCH  | `/bookings/:id/cancel` | Cancel a booking                                        |

### Staff

| Method | Route                 | Description                                                 |
| ------ | --------------------- | ----------------------------------------------------------- |
| GET    | `/staff/dashboard`    | Occupancy rate, today's arrivals/departures, total bookings |
| GET    | `/staff/rooms/status` | All rooms with current status                               |

---

## Frontend Pages

| Route               | Type         | Description                                          |
| ------------------- | ------------ | ---------------------------------------------------- |
| `/`                 | Client       | Home page with date range + category search form     |
| `/rooms`            | Server       | Search results grid (available rooms)                |
| `/rooms/[id]`       | Server       | Room detail with "Book" CTA                          |
| `/booking/new`      | Client       | Multi-step booking flow (4 steps)                    |
| `/booking/[id]`     | Server       | Booking confirmation page                            |
| `/staff`            | Server (SSR) | Staff dashboard — occupancy stats, today's movements |
| `/staff/rooms`      | Server       | Room status board (color-coded grid)                 |
| `/staff/rooms/[id]` | Server       | Room history — audit log viewer                      |

### Multi-Step Booking Flow

```
Step 1: Confirm dates + room summary
Step 2: Guest details (name, email, phone)
Step 3: Review + special requests
Step 4: Confirmation with booking reference
```

State held in component (no URL params needed for this scope). Each step validated with Zod + react-hook-form before proceeding.

---

## Critical Implementation: Double-Booking Prevention

The core challenge: two users booking the same room at the same time, both passing an availability check before either commits.

**Solution — re-check inside a Prisma transaction:**

```ts
// bookings.service.ts
async createBooking(dto: CreateBookingDto) {
  return this.prisma.$transaction(async (tx) => {
    // Re-check for conflicts INSIDE the transaction
    const conflict = await tx.booking.findFirst({
      where: {
        roomId: dto.roomId,
        status: { in: ['PENDING', 'CONFIRMED', 'CHECKED_IN'] },
        AND: [
          { checkIn: { lt: dto.checkOut } },
          { checkOut: { gt: dto.checkIn } },
        ],
      },
    })

    if (conflict) {
      throw new ConflictException('Room is not available for the selected dates')
    }

    return tx.booking.create({ data: dto })
  })
}
```

The date overlap condition `checkIn < other.checkOut AND checkOut > other.checkIn` is the standard interval overlap test.

---

## Availability Query Logic

```ts
// rooms.service.ts — overlapping bookings exclusion
const bookedRoomIds = await prisma.booking.findMany({
  where: {
    status: { in: ["CONFIRMED", "PENDING", "CHECKED_IN"] },
    AND: [{ checkIn: { lt: checkOut } }, { checkOut: { gt: checkIn } }],
  },
  select: { roomId: true },
});

const available = await prisma.room.findMany({
  where: {
    status: "AVAILABLE",
    categoryId: categoryId ?? undefined,
    id: { notIn: bookedRoomIds.map((b) => b.roomId) },
  },
  include: { category: true },
});
```

---

## Development Phases

### Phase 1 — Foundation

- [ ] Init Turborepo monorepo (`npx create-turbo@latest`)
- [ ] Scaffold NestJS app in `apps/backend`
- [ ] Write full `schema.prisma` (6 models)
- [ ] `docker-compose.yml` for PostgreSQL
- [ ] Scaffold Next.js app in `apps/web` with Tailwind
- [ ] Create `packages/shared` for shared TypeScript types
- [ ] Seed script: 1 hotel, 3 categories, 10 rooms, sample customers + pre-existing bookings

### Phase 2 — Core Business Logic

- [ ] `RoomsModule`: availability query endpoint
- [ ] `BookingsModule`: create booking with transaction + conflict check
- [ ] `BookingsModule`: cancel booking endpoint
- [ ] `AuditService`: log writes on booking state change
- [ ] `CustomersModule`: upsert by email
- [ ] `StaffModule`: dashboard stats + room status endpoints

### Phase 3 — Frontend Booking Flow

- [ ] API client utility (typed fetch wrapper using shared types)
- [ ] Home page with search form (react-hook-form + zod)
- [ ] `/rooms` search results page (Server Component)
- [ ] `/rooms/[id]` room detail page
- [ ] Multi-step booking form (`/booking/new`) — 4 steps
- [ ] Booking confirmation page (`/booking/[id]`)

### Phase 4 — Staff Dashboard

- [ ] `/staff` dashboard page (SSR) — occupancy rate, today's check-ins/outs
- [ ] Room status board — color-coded grid (green/red/gray)
- [ ] `/staff/rooms/[id]` — audit log viewer per room

### Phase 5 — Polish

- [ ] Global NestJS exception filter
- [ ] `.env.example` for both apps
- [ ] Finalize README with setup instructions
- [ ] End-to-end smoke test (manual): search → book → confirm → staff view

---

## Tradeoffs & Decisions

| Decision           | Chosen                                     | Alternative                   | Reason                                                     |
| ------------------ | ------------------------------------------ | ----------------------------- | ---------------------------------------------------------- |
| Database           | PostgreSQL                                 | SQLite                        | Transaction isolation needed for concurrent booking safety |
| Validation         | class-validator (backend) + Zod (frontend) | Zod everywhere via nestjs-zod | Simpler setup; class-validator is idiomatic NestJS         |
| Frontend framework | Next.js                                    | React SPA                     | SSR for staff dashboard; no separate hosting needed        |
| Auth               | None (deferred)                            | JWT + Passport                | Out of scope; natural next step to discuss in interview    |
| Real-time updates  | None (deferred)                            | WebSocket / SSE               | Out of scope; polling or SSE would be the next step        |
| Loyalty portal     | Data-ready only                            | Full portal                   | `loyaltyPoints` field exists; portal deferred for time     |

---

## What I'd Add With More Time

1. **Authentication** — JWT with Passport.js; role-based guards for staff vs customer routes
2. **Real-time room availability** — Server-Sent Events or WebSocket to push updates when a room is booked
3. **Email confirmation** — Nodemailer or a transactional email service (Resend/SendGrid) on booking creation
4. **Loyalty program portal** — Points accrual on checkout, redemption on booking, tier system
5. **Multi-hotel support** — Hotel selector on search page; scope all queries by `hotelId`
6. **Cancellation policy** — Time-based rules (e.g. free cancellation 48h before check-in)
7. **Tests** — Unit tests for `BookingsService` conflict logic; integration test for the availability endpoint
