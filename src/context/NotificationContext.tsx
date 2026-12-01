'use client';

import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';

export interface NotificationItem {
  id: string;
  message: string;
  createdAt: string;
  read: boolean;
}

const DEFAULT_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-wbbl-fantasy11',
    message:
      'WBBL 🏆 SPECIAL CUP WINNER MARKET BETS STARTED 🏏 CRICKET FANTASY11 IS NOW AVAILABLE IN OUR EXCHANGE 🏆 DREAM BIG WIN BIG 🏆',
    createdAt: '2026-11-30T16:18:54+05:30',
    read: false,
  },
];

interface NotificationContextType {
  notifications: NotificationItem[];
  unreadCount: number;
  isOpen: boolean;
  openNotifications: () => void;
  closeNotifications: () => void;
  toggleNotifications: () => void;
  markAsRead: (id: string) => void;
}

const NotificationContext = createContext<NotificationContextType | null>(null);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<NotificationItem[]>(DEFAULT_NOTIFICATIONS);
  const [isOpen, setIsOpen] = useState(false);

  const openNotifications = useCallback(() => setIsOpen(true), []);
  const closeNotifications = useCallback(() => setIsOpen(false), []);
  const toggleNotifications = useCallback(() => setIsOpen((prev) => !prev), []);

  const markAsRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, read: true } : item))
    );
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        isOpen,
        openNotifications,
        closeNotifications,
        toggleNotifications,
        markAsRead,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error('useNotifications must be used within NotificationProvider');
  return ctx;
}
