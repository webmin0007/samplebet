'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Eye, EyeOff, X } from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { envConfig } from '@/lib/env';
import { dashboardFor, isSafeRedirectForRole } from '@/lib/auth/routing';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams ? searchParams.get('redirect') || '/' : '/';
  const { login } = useAuth();
  const { showToast } = useToast();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    const res = await login(identifier, password);
    setSubmitting(false);
    if (res.success) {
      showToast(res.message || 'Logged in successfully!', 'success');
      const roleDashboard = dashboardFor(res.role || 'user');
      const safeRedirect = isSafeRedirectForRole(redirectUrl, res.role || 'user') ? redirectUrl : null;
      router.push(safeRedirect || roleDashboard);
    } else {
      showToast(res.message || 'Invalid credentials', 'error');
      if (res.needsVerification) {
        // Keep form open so user sees the message
      }
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-[#1a3da6] to-[#0f2462] px-4 py-8">
      <div className="mb-4 flex justify-center">
        <BrandLogo className="w-[155px]" />
      </div>

      <div className="relative w-full max-w-[330px] rounded-md bg-white p-5 text-[#212529] shadow-2xl">
        <Link
          href="/"
          className="absolute right-3 top-3 text-gray-500 hover:text-black"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </Link>

        <h1 className="mb-4 flex items-center justify-center gap-1.5 text-lg font-black uppercase text-[#0f2462]">
          <span>LOGIN</span>
        </h1>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label htmlFor="login-identifier" className="sr-only">
              Email, Username, or Mobile Number
            </label>
            <input
              id="login-identifier"
              name="identifier"
              type="text"
              required
              autoComplete="username"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="Email / Username / Mobile No."
              className="h-10 w-full rounded border border-[#dee2e6] bg-[#f8f9fa] px-3 text-xs font-semibold text-[#212529] placeholder:text-gray-500 focus:border-[#1a3da6] focus:outline-none"
            />
            <p className="mt-1 text-[10px] text-gray-500">
              Login with your email, username, or 10-digit mobile number
            </p>
          </div>

          <div className="relative">
            <label htmlFor="login-password" className="sr-only">
              Password
            </label>
            <input
              id="login-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="h-10 w-full rounded border border-[#dee2e6] bg-[#f8f9fa] px-3 pr-9 text-xs font-semibold text-[#212529] placeholder:text-gray-500 focus:border-[#1a3da6] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-black"
              aria-label="Toggle password visibility"
            >
              {showPassword ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
            </button>
          </div>

          <div className="flex justify-end">
            <Link
              href="/forgot-password"
              className="text-[11px] font-bold text-[#1a3da6] hover:underline"
            >
              Forgot password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="h-10 w-full rounded bg-[#1a3da6] text-xs font-black uppercase text-white transition hover:bg-[#0f2462] disabled:opacity-60"
          >
            {submitting ? 'Signing in...' : 'Login'}
          </button>

          <p className="text-center text-xs font-semibold text-[#343a40]">
            Don&apos;t have an account?{' '}
            <Link href="/register" className="font-black text-[#1a3da6] hover:underline">
              Sign Up
            </Link>
          </p>

          {envConfig.allowDemoLogin && (
            <p className="rounded bg-yellow-50 p-2 text-center text-[10px] font-semibold text-yellow-800">
              Demo mode is enabled. Any credentials will create/restore a local test user.
            </p>
          )}
        </form>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center text-white">Loading...</div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
