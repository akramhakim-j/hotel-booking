import Image from 'next/image';
import { Room, RoomCategory } from '../lib/api';
import { Badge, ButtonLink } from './ui';
import styles from './room-card.module.css';

function roomImage(category: RoomCategory) {
  const name = `${category.slug ?? ''} ${category.name}`.toLowerCase();
  if (name.includes('suite')) return '/images/suite-room.jpg';
  if (name.includes('double') || name.includes('twin')) return '/images/double-room.jpg';
  return '/images/single-room.jpg';
}

export function RoomCard({ category, availableRooms }: { category: RoomCategory; availableRooms: Room[] | null }) {
  const rawPrice = category.basePrice;
  const price = rawPrice === undefined || rawPrice === null || rawPrice === '' ? NaN : Number(rawPrice);

  return (
    <article className={styles.card}>
      <div className={styles.image}>
        <Image src={roomImage(category)} alt="" fill sizes="(max-width: 700px) 100vw, 33vw" />
      </div>
      <div className={styles.body}>
        {availableRooms && <Badge>{availableRooms.length} {availableRooms.length === 1 ? 'room' : 'rooms'} available</Badge>}
        <h3>{category.name}</h3>
        {typeof category.maxOccupancy === 'number' && <p className={styles.detail}>Up to {category.maxOccupancy} {category.maxOccupancy === 1 ? 'guest' : 'guests'}</p>}
        <div className={styles.bottom}>
          {Number.isFinite(price) && <p className={styles.price}>From RM {price.toLocaleString('en-MY', { maximumFractionDigits: 2 })}<small>per night</small></p>}
          {availableRooms?.[0] && <ButtonLink className={styles.link} variant="outline" href={`/rooms/${availableRooms[0].id}`}>View room</ButtonLink>}
        </div>
      </div>
    </article>
  );
}
