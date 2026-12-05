'use client';

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import { UserProfile } from '@/types';
import { dummyUser, defaultDummyUsers } from '@/data/user';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { envConfig, isLiveSupabaseActive } from '@/lib/env';

export interface SignupPayload {
  username: string;
  email: string;
  phone?: string;
  password: string;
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
  needsVerification?: boolean;
  role?: string;
}

interface AuthContextType {
  user: UserProfile;
  isLoggedIn: boolean;
  isAuthLoading: boolean;
  authMode: 'supabase' | 'demo';
  accessToken: string | null;
  login: (identifier: string, password: string) => Promise<AuthResult>;
  signup: (data: SignupPayload) => Promise<AuthResult>;
  requestPasswordReset: (email: string) => Promise<AuthResult>;
  logout: () => Promise<void>;
  updateProfile: (data: ProfileUpdatePayload) => Promise<AuthResult>;
  changePassword: (oldPassword: string, newPassword: string) => Promise<AuthResult>;
  syncLocalUser: (patch: Partial<UserProfile>) => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

function demoFallbackAllowed(): boolean {
  return envConfig.allowDemoLogin && !isLiveSupabaseActive();
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile>(dummyUser);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(true);
  const [accessToken, setAccessToken] = useState<string | null>(null);

  const authMode: 'supabase' | 'demo' = isLiveSupabaseActive() ? 'supabase' : 'demo';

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
            role: profile?.role || 'user',
            status: profile?.status || 'active',
          });
          setIsLoggedIn(true);
          setIsAuthLoading(false);
        }
      };

      hydrateFromSupabase();

      const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
        if (!session?.user) {
          setAccessToken(null);
          setIsLoggedIn(false);
          setUser(dummyUser);
        } else {
          setAccessToken(session.access_token);
          // On token refresh keep isLoggedIn true; on SIGNED_IN re-hydrate profile
          if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
            setIsLoggedIn(true);
          }
        }
      });

      return () => {
        mounted = false;
        listener.subscription.unsubscribe();
      };
    }

    if (!demoFallbackAllowed()) {
      setIsAuthLoading(false);
      return;
    }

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
      if (demoFallbackAllowed()) {
        try {
          localStorage.setItem('lotus777_auth_user', JSON.stringify(updated));
        } catch {
          // ignore
        }
      }
      return updated;
    });
  }, []);

  const login = useCallback(async (identifier: string, password: string): Promise<AuthResult> => {
    const raw = identifier.trim();
    if (!raw || !password) {
      return { success: false, message: 'Please enter your credentials and password' };
    }

    const supabase = isLiveSupabaseActive() ? getSupabaseBrowserClient() : null;

    if (supabase) {
      // Resolve username / phone to email if identifier is not an email address
      let email = raw;
      const isEmail = raw.includes('@');
      if (!isEmail) {
        try {
          const res = await fetch('/api/auth/resolve-identifier', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ identifier: raw }),
          });
          const json = await res.json();
          if (!res.ok || !json.email) {
            return { success: false, message: 'Account not found. Check your username or phone number.' };
          }
          email = json.email;
        } catch {
          return { success: false, message: 'Unable to reach authentication service' };
        }
      }

      const { data, error } = await supabase.auth.signInWithPassword({ email, password });

      if (error || !data.user) {
        if (error?.message?.toLowerCase().includes('email not confirmed')) {
          return {
            success: false,
            message: 'Please verify your email before logging in. Check your inbox.',
            needsVerification: true,
          };
        }
        return { success: false, message: 'Invalid credentials' };
      }

      setAccessToken(data.session?.access_token || null);
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', data.user.id)
        .single();

      if (profile?.status === 'blocked') {
        await supabase.auth.signOut();
        return { success: false, message: 'Account is blocked. Contact support.' };
      }

      setUser({
        id: data.user.id,
        name: profile?.full_name || profile?.username || raw,
        username: profile?.username || raw,
        phone: profile?.phone || '',
        balance: 0,
        exposure: 0,
        createdAt: data.user.created_at,
        role: profile?.role || 'user',
        status: profile?.status || 'active',
      });
      setIsLoggedIn(true);
      return {
        success: true,
        message: `Welcome back, ${profile?.username || raw}!`,
        role: profile?.role || 'user',
      };
    }

    if (!demoFallbackAllowed()) {
      return { success: false, message: 'Authentication service is not configured' };
    }

    let usersList: UserProfile[] = defaultDummyUsers;
    try {
      const stored = localStorage.getItem('lotus777_users_db');
      if (stored) usersList = JSON.parse(stored);
    } catch {
      usersList = defaultDummyUsers;
    }

    const match = usersList.find(
      (u) =>
        (u.username && u.username.toLowerCase() === raw.toLowerCase()) ||
        (u.phone && u.phone === raw) ||
        (u.name && u.name.toLowerCase() === raw.toLowerCase())
    );

    const loggedInUser: UserProfile = match || {
      id: `L777-${Math.floor(1000 + Math.random() * 9000)}`,
      name: raw,
      username: raw,
      phone: raw.match(/^\d+$/) ? raw : '',
      balance: 50000,
      exposure: 0,
      createdAt: new Date().toISOString(),
      role: 'user',
      status: 'active',
    };

    if (!match) {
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
    const email = data.email.trim();

    if (!username || !email || !data.password) {
      return { success: false, message: 'Username, email, and password are required' };
    }

    const supabase = isLiveSupabaseActive() ? getSupabaseBrowserClient() : null;

    if (supabase) {
      const { data: res, error } = await supabase.auth.signUp({
        email,
        password: data.password,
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

      // If email confirmation is enabled in Supabase, there will be no session yet.
      if (!res.session) {
        return {
          success: true,
          needsVerification: true,
          message: 'Please check your email to verify your account before logging in.',
        };
      }

      setAccessToken(res.session.access_token);
      setUser({
        id: res.user.id,
        name: username,
        username,
        phone: data.phone || '',
        balance: 0,
        exposure: 0,
        campaignCode: data.campaignCode || '',
        createdAt: res.user.created_at,
        role: 'user',
        status: 'active',
      });
      setIsLoggedIn(true);
      return { success: true, message: `Welcome to Rudra777, ${username}!` };
    }

    if (!demoFallbackAllowed()) {
      return { success: false, message: 'Authentication service is not configured' };
    }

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

    const newUser: UserProfile = existing || {
      id: `L777-${Math.floor(1000 + Math.random() * 9000)}`,
      name: username,
      username,
      phone: data.phone || '',
      balance: 50000,
      exposure: 0,
      campaignCode: data.campaignCode || '',
      createdAt: new Date().toISOString(),
      role: 'user',
      status: 'active',
    };

    if (!existing) {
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

    return { success: true, message: `Welcome to Rudra777, ${newUser.name}!` };
  }, []);

  const requestPasswordReset = useCallback(async (email: string): Promise<AuthResult> => {
    const trimmed = email.trim();
    if (!trimmed) {
      return { success: false, message: 'Please enter your email' };
    }
    const supabase = isLiveSupabaseActive() ? getSupabaseBrowserClient() : null;
    if (!supabase) {
      return { success: false, message: 'Password reset is not available in demo mode' };
    }
    const { error } = await supabase.auth.resetPasswordForEmail(trimmed, {
      redirectTo: `${envConfig.appUrl}/change_password`,
    });
    if (error) {
      return { success: false, message: error.message };
    }
    return { success: true, message: 'Password reset link sent. Check your inbox.' };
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

      if (!demoFallbackAllowed()) {
        return { success: false, message: 'Not authenticated' };
      }

      return { success: true, message: 'Password changed successfully (demo)' };
    },
    [isLoggedIn]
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
        requestPasswordReset,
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
