import './globals.css';
import type { Metadata } from 'next';
import SiteHeader from '../components/site-header';

export const metadata: Metadata = {
  title: 'Hotel Booking',
  description: 'Hotel booking frontend for room availability, reservations, and staff dashboard.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-slate-50 text-slate-900">
        <SiteHeader />
        <div className="pb-12">{children}</div>
      </body>
    </html>
  );
}
