'use client';

import type { ReactNode } from 'react';
import { ToastProvider } from '@/context/ToastContext';
import { AuthProvider } from '@/context/AuthContext';
import { WalletProvider } from '@/context/WalletContext';
import { LiveFeedProvider } from '@/context/LiveFeedContext';
import { BetSlipProvider } from '@/context/BetSlipContext';
import { CasinoProvider } from '@/context/CasinoContext';
import { SearchProvider } from '@/context/SearchContext';
import { NotificationProvider } from '@/context/NotificationContext';
import { SportsProvider } from '@/context/SportsContext';

/**
 * Composes every functional domain context in strict dependency order:
 * Toast -> Auth -> Wallet -> LiveFeed -> BetSlip -> Casino -> Notification -> Search
 */
export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ToastProvider>
      <AuthProvider>
        <WalletProvider>
          <SportsProvider>
            <LiveFeedProvider>
              <BetSlipProvider>
                <CasinoProvider>
                  <NotificationProvider>
                    <SearchProvider>{children}</SearchProvider>
                  </NotificationProvider>
                </CasinoProvider>
              </BetSlipProvider>
            </LiveFeedProvider>
          </SportsProvider>
        </WalletProvider>
      </AuthProvider>
    </ToastProvider>
  );
}
