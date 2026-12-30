"use client";

import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  createBooking,
  createOrUpdateCustomer,
  fetchAvailableRooms,
  Room,
  RoomCategory,
  cancelBooking,
  fetchRoomCategories,
  BookingSummary,
} from '../../lib/api';

function formatDate(date: Date) {
  return date.toISOString().split('T')[0];
}

export default function BookingPage() {
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    checkIn: formatDate(new Date(Date.now() + 86400000)),
    checkOut: formatDate(new Date(Date.now() + 86400000 * 4)),
    totalPrice: '250',
    specialRequests: '',
    roomId: '',
    categoryId: '',
  });

  const [availableRooms, setAvailableRooms] = useState<Room[]>([]);
  const [categories, setCategories] = useState<RoomCategory[]>([]);
  const [loadingRooms, setLoadingRooms] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [booking, setBooking] = useState<BookingSummary | null>(null);
  const [canceling, setCanceling] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedRoom = useMemo(
    () => availableRooms.find((room) => room.id === form.roomId),
    [availableRooms, form.roomId],
  );

  useEffect(() => {
    async function loadData() {
      try {
        setLoadingRooms(true);
        const [rooms, categoriesData] = await Promise.all([
          fetchAvailableRooms({
            checkIn: form.checkIn,
            checkOut: form.checkOut,
            categoryId: form.categoryId || undefined,
          }),
          fetchRoomCategories(),
        ]);
        setAvailableRooms(rooms);
        setCategories(categoriesData);
        if (rooms.length && !form.roomId) {
          setForm((s) => ({ ...s, roomId: rooms[0].id }));
        }
      } catch (err) {
        setError((err as Error)?.message ?? 'Unable to load room selections');
      } finally {
        setLoadingRooms(false);
      }
    }

    loadData();
  }, [form.checkIn, form.checkOut, form.categoryId]);

  function updateField<K extends keyof typeof form>(key: K, value: string) {
    setForm((s) => ({ ...s, [key]: value }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setMessage(null);
    setError(null);

    try {
      const customer = await createOrUpdateCustomer({
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        phone: form.phone || undefined,
      });

      const bookingPayload = await createBooking({
        customerId: customer.id,
        roomId: form.roomId,
        checkIn: form.checkIn,
        checkOut: form.checkOut,
        totalPrice: Number(form.totalPrice),
        specialRequests: form.specialRequests || undefined,
      });

      setBooking(bookingPayload);
      setMessage('Booking created successfully. You can cancel it below if needed.');
    } catch (err) {
      setError((err as Error)?.message ?? 'Failed to create booking');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCancel() {
    if (!booking) {
      return;
    }
    setCanceling(true);
    setError(null);
    try {
      const cancelled = await cancelBooking(booking.id);
      setBooking(cancelled);
      setMessage('Booking has been cancelled.');
    } catch (err) {
      setError((err as Error)?.message ?? 'Failed to cancel booking');
    } finally {
      setCanceling(false);
    }
  }

  return (
    <main className="container py-8">
      <div className="grid gap-6 lg:grid-cols-[1fr_0.9fr]">
        <section className="card p-6">
          <h1 className="text-3xl font-semibold text-slate-900">Create a booking</h1>
          <p className="mt-2 text-slate-600">Choose an available room, enter your details, and submit directly to the backend.</p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-sm font-medium text-slate-700">First name</span>
                <input
                  required
                  value={form.firstName}
                  onChange={(e) => updateField('firstName', e.target.value)}
                  className="mt-1 block w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 shadow-sm"
                />
              </label>
              <label className="block">
                <span className="text-sm font-medium text-slate-700">Last name</span>
                <input
                  required
                  value={form.lastName}
                  onChange={(e) => updateField('lastName', e.target.value)}
                  className="mt-1 block w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 shadow-sm"
                />
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-sm font-medium text-slate-700">Email</span>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  className="mt-1 block w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 shadow-sm"
                />
              </label>
              <label className="block">
                <span className="text-sm font-medium text-slate-700">Phone</span>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => updateField('phone', e.target.value)}
                  className="mt-1 block w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 shadow-sm"
                />
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-sm font-medium text-slate-700">Check-in</span>
                <input
                  type="date"
                  required
                  value={form.checkIn}
                  onChange={(e) => updateField('checkIn', e.target.value)}
                  className="mt-1 block w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 shadow-sm"
                />
              </label>
              <label className="block">
                <span className="text-sm font-medium text-slate-700">Check-out</span>
                <input
                  type="date"
                  required
                  value={form.checkOut}
                  onChange={(e) => updateField('checkOut', e.target.value)}
                  className="mt-1 block w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 shadow-sm"
                />
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-sm font-medium text-slate-700">Category</span>
                <select
                  value={form.categoryId}
                  onChange={(e) => updateField('categoryId', e.target.value)}
                  className="mt-1 block w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 shadow-sm"
                >
                  <option value="">All categories</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="text-sm font-medium text-slate-700">Room</span>
                <select
                  value={form.roomId}
                  onChange={(e) => updateField('roomId', e.target.value)}
                  className="mt-1 block w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 shadow-sm"
                >
                  {availableRooms.map((room) => (
                    <option key={room.id} value={room.id}>
                      {room.roomNumber ?? room.name} — {room.category?.name ?? 'Uncategorized'}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="block">
              <span className="text-sm font-medium text-slate-700">Total price</span>
              <input
                type="number"
                required
                value={form.totalPrice}
                onChange={(e) => updateField('totalPrice', e.target.value)}
                className="mt-1 block w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 shadow-sm"
              />
            </label>

            <label className="block">
              <span className="text-sm font-medium text-slate-700">Special requests</span>
              <textarea
                value={form.specialRequests}
                onChange={(e) => updateField('specialRequests', e.target.value)}
                className="mt-1 block w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 shadow-sm"
                rows={4}
              />
            </label>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="submit"
                disabled={submitting || loadingRooms}
                className="inline-flex items-center justify-center rounded-full bg-cyan-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-cyan-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? 'Submitting...' : 'Create booking'}
              </button>
              {message && <p className="text-sm text-emerald-600">{message}</p>}
              {error && <p className="text-sm text-red-600">{error}</p>}
            </div>
          </form>
        </section>

        <aside className="space-y-4">
          <div className="card p-6">
            <h2 className="text-xl font-semibold text-slate-900">Room selection</h2>
            <p className="mt-2 text-slate-600">Choose from available rooms that match your dates and category preferences.</p>
            {loadingRooms ? (
              <p className="mt-4 text-slate-600">Loading available rooms…</p>
            ) : (
              <div className="mt-4 space-y-3">
                {availableRooms.slice(0, 4).map((room) => (
                  <div key={room.id} className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                    <p className="font-semibold text-slate-900">{room.roomNumber ?? room.name}</p>
                    <p className="text-sm text-slate-600">{room.category?.name ?? 'Category unknown'}</p>
                    <p className="text-sm text-slate-600">Status: {room.status ?? 'Unknown'}</p>
                  </div>
                ))}
                {availableRooms.length === 0 && <p className="text-slate-600">No available rooms found for your selected dates.</p>}
              </div>
            )}
          </div>

          {booking && (
            <div className="card p-6">
              <h2 className="text-xl font-semibold text-slate-900">Booking status</h2>
              <p className="mt-3 text-slate-600">Booking ID: {booking.id}</p>
              <p className="mt-2 text-slate-600">Status: {booking.status}</p>
              <button
                onClick={handleCancel}
                disabled={canceling}
                className="mt-4 inline-flex w-full items-center justify-center rounded-full bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50"
              >
                {canceling ? 'Cancelling...' : 'Cancel booking'}
              </button>
            </div>
          )}
        </aside>
      </div>
    </main>
  );
}
