import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="container pt-8">
      <section
        className="card relative overflow-hidden bg-cyan-700 text-white"
        style={{
          backgroundImage:
            "linear-gradient(rgba(3, 105, 161, 0.72), rgba(56, 189, 248, 0.62)), url('/images/hotel-lobby.png')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div className="relative space-y-6 p-8 md:p-12">
          <div className="max-w-2xl space-y-4">
            <span className="inline-flex rounded-full bg-white/15 px-3 py-1 text-sm font-semibold text-white shadow-sm backdrop-blur">
                Fast booking flow
            </span>
            <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">Book rooms fast with a modern hotel frontend.</h1>
            <p className="text-slate-100/90 max-w-xl text-lg">
              Browse available rooms, reserve a stay, and review staff status from a clean dashboard built with Next.js and Tailwind.
            </p>
          </div>

          <div className="grid gap-3 sm:max-w-md sm:grid-cols-3">
            <Link href="/rooms" className="rounded-full bg-white px-5 py-3 text-center font-semibold text-cyan-700 shadow-lg shadow-cyan-500/20 transition hover:bg-cyan-50">
              Rooms
            </Link>
            <Link href="/booking" className="rounded-full bg-white px-5 py-3 text-center font-semibold text-cyan-700 shadow-lg shadow-cyan-500/20 transition hover:bg-cyan-50">
              Booking
            </Link>
            <Link href="/staff" className="rounded-full bg-white px-5 py-3 text-center font-semibold text-cyan-700 shadow-lg shadow-cyan-500/20 transition hover:bg-cyan-50">
              Staff
            </Link>
          </div>
        </div>
      </section>

      <section className="mt-8 grid gap-4 md:grid-cols-3">
        <div className="card p-6">
          <h2 className="mb-3 text-xl font-semibold text-slate-900">Browse availability</h2>
          <p className="text-slate-600">
            Search available rooms by date and category, then click through to details for room history and booking options.
          </p>
        </div>
        <div className="card p-6">
          <h2 className="mb-3 text-xl font-semibold text-slate-900">Create bookings</h2>
          <p className="text-slate-600">
            Create a reservation quickly and cancel it afterward with a single action. Every call is backed by the API.
          </p>
        </div>
        <div className="card p-6">
          <h2 className="mb-3 text-xl font-semibold text-slate-900">Staff insights</h2>
          <p className="text-slate-600">
            View occupancy, arrivals, departures, and current room status directly from the staff endpoints.
          </p>
        </div>
      </section>
    </main>
  );
}
