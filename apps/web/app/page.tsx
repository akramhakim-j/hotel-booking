'use client';

import { FormEvent, useEffect, useState } from 'react';
import { fetchAvailableRooms, fetchRoomCategories, Room, RoomCategory } from '../lib/api';
import { HotelFooter, HotelHeader } from '../components/hotel-header';
import { RoomCard } from '../components/room-card';
import { Button } from '../components/ui';
import shared from '../components/ui.module.css';
import styles from './home.module.css';

type Search = { checkIn: string; checkOut: string; categoryId: string };

function futureDate(days: number) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export default function HomePage() {
  const [categories, setCategories] = useState<RoomCategory[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [form, setForm] = useState<Search>({ checkIn: '', checkOut: '', categoryId: '' });
  const [search, setSearch] = useState<Search | null>(null);
  const [minimumDate, setMinimumDate] = useState('');
  const [categoriesError, setCategoriesError] = useState<string | null>(null);
  const [roomsError, setRoomsError] = useState<string | null>(null);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const initial = { checkIn: futureDate(1), checkOut: futureDate(3), categoryId: '' };
    setMinimumDate(initial.checkIn);
    setForm(initial);
    setSearch(initial);
    fetchRoomCategories()
      .then((data) => { if (active) setCategories(data); })
      .catch(() => { if (active) setCategoriesError('Unable to load room categories. Please try again later.'); })
      .finally(() => { if (active) setLoadingCategories(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!search) return;
    let active = true;
    setLoading(true);
    setRoomsError(null);
    fetchAvailableRooms({
      checkIn: search.checkIn,
      checkOut: search.checkOut,
      categoryId: search.categoryId || undefined,
    })
      .then((data) => { if (active) setRooms(data); })
      .catch(() => { if (active) setRoomsError('Unable to check availability. Please try again.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [search]);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (form.checkOut <= form.checkIn) {
      setRoomsError('Check-out must be after check-in.');
      return;
    }
    setSearch({ ...form });
  }

  const displayedCategories = search?.categoryId
    ? categories.filter((category) => category.id === search.categoryId)
    : categories;

  return (
    <div className={styles.home}>
      <HotelHeader />

      <main className={`${shared.container} ${styles.main}`}>
        <section className={styles.hero}>
          <div className={styles.heroContent}>
            <p className={`${shared.eyebrow} ${styles.heroEyebrow}`}>George Town / Penang</p>
            <h1>Slow mornings.<br />Memorable stays.</h1>
            <p>A boutique hotel tucked between the heritage<br className={styles.desktopBreak} /> streets of George Town and the sea.</p>
          </div>
        </section>

        <form id="availability" className={styles.search} onSubmit={handleSearch}>
          <label>
            <span>Check-in</span>
            <input type="date" required min={minimumDate} value={form.checkIn}
              onChange={(event) => setForm({ ...form, checkIn: event.target.value })} />
          </label>
          <label>
            <span>Check-out</span>
            <input type="date" required min={form.checkIn || minimumDate} value={form.checkOut}
              onChange={(event) => setForm({ ...form, checkOut: event.target.value })} />
          </label>
          <label>
            <span>Room category</span>
            <select value={form.categoryId} onChange={(event) => setForm({ ...form, categoryId: event.target.value })}>
              <option value="">All categories</option>
              {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
            </select>
          </label>
          <Button type="submit">Check availability <span aria-hidden="true">→</span></Button>
        </form>

        <section id="rooms" className={styles.rooms}>
          <p className={shared.eyebrow}>Rooms &amp; suites</p>
          <h2 className={shared.sectionTitle}>Find your kind of quiet</h2>
          <p className={styles.intro}>Room categories, each with its own sense of place.</p>
          {categoriesError && <p className={styles.error} role="alert">{categoriesError}</p>}
          {roomsError && <p className={styles.error} role="alert">{roomsError}</p>}
          {(loading || loadingCategories) && <p className={styles.status} role="status">Loading rooms and availability...</p>}
          {!loading && !roomsError && search && (
            <p className={styles.status}>Availability for {search.checkIn} to {search.checkOut}</p>
          )}
          <div className={styles.roomGrid}>
            {displayedCategories.map((category) => (
              <RoomCard
                key={category.id}
                category={category}
                availableRooms={!loading && !roomsError && search ? rooms.filter((room) => room.category?.id === category.id) : null}
              />
            ))}
          </div>
          {!categoriesError && categories.length === 0 && !loadingCategories && <p className={styles.status}>No room categories are currently available.</p>}
        </section>
      </main>
      <HotelFooter />
    </div>
  );
}
