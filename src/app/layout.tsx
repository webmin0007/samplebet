import type { Metadata } from 'next';
import { Roboto_Condensed, Lato } from 'next/font/google';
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

export const metadata: Metadata = {
  title: 'Reddy66 | Sports Exchange & Live Casino',
  description: 'Sports exchange, live markets, slots, and casino experience on Reddy66.',
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${robotoCondensed.variable} ${lato.variable}`}>
      <body className="font-sans antialiased bg-white text-[#212529]">
        <ClientLayout>{children}</ClientLayout>
      </body>
    </html>
  );
}
