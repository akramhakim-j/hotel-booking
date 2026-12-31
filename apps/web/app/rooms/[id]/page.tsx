'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import { fetchRoomDetails, fetchRoomHistory, Room, RoomHistoryEntry } from '../../../lib/api';

const roomImagesByCategory = new Map<string, string>([
  ['single-room', '/images/single-room.jpg'],
  ['double-room', '/images/double-room.jpg'],
  ['suite-room', '/images/suite-room.jpg'],
]);

export default function RoomDetailPage() {
  const params = useParams();
  const roomId = params?.id as string;
  const [room, setRoom] = useState<Room | null>(null);
  const [history, setHistory] = useState<RoomHistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!roomId) return;

    async function loadRoom() {
      try {
        setLoading(true);
        const [roomData, historyData] = await Promise.all([fetchRoomDetails(roomId), fetchRoomHistory(roomId)]);
        setRoom(roomData);
        setHistory(historyData);
      } catch (err) {
        setError((err as Error)?.message ?? 'Unable to load room details');
      } finally {
        setLoading(false);
      }
    }

    loadRoom();
  }, [roomId]);

  const roomImage = room?.category?.slug
    ? roomImagesByCategory.get(room.category.slug)
    : undefined;

  return (
    <main className="container py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-semibold text-slate-900">Room details</h1>
        <p className="mt-2 text-slate-600">Review the selected room and its audit history.</p>
      </div>

      {loading && <p className="text-slate-600">Loading room details…</p>}
      {error && <p className="text-red-600">{error}</p>}

      {!loading && !error && room && (
        <>
          {roomImage && (
            <figure className="relative mb-6 h-64 overflow-hidden rounded-3xl bg-slate-100 sm:h-80">
              <Image
                src={roomImage}
                alt={`${room.category?.name ?? 'Hotel'} room`}
                fill
                priority
                sizes="(max-width: 768px) 100vw, 1280px"
                className="object-cover"
              />
            </figure>
          )}

          <div className="grid gap-6 lg:grid-cols-[1.25fr_0.85fr]">
            <section className="card p-6">
              <div className="flex flex-col gap-4">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.2em] text-cyan-700">Room</p>
                  <h2 className="mt-2 text-3xl font-semibold text-slate-900">{room.roomNumber ?? room.name}</h2>
                  <p className="mt-1 text-slate-600">Category: {room.category?.name ?? 'Uncategorized'}</p>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-3xl bg-slate-50 p-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Status</p>
                    <p className="mt-2 text-lg font-semibold text-slate-900">{room.status ?? 'Unknown'}</p>
                  </div>
                  <div className="rounded-3xl bg-slate-50 p-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Hotel</p>
                    <p className="mt-2 text-lg font-semibold text-slate-900">{room.hotel?.name ?? 'Unknown hotel'}</p>
                  </div>
                </div>
              </div>
            </section>

            <section className="card p-6">
              <h3 className="text-xl font-semibold text-slate-900">Audit history</h3>
              <div className="mt-4 space-y-3">
                {history.length === 0 ? (
                  <p className="text-slate-600">No audit history found for this room.</p>
                ) : (
                  history.map((entry) => (
                    <div key={entry.id} className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                      <div className="flex items-center justify-between gap-3">
                        <p className="font-semibold text-slate-900">{entry.action}</p>
                        <p className="text-sm text-slate-500">{new Date(entry.createdAt).toLocaleString()}</p>
                      </div>
                      <pre className="mt-3 overflow-x-auto rounded-xl bg-white p-3 text-xs text-slate-700">{JSON.stringify(entry.details, null, 2)}</pre>
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>
        </>
      )}
    </main>
  );
}
