'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { X } from 'lucide-react';
import { AppProviders } from '@/context/AppProviders';
import { Navbar } from '@/components/Navbar';
import { Sidebar } from '@/components/Sidebar';
import { Footer } from '@/components/Footer';
import { Toast } from '@/components/ui/Toast';
import { useToast } from '@/context/ToastContext';

const AUTH_PATHS = ['/login', '/register', '/signup', '/forgot-password'];
const PANEL_PATHS = ['/admin', '/master', '/agent'];

function LayoutShell({ children }: { children: ReactNode }) {
  const pathname = usePathname() || '/';
  const { showToast } = useToast();
  const [promoOpen, setPromoOpen] = useState(false);

  const isAuthPage = AUTH_PATHS.some((p) => pathname.startsWith(p));
  const isPanelPage = PANEL_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  useEffect(() => {
    if (pathname !== '/' || typeof window === 'undefined') return;
    try {
      const seen = sessionStorage.getItem('reddy66_promo_seen');
      if (!seen) {
        setPromoOpen(true);
        sessionStorage.setItem('reddy66_promo_seen', '1');
      }
    } catch {
      // ignore
    }
  }, [pathname]);

  if (isAuthPage) {
    return (
      <div className="min-h-screen bg-[#0f2462]">
        {children}
        <Toast />
      </div>
    );
  }

  if (isPanelPage) {
    return (
      <>
        {children}
        <Toast />
      </>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar />
      <div className="mx-auto flex w-full max-w-[1920px] flex-1">
        <Sidebar />
        <main className="min-w-0 flex-1 bg-white">{children}</main>
      </div>
      <Footer />

      {/* Promo Giveaway / Download APK Modal on Home load */}
      {promoOpen && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/70 p-4"
          onClick={() => setPromoOpen(false)}
        >
          <div
            className="relative w-full max-w-[440px] overflow-hidden rounded-lg bg-[#0f2462] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setPromoOpen(false)}
              className="absolute right-2 top-2 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-black/80 text-white hover:bg-black"
              aria-label="Close popup"
            >
              <X className="h-4 w-4" />
            </button>
            <div
              onClick={() => {
                showToast('Official Rudra777 APK download ready (demo)', 'success');
                setPromoOpen(false);
              }}
              className="cursor-pointer"
            >
              <Image
                src="/assets/extractpics-files/banner__e02c747f-26a1-4254-a766-84845eebcd6a-extractpics.webp"
                alt="Download Rudra777 APK"
                width={500}
                height={540}
                className="h-auto w-full object-cover"
              />
            </div>
            <div className="bg-[#0f2462] p-2 text-center">
              <button
                type="button"
                onClick={() => setPromoOpen(false)}
                className="bg-white px-5 py-1.5 text-xs font-bold uppercase text-[#0f2462] hover:bg-gray-100"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <Toast />
    </div>
  );
}

export function ClientLayout({ children }: { children: ReactNode }) {
  return (
    <AppProviders>
      <LayoutShell>{children}</LayoutShell>
    </AppProviders>
  );
}
