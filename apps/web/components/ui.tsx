import Link from 'next/link';
import type { ComponentProps, ReactNode } from 'react';
import styles from './ui.module.css';

type ButtonProps = ComponentProps<'button'>;

export function Button({ className, ...props }: ButtonProps) {
  return <button className={[styles.primary, className].filter(Boolean).join(' ')} {...props} />;
}

type ButtonLinkProps = ComponentProps<typeof Link> & { variant?: 'primary' | 'outline' };

export function ButtonLink({ className, variant = 'primary', ...props }: ButtonLinkProps) {
  return <Link className={[styles[variant], className].filter(Boolean).join(' ')} {...props} />;
}

export function Badge({ children }: { children: ReactNode }) {
  return <span className={styles.badge}>{children}</span>;
}
