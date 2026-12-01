'use client';

import { useState, type ReactNode } from 'react';
import { ChevronDown, ChevronUp, MessageCircle, X } from 'lucide-react';
import { AppProviders } from '@/context/AppProviders';
import { useToast } from '@/context/ToastContext';
import { Navbar } from '@/components/Navbar';
import { Sidebar } from '@/components/Sidebar';
import { BetSlip } from '@/components/BetSlip';
import { BottomNav } from '@/components/BottomNav';
import { Footer } from '@/components/Footer';
import { Toast } from '@/components/ui/Toast';

function LayoutShell({ children }: { children: ReactNode }) {
  const [slipOpen, setSlipOpen] = useState(false);
  const { showToast } = useToast();

  return (
    <div className="flex min-h-screen flex-col bg-[#F1F2F4]">
      <Navbar onOpenBetSlip={() => setSlipOpen(true)} />
      <div className="mx-auto flex w-full max-w-[1920px] flex-1">
        <Sidebar />
        <main className="min-w-0 flex-1 pb-20 lg:pb-6">
          {children}
          <Footer />
        </main>
      </div>

      {/* Desktop slide-over Bet Slip drawer */}
      {slipOpen && (
        <div className="fixed inset-0 z-[80] hidden lg:block">
          <div className="absolute inset-0 bg-black/35" onClick={() => setSlipOpen(false)} />
          <aside className="absolute right-0 top-0 h-full w-[340px] border-l border-gray-200 bg-white shadow-2xl">
            <div className="flex justify-end border-b border-gray-200 px-3 py-2">
              <button
                onClick={() => setSlipOpen(false)}
                className="rounded p-1 text-gray-500 hover:bg-gray-100"
                aria-label="Close Bet Slip"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="h-[calc(100%-41px)]">
              <BetSlip />
            </div>
          </aside>
        </div>
      )}

      {/* Floating WhatsApp & Scroll controls (matching screenshots) */}
      <div className="fixed bottom-16 right-3 z-40 flex flex-col items-center gap-2 lg:bottom-4">
        <button
          onClick={() => showToast('WhatsApp support (demo)', 'success')}
          className="grid h-10 w-10 place-items-center rounded-full bg-[#25D366] text-white shadow-lg transition hover:scale-105"
          aria-label="WhatsApp Support"
        >
          <MessageCircle className="h-5 w-5 fill-white" />
        </button>
        <div className="hidden flex-col gap-1 lg:flex">
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="grid h-7 w-7 place-items-center rounded-full bg-gray-900 text-white shadow hover:bg-gray-800"
            aria-label="Scroll to top"
          >
            <ChevronUp className="h-4 w-4" />
          </button>
          <button
            onClick={() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' })}
            className="grid h-7 w-7 place-items-center rounded-full bg-gray-900 text-white shadow hover:bg-gray-800"
            aria-label="Scroll to bottom"
          >
            <ChevronDown className="h-4 w-4" />
          </button>
        </div>
      </div>

      <BottomNav />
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
