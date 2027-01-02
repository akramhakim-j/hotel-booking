# Hotel Booking System

A full-stack hotel booking platform built with **NestJS**, **Next.js**, **Prisma**, and **PostgreSQL**. Designed as a case study demonstrating room availability search, multi-step booking flow, double-booking prevention, staff dashboard, and audit logging.

---

## Tech Stack

| Layer           | Technology                                      |
| --------------- | ----------------------------------------------- |
| Backend         | NestJS (TypeScript)                             |
| ORM             | Prisma                                          |
| Database        | PostgreSQL                                      |
| Frontend        | Next.js 14 (App Router) + Tailwind CSS          |
| Monorepo        | Turborepo                                       |
| Validation      | class-validator (backend), Zod (frontend forms) |
| Forms           | react-hook-form + zod resolver                  |
| Dev Environment | Docker Compose                                  |

---

## Project Structure

```
hotel-booking/
├── apps/
│   ├── backend/              # NestJS API
│   │   ├── src/
│   │   │   ├── rooms/
│   │   │   ├── bookings/
│   │   │   ├── customers/
│   │   │   ├── staff/
│   │   │   └── audit/
│   │   └── prisma/
│   │       ├── schema.prisma
│   │       └── seed.ts
│   └── web/                  # Next.js frontend
│       └── app/
│           ├── page.tsx
│           ├── rooms/
│           ├── booking/
│           └── staff/
├── packages/
│   └── shared/               # Shared TypeScript types
├── docker-compose.yml
├── turbo.json
└── README.md
```

---

## Frontend UI

The homepage's shared colors and font stacks are CSS variables in
`apps/web/app/globals.css`. The locally hosted Inter Latin fonts are loaded through `next/font` in
`apps/web/app/layout.tsx` for reuse across the app. Reuse the layout and typography classes in
`apps/web/components/ui.module.css`, and the `Button`, `ButtonLink`, and
`Badge` components in `apps/web/components/ui.tsx`. The hotel header, footer,
and room card are also available in `apps/web/components/`. Existing pages
retain their current styling until they are redesigned.

---

## Prerequisites

- [Node.js](https://nodejs.org/) v18+
- [Docker](https://www.docker.com/) + Docker Compose
- [pnpm](https://pnpm.io/) v8+

---

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/your-username/hotel-booking.git
cd hotel-booking
```

### 2. Install dependencies

```bash
pnpm install
```

### 3. Start the database

```bash
docker-compose up -d
```

### 4. Configure environment variables

```bash
cp apps/backend/.env.example apps/backend/.env
```

Update `apps/backend/.env`:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/hotel_booking"
PORT=3001
```

Update `apps/web/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

### 5. Run database migrations and seed

```bash
cd apps/backend
pnpm prisma migrate dev
pnpm prisma:seed
```

### 6. Start all apps

```bash
# From root
pnpm turbo dev
```

- Backend: `http://localhost:3001`
- Frontend: `http://localhost:3000`

---

## API Endpoints

| Method | Endpoint               | Description                                       |
| ------ | ---------------------- | ------------------------------------------------- |
| GET    | `/rooms/available`     | Search available rooms by date range and category |
| GET    | `/rooms/categories`    | List all room categories                          |
| GET    | `/rooms/:id`           | Get room detail                                   |
| GET    | `/rooms/:id/history`   | Get room audit log                                |
| POST   | `/customers`           | Create or find existing customer                  |
| POST   | `/bookings`            | Create a booking (with conflict check)            |
| PATCH  | `/bookings/:id/cancel` | Cancel a booking                                  |
| GET    | `/staff/dashboard`     | Occupancy stats and today's arrivals/departures   |
| GET    | `/staff/rooms/status`  | All rooms with current status                     |

### Room Availability Query

```
GET /rooms/available?checkIn=2026-07-01&checkOut=2026-07-05&categoryId=<optional>
```

---

## Features

### Double-Booking Prevention

All bookings are created inside a **Prisma transaction**. A conflict check is re-executed inside the transaction before inserting, preventing race conditions where two simultaneous requests pass the initial check.

### Audit Log

Every booking state change (created, confirmed, cancelled) writes an entry to the `AuditLog` table, capturing the entity, action, and timestamp. Accessible per room via `/rooms/:id/history`.

### Staff Dashboard

Server-side rendered (Next.js SSR) dashboard showing live occupancy rates, today's check-ins/check-outs, and a color-coded room status board.

---

## Data Model

```
Hotel → RoomCategory → Room → Booking ← Customer
                                  ↓
                              AuditLog
```

See [`apps/backend/prisma/schema.prisma`](apps/backend/prisma/schema.prisma) for the full schema.

---

## Scripts

| Command                                      | Description                        |
| -------------------------------------------- | ---------------------------------- |
| `pnpm turbo dev`                             | Start all apps in development mode |
| `pnpm turbo build`                           | Build all apps                     |
| `pnpm turbo test`                            | Run all tests                      |
| `cd apps/backend && pnpm prisma studio`      | Open Prisma database browser       |
| `cd apps/backend && pnpm prisma migrate dev` | Run migrations                     |
| `cd apps/backend && pnpm prisma:seed`     | Seed the database                  |
