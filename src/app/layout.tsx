import type { Metadata } from 'next';
import { Roboto_Condensed, Lato, Inter } from 'next/font/google';
import './globals.css';
import { ClientLayout } from '@/components/ClientLayout';

const robotoCondensed = Roboto_Condensed({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-roboto-condensed',
});

const lato = Lato({
  subsets: ['latin'],
  weight: ['400', '700', '900'],
  variable: '--font-lato',
});

// Inter — modern, clean, high-legibility — used for CRM / admin panels only.
const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800', '900'],
  variable: '--font-inter',
});

export const metadata: Metadata = {
  title: 'Rudra777 | Sports Exchange & Live Casino',
  description: 'Sports exchange, live markets, slots, and casino experience on Rudra777.',
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${robotoCondensed.variable} ${lato.variable} ${inter.variable}`}
    >
      <body className="font-sans antialiased bg-white text-[#212529]">
        <ClientLayout>{children}</ClientLayout>
      </body>
    </html>
  );
}
