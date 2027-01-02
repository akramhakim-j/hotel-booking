import Link from 'next/link';
import { ButtonLink } from './ui';
import shared from './ui.module.css';
import styles from './hotel-shell.module.css';

export function HotelHeader() {
  return (
    <header className={styles.header}>
      <div className={`${shared.container} ${styles.headerInner}`}>
        <Link className={styles.brand} href="/" aria-label="Tidal House home">
          <span className={styles.logo} aria-hidden="true">≈</span>
          Tidal House
        </Link>
        <nav className={styles.nav} aria-label="Main navigation">
          <Link href="/#rooms">Rooms</Link>
          <Link href="/booking">Manage booking</Link>
          <ButtonLink className={styles.navButton} href="/#availability">Find a room <span aria-hidden="true">→</span></ButtonLink>
        </nav>
      </div>
    </header>
  );
}

export function HotelFooter() {
  return (
    <footer className={styles.footer}>
      <div className={`${shared.container} ${styles.footerInner}`}>
        <strong>Tidal House</strong>
        <span>George Town, Penang · Malaysia</span>
        <span>stay@tidalhouse.example</span>
      </div>
    </footer>
  );
}
