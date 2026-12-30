'use client';

import { useEffect, useState } from 'react';
import { fetchStaffDashboard, fetchStaffRoomStatuses, StaffDashboard, StaffRoomStatus } from '../../lib/api';

export default function StaffPage() {
  const [dashboard, setDashboard] = useState<StaffDashboard | null>(null);
  const [statuses, setStatuses] = useState<StaffRoomStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadStaffData() {
      try {
        const [dashboardData, statusData] = await Promise.all([fetchStaffDashboard(), fetchStaffRoomStatuses()]);
        setDashboard(dashboardData);
        setStatuses(statusData);
      } catch (err) {
        setError((err as Error)?.message ?? 'Unable to load staff dashboard');
      } finally {
        setLoading(false);
      }
    }

    loadStaffData();
  }, []);

  return (
    <main className="container py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-semibold text-slate-900">Staff Dashboard</h1>
        <p className="mt-2 text-slate-600">Live operational metrics and room status details from the backend.</p>
      </div>

      {loading && <p className="text-slate-600">Loading staff dashboard…</p>}
      {error && <p className="text-red-600">{error}</p>}

      {!loading && !error && dashboard && (
        <div className="grid gap-4 lg:grid-cols-[1.5fr_2fr]">
          <div className="card p-6">
            <h2 className="text-xl font-semibold text-slate-900">Occupancy summary</h2>
            <div className="mt-4 grid gap-3">
              <div className="rounded-3xl bg-cyan-50 p-4">
                <p className="text-sm text-slate-500">Occupancy rate</p>
                <p className="mt-2 text-3xl font-semibold text-cyan-700">{dashboard.occupancyRate.toFixed(1)}%</p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-3xl bg-white p-4 shadow-sm">
                  <p className="text-sm text-slate-500">Total rooms</p>
                  <p className="mt-2 text-2xl font-semibold text-slate-900">{dashboard.totalRooms}</p>
                </div>
                <div className="rounded-3xl bg-white p-4 shadow-sm">
                  <p className="text-sm text-slate-500">Occupied</p>
                  <p className="mt-2 text-2xl font-semibold text-slate-900">{dashboard.occupiedRooms}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <h2 className="text-xl font-semibold text-slate-900">Today's activity</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {[
                { label: 'Arrivals', value: dashboard.arrivals },
                { label: 'Departures', value: dashboard.departures },
                { label: 'Bookings', value: dashboard.totalBookings },
              ].map((item) => (
                <div key={item.label} className="rounded-3xl bg-slate-50 p-4">
                  <p className="text-sm text-slate-500">{item.label}</p>
                  <p className="mt-2 text-2xl font-semibold text-slate-900">{item.value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {!loading && !error && statuses.length > 0 && (
        <div className="mt-6 card p-6">
          <h2 className="text-xl font-semibold text-slate-900">Room status board</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full border-separate border-spacing-y-3 text-left text-sm">
              <thead className="text-slate-600">
                <tr>
                  <th className="pb-3 px-4">Room</th>
                  <th className="pb-3 px-4">Status</th>
                  <th className="pb-3 px-4">Category</th>
                </tr>
              </thead>
              <tbody>
                {statuses.map((status) => (
                  <tr key={status.id} className="rounded-3xl bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-900">{status.roomNumber}</td>
                    <td className="px-4 py-3 text-slate-700">{status.status}</td>
                    <td className="px-4 py-3 text-slate-600">{status.category.name}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </main>
  );
}
