'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Eye, EyeOff, Lock, User, ArrowLeft, ChevronDown } from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams ? (searchParams.get('redirect') || '/') : '/';
  const { login } = useAuth();
  const { showToast } = useToast();

  const [loginMethod, setLoginMethod] = useState<'Username' | 'Phone Number'>('Phone Number');
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await login(userId || 'Demo User', password);
    if (res.success) {
      showToast(res.message || 'Logged in successfully!', 'success');
      router.push(redirectUrl);
    } else {
      showToast(res.message || 'Invalid credentials', 'error');
    }
  };

  const handleDemoLogin = async () => {
    const res = await login('demo', 'password');
    showToast(res.message || 'Logged in as Demo User', 'success');
    router.push(redirectUrl);
  };

  return (
    <div className="flex min-h-[calc(100vh-140px)] items-center justify-center p-4">
      <div className="w-full max-w-[420px] overflow-hidden rounded-2xl bg-[#1E8067] p-6 text-white shadow-2xl">
        <div className="flex items-center justify-between">
          <Link href="/" className="rounded p-1 text-white/90 hover:bg-white/10" aria-label="Go home">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-100">
            <span>Secure 256-Bit SSL</span>
          </div>
        </div>

        <div className="my-5 flex justify-center">
          <BrandLogo compact className="w-44" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-[140px_1fr] gap-2.5">
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-emerald-100">
                Login with
              </label>
              <div className="relative">
                <select
                  value={loginMethod}
                  onChange={(e) => setLoginMethod(e.target.value as 'Username' | 'Phone Number')}
                  className="h-10 w-full appearance-none rounded bg-white px-3 pr-7 text-xs font-semibold text-gray-800 focus:outline-none"
                >
                  <option value="Username">Username</option>
                  <option value="Phone Number">Phone Number</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-500" />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-emerald-100">
                {loginMethod === 'Phone Number' ? 'Phone Number' : 'Username'}
              </label>
              <input
                type={loginMethod === 'Phone Number' ? 'tel' : 'text'}
                required
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                placeholder={loginMethod === 'Phone Number' ? 'Phone Number' : 'Username'}
                className="h-10 w-full rounded bg-white px-3 text-xs font-medium text-gray-900 placeholder:text-gray-400 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-medium text-emerald-100">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter Password"
                className="h-10 w-full rounded bg-white px-3 pr-9 text-xs font-medium text-gray-900 placeholder:text-gray-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500"
                aria-label="Toggle password visibility"
              >
                {showPassword ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] text-emerald-100">
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input type="checkbox" defaultChecked className="rounded text-[#117A53]" />
              <span>Remember me</span>
            </label>
            <button
              type="button"
              onClick={() => showToast('Password reset link sent to registered mobile/email (demo)', 'success')}
              className="hover:underline"
            >
              Forgot Password?
            </button>
          </div>

          <button
            type="submit"
            className="h-10 w-full rounded bg-white text-xs font-bold text-gray-900 shadow-sm transition hover:bg-gray-100"
          >
            Login
          </button>

          <button
            type="button"
            onClick={handleDemoLogin}
            className="h-10 w-full rounded bg-[#FACC15] text-xs font-extrabold text-gray-900 shadow-sm transition hover:bg-[#EAB308]"
          >
            Demo Login
          </button>

          <p className="text-center text-xs text-white pt-1">
            New User?{' '}
            <Link
              href="/signup"
              className="font-bold text-[#FACC15] hover:underline"
            >
              Sign Up
            </Link>
          </p>

          <div className="rounded-lg bg-black/20 p-2 text-center text-[10.5px] text-emerald-100/90 border border-white/10">
            <span>Demo credentials: </span>
            <span className="font-bold text-yellow-300">demo</span>
            <span> / </span>
            <span className="font-bold text-yellow-300">password</span>
            <span> (or click Demo Login)</span>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="flex h-64 items-center justify-center text-gray-500">Loading...</div>}>
      <LoginForm />
    </Suspense>
  );
}
