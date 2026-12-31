'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { fetchAvailableRooms, fetchRoomCategories, Room, RoomCategory } from '../../lib/api';

function defaultDate(daysAhead: number) {
  const date = new Date();
  date.setDate(date.getDate() + daysAhead);
  return date.toISOString().split('T')[0];
}

export default function RoomsPage() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [categories, setCategories] = useState<RoomCategory[]>([]);
  const [checkIn, setCheckIn] = useState(defaultDate(1));
  const [checkOut, setCheckOut] = useState(defaultDate(4));
  const [categoryId, setCategoryId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const [roomsData, categoriesData] = await Promise.all([
          fetchAvailableRooms({ checkIn, checkOut, categoryId: categoryId || undefined }),
          fetchRoomCategories(),
        ]);
        setRooms(roomsData);
        setCategories(categoriesData);
      } catch (err) {
        setError((err as Error)?.message ?? 'Unable to load rooms');
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [checkIn, checkOut, categoryId]);

  return (
    <main className="container py-8">
      <div className="mb-6 flex flex-col gap-4 rounded-[1.5rem] bg-white p-6 shadow-sm md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-slate-900">Available rooms</h1>
          <p className="mt-2 text-slate-600">Search open rooms and filter by category before booking.</p>
        </div>
        <div className="grid w-full gap-3 sm:grid-cols-3 md:w-auto md:min-w-[520px]">
          <label className="block">
            <span className="text-sm font-medium text-slate-700">Check-in</span>
            <input
              type="date"
              value={checkIn}
              onChange={(e) => setCheckIn(e.target.value)}
              className="mt-1 block w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-slate-900 shadow-sm"
            />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-slate-700">Check-out</span>
            <input
              type="date"
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
              className="mt-1 block w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-slate-900 shadow-sm"
            />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-slate-700">Category</span>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="mt-1 block w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-slate-900 shadow-sm"
            >
              <option value="">All categories</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {loading && <p className="text-slate-600">Loading rooms…</p>}
      {error && <p className="text-red-600">{error}</p>}

      {!loading && !error && (
        <div className="grid gap-4 xl:grid-cols-2">
          {rooms.map((room) => (
            <Link
              key={room.id}
              href={`/rooms/${room.id}`}
              className="group card block border border-slate-200 p-5 transition hover:border-cyan-400/50 hover:bg-cyan-50/40"
            >
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold text-slate-900">Room {room.roomNumber ?? room.name}</h2>
                  <p className="mt-2 text-slate-600">{room.category?.name ?? 'No category'}</p>
                </div>
                <span className="rounded-full bg-cyan-500 px-3 py-1 text-sm font-semibold text-white">
                  {room.status ?? 'Unknown'}
                </span>
              </div>
              <div className="mt-4 flex items-end justify-between gap-4">
                <div className="min-w-0 text-sm">
                  <p className="font-semibold text-slate-900">{room.hotel?.name || 'Unnamed hotel'}</p>
                  {room.hotel?.address && <p className="text-slate-600">{room.hotel.address}</p>}
                </div>
                {typeof room.category?.basePrice === 'number' && Number.isFinite(room.category.basePrice) && (
                  <div className="shrink-0 text-right">
                    <p className="text-lg font-semibold text-slate-900">
                      RM {room.category.basePrice.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                    </p>
                    <p className="text-xs text-slate-500">starts with</p>
                  </div>
                )}
              </div>
            </Link>
          ))}
          {rooms.length === 0 && (
            <div className="card p-6 text-slate-600">No rooms found for the selected criteria.</div>
          )}
        </div>
      )}
    </main>
  );
}
