'use client';

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import { UserProfile } from '@/types';
import { dummyUser, defaultDummyUsers } from '@/data/user';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { isLiveSupabaseActive } from '@/lib/env';

export interface SignupPayload {
  username: string;
  phone?: string;
  password?: string;
  campaignCode?: string;
}

export interface ProfileUpdatePayload {
  fullName?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  pinCode?: string;
}

interface AuthResult {
  success: boolean;
  message?: string;
}

interface AuthContextType {
  user: UserProfile;
  isLoggedIn: boolean;
  isAuthLoading: boolean;
  authMode: 'supabase' | 'demo';
  accessToken: string | null;
  login: (identifier?: string, password?: string) => Promise<AuthResult>;
  signup: (data: SignupPayload) => Promise<AuthResult>;
  logout: () => Promise<void>;
  updateProfile: (data: ProfileUpdatePayload) => Promise<AuthResult>;
  changePassword: (oldPassword: string, newPassword: string) => Promise<AuthResult>;
  syncLocalUser: (patch: Partial<UserProfile>) => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

function usernameToSyntheticEmail(identifier: string): string {
  const clean = identifier.trim().toLowerCase().replace(/[^a-z0-9._-]/g, '');
  return `${clean || 'player'}@lotus777.local`;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile>(dummyUser);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(true);
  const [accessToken, setAccessToken] = useState<string | null>(null);

  const authMode: 'supabase' | 'demo' = isLiveSupabaseActive() ? 'supabase' : 'demo';

  // Restore session (Supabase or localStorage demo fallback)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const supabase = isLiveSupabaseActive() ? getSupabaseBrowserClient() : null;

    if (supabase) {
      let mounted = true;

      const hydrateFromSupabase = async () => {
        const { data: sessionData } = await supabase.auth.getSession();
        const session = sessionData?.session;
        if (!session?.user || !mounted) {
          if (mounted) setIsAuthLoading(false);
          return;
        }

        setAccessToken(session.access_token);
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();

        if (mounted) {
          setUser({
            id: session.user.id,
            name: profile?.full_name || profile?.username || 'Player',
            username: profile?.username || session.user.email?.split('@')[0] || 'player',
            phone: profile?.phone || '',
            balance: 0,
            exposure: 0,
            campaignCode: profile?.campaign_code || '',
            createdAt: profile?.created_at || session.user.created_at,
          });
          setIsLoggedIn(true);
          setIsAuthLoading(false);
        }
      };

      hydrateFromSupabase();

      const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
        if (!session?.user) {
          setAccessToken(null);
          setIsLoggedIn(false);
          setUser(dummyUser);
        } else {
          setAccessToken(session.access_token);
        }
      });

      return () => {
        mounted = false;
        listener.subscription.unsubscribe();
      };
    }

    // Demo fallback initialization
    try {
      const storedUsers = localStorage.getItem('lotus777_users_db');
      if (!storedUsers) {
        localStorage.setItem('lotus777_users_db', JSON.stringify(defaultDummyUsers));
      }
      const storedAuth = localStorage.getItem('lotus777_auth_user');
      if (storedAuth) {
        const parsed = JSON.parse(storedAuth) as UserProfile;
        if (parsed && (parsed.name || parsed.username)) {
          setUser(parsed);
          setIsLoggedIn(true);
        }
      }
    } catch {
      // storage restricted
    } finally {
      setIsAuthLoading(false);
    }
  }, []);

  const syncLocalUser = useCallback((patch: Partial<UserProfile>) => {
    setUser((prev) => {
      const updated = { ...prev, ...patch };
      if (!isLiveSupabaseActive()) {
        try {
          localStorage.setItem('lotus777_auth_user', JSON.stringify(updated));
        } catch {
          // ignore
        }
      }
      return updated;
    });
  }, []);

  const login = useCallback(async (identifier?: string, password?: string): Promise<AuthResult> => {
    const rawId = (identifier || 'Demo User').trim();
    if (!rawId) {
      return { success: false, message: 'Please enter your username or phone number' };
    }

    const supabase = isLiveSupabaseActive() ? getSupabaseBrowserClient() : null;

    if (supabase) {
      const email = rawId.includes('@') ? rawId : usernameToSyntheticEmail(rawId);
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password: password || '',
      });

      if (error || !data.user) {
        return { success: false, message: error?.message || 'Invalid credentials' };
      }

      setAccessToken(data.session?.access_token || null);
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', data.user.id)
        .single();

      setUser({
        id: data.user.id,
        name: profile?.full_name || profile?.username || rawId,
        username: profile?.username || rawId,
        phone: profile?.phone || '',
        balance: 0,
        exposure: 0,
        createdAt: data.user.created_at,
      });
      setIsLoggedIn(true);
      return { success: true, message: `Welcome back, ${profile?.username || rawId}!` };
    }

    // Demo fallback
    let usersList: UserProfile[] = defaultDummyUsers;
    try {
      const stored = localStorage.getItem('lotus777_users_db');
      if (stored) usersList = JSON.parse(stored);
    } catch {
      usersList = defaultDummyUsers;
    }

    const match = usersList.find(
      (u) =>
        (u.username && u.username.toLowerCase() === rawId.toLowerCase()) ||
        (u.phone && u.phone === rawId) ||
        (u.name && u.name.toLowerCase() === rawId.toLowerCase())
    );

    let loggedInUser: UserProfile;
    if (match) {
      loggedInUser = match;
    } else {
      loggedInUser = {
        id: `L777-${Math.floor(1000 + Math.random() * 9000)}`,
        name: rawId,
        username: rawId,
        phone: rawId.match(/^\d+$/) ? rawId : '',
        password: password || 'password',
        balance: 50000,
        exposure: 0,
        createdAt: new Date().toISOString(),
      };
      usersList.push(loggedInUser);
      try {
        localStorage.setItem('lotus777_users_db', JSON.stringify(usersList));
      } catch {
        // ignore
      }
    }

    setUser(loggedInUser);
    setIsLoggedIn(true);
    try {
      localStorage.setItem('lotus777_auth_user', JSON.stringify(loggedInUser));
    } catch {
      // ignore
    }

    return { success: true, message: `Welcome back, ${loggedInUser.name}!` };
  }, []);

  const signup = useCallback(async (data: SignupPayload): Promise<AuthResult> => {
    const username = data.username.trim();
    if (!username) {
      return { success: false, message: 'Please enter a username' };
    }

    const supabase = isLiveSupabaseActive() ? getSupabaseBrowserClient() : null;

    if (supabase) {
      const email = usernameToSyntheticEmail(username);
      const { data: res, error } = await supabase.auth.signUp({
        email,
        password: data.password || 'Lotus@1234',
        options: {
          data: {
            username,
            full_name: username,
            phone: data.phone || '',
            campaign_code: data.campaignCode || '',
          },
        },
      });

      if (error || !res.user) {
        return { success: false, message: error?.message || 'Signup failed' };
      }

      setAccessToken(res.session?.access_token || null);
      setUser({
        id: res.user.id,
        name: username,
        username,
        phone: data.phone || '',
        balance: 0,
        exposure: 0,
        campaignCode: data.campaignCode || '',
        createdAt: res.user.created_at,
      });
      setIsLoggedIn(true);
      return { success: true, message: `Registration successful! Welcome to Lotus777, ${username}` };
    }

    // Demo fallback
    let usersList: UserProfile[] = defaultDummyUsers;
    try {
      const stored = localStorage.getItem('lotus777_users_db');
      if (stored) usersList = JSON.parse(stored);
    } catch {
      usersList = defaultDummyUsers;
    }

    const existing = usersList.find(
      (u) =>
        (u.username && u.username.toLowerCase() === username.toLowerCase()) ||
        (data.phone && u.phone && u.phone === data.phone)
    );

    let newUser: UserProfile;
    if (existing) {
      newUser = { ...existing, password: data.password || existing.password };
    } else {
      newUser = {
        id: `L777-${Math.floor(1000 + Math.random() * 9000)}`,
        name: username,
        username,
        phone: data.phone || '',
        password: data.password || 'password',
        balance: 50000,
        exposure: 0,
        campaignCode: data.campaignCode || '',
        createdAt: new Date().toISOString(),
      };
      usersList.push(newUser);
      try {
        localStorage.setItem('lotus777_users_db', JSON.stringify(usersList));
      } catch {
        // ignore
      }
    }

    setUser(newUser);
    setIsLoggedIn(true);
    try {
      localStorage.setItem('lotus777_auth_user', JSON.stringify(newUser));
    } catch {
      // ignore
    }

    return { success: true, message: `Registration successful! Welcome to Lotus777, ${newUser.name}` };
  }, []);

  const logout = useCallback(async () => {
    const supabase = isLiveSupabaseActive() ? getSupabaseBrowserClient() : null;
    if (supabase) {
      await supabase.auth.signOut();
    }

    setAccessToken(null);
    setIsLoggedIn(false);
    setUser(dummyUser);
    try {
      localStorage.removeItem('lotus777_auth_user');
    } catch {
      // ignore
    }
  }, []);

  const updateProfile = useCallback(
    async (data: ProfileUpdatePayload): Promise<AuthResult> => {
      const supabase = isLiveSupabaseActive() ? getSupabaseBrowserClient() : null;
      if (supabase && isLoggedIn) {
        const { error } = await supabase
          .from('profiles')
          .update({
            full_name: data.fullName,
            email: data.email,
            phone: data.phone,
            address: data.address,
            city: data.city,
            pin_code: data.pinCode,
            updated_at: new Date().toISOString(),
          })
          .eq('id', user.id);

        if (error) {
          return { success: false, message: error.message };
        }
      }

      syncLocalUser({
        name: data.fullName || user.name,
        phone: data.phone ?? user.phone,
      });
      return { success: true, message: 'Personal information updated' };
    },
    [isLoggedIn, user.id, user.name, user.phone, syncLocalUser]
  );

  const changePassword = useCallback(
    async (_oldPassword: string, newPassword: string): Promise<AuthResult> => {
      const supabase = isLiveSupabaseActive() ? getSupabaseBrowserClient() : null;
      if (supabase && isLoggedIn) {
        const { error } = await supabase.auth.updateUser({ password: newPassword });
        if (error) {
          return { success: false, message: error.message };
        }
        return { success: true, message: 'Password updated successfully' };
      }

      syncLocalUser({ password: newPassword });
      return { success: true, message: 'Password changed successfully (demo)' };
    },
    [isLoggedIn, syncLocalUser]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoggedIn,
        isAuthLoading,
        authMode,
        accessToken,
        login,
        signup,
        logout,
        updateProfile,
        changePassword,
        syncLocalUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
