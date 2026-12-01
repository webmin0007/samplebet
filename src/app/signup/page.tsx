'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, ArrowLeft, ChevronDown, MessageCircle } from 'lucide-react';
import clsx from 'clsx';
import { BrandLogo } from '@/components/BrandLogo';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';

function SignupForm() {
  const router = useRouter();
  const { signup } = useAuth();
  const { showToast } = useToast();

  const [otpChannel, setOtpChannel] = useState<'whatsapp' | 'sms'>('whatsapp');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [campaignCode, setCampaignCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password && confirmPassword && password !== confirmPassword) {
      showToast('Passwords do not match', 'error');
      return;
    }
    const res = await signup({
      username: username || 'New User',
      phone,
      password,
      campaignCode,
    });
    if (res.success) {
      showToast(res.message || 'Registration successful! Welcome to Lotus777', 'success');
      router.push('/');
    } else {
      showToast(res.message || 'Registration failed', 'error');
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-140px)] items-center justify-center p-4">
      <div className="w-full max-w-[420px] overflow-hidden rounded-2xl bg-[#1E8067] p-6 text-white shadow-2xl">
        {/* Header: Back & Secure Badge */}
        <div className="flex items-center justify-between">
          <Link href="/" className="rounded p-1 text-white/90 hover:bg-white/10" aria-label="Go home">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-100">
            <span>Secure 256-Bit SSL</span>
          </div>
        </div>

        {/* Logo */}
        <div className="my-3 flex justify-center">
          <BrandLogo compact className="w-44" />
        </div>

        {/* Signup Form */}
        <form onSubmit={handleSubmit} className="space-y-3">
          {/* Get OTP via */}
          <div>
            <p className="mb-1.5 text-xs font-semibold text-white/95">Get OTP via:</p>
            <div className="grid grid-cols-2 gap-2">
              {/* WhatsApp OTP */}
              <button
                type="button"
                onClick={() => setOtpChannel('whatsapp')}
                className={clsx(
                  'flex h-9 items-center justify-between px-2.5 rounded-lg border text-xs font-semibold transition',
                  otpChannel === 'whatsapp'
                    ? 'border-[#22c55e] bg-white/20 text-white shadow-inner'
                    : 'border-white/20 bg-white/10 text-white/80 hover:bg-white/15'
                )}
              >
                <span className="flex items-center gap-1.5 truncate">
                  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0 fill-[#25D366]" xmlns="http://www.w3.org/2000/svg">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                  </svg>
                  <span className="text-[11px]">WhatsApp OTP</span>
                </span>
                <span
                  className={clsx(
                    'flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border',
                    otpChannel === 'whatsapp'
                      ? 'border-white bg-[#25D366]'
                      : 'border-white/50 bg-transparent'
                  )}
                >
                  {otpChannel === 'whatsapp' && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                </span>
              </button>

              {/* SMS / Text OTP */}
              <button
                type="button"
                onClick={() => setOtpChannel('sms')}
                className={clsx(
                  'flex h-9 items-center justify-between px-2.5 rounded-lg border text-xs font-semibold transition',
                  otpChannel === 'sms'
                    ? 'border-[#22c55e] bg-white/20 text-white shadow-inner'
                    : 'border-white/20 bg-white/10 text-white/80 hover:bg-white/15'
                )}
              >
                <span className="flex items-center gap-1.5 truncate">
                  <MessageCircle className="h-3.5 w-3.5 shrink-0 text-blue-400" />
                  <span className="text-[11px]">SMS / Text OTP</span>
                </span>
                <span
                  className={clsx(
                    'flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border',
                    otpChannel === 'sms'
                      ? 'border-white bg-[#25D366]'
                      : 'border-white/50 bg-transparent'
                  )}
                >
                  {otpChannel === 'sms' && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                </span>
              </button>
            </div>
          </div>

          {/* Phone Number + Get OTP row */}
          <div className="flex h-10 w-full items-center rounded-md bg-white border border-gray-200 overflow-hidden shadow-xs">
            <div className="relative flex items-center border-r border-gray-200 px-2.5">
              <select className="appearance-none bg-transparent pr-4 text-xs font-bold text-gray-800 focus:outline-none cursor-pointer">
                <option value="+91">+91</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-1 h-3 w-3 text-gray-500" />
            </div>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Phone Number"
              className="h-full flex-1 px-3 text-xs font-medium text-gray-900 placeholder:text-gray-400 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => showToast('OTP sent to phone number', 'success')}
              className="mr-1.5 rounded bg-gray-100 hover:bg-gray-200 px-3 py-1.5 text-[11px] font-bold text-gray-600 transition shadow-xs"
            >
              Get OTP
            </button>
          </div>

          {/* Verify OTP row */}
          <div className="flex h-10 w-full items-center rounded-md bg-white border border-gray-200 overflow-hidden shadow-xs">
            <input
              type="text"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              placeholder="Enter OTP"
              className="h-full flex-1 px-3 text-xs font-medium text-gray-900 placeholder:text-gray-400 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => showToast('OTP verified successfully', 'success')}
              className="mr-1.5 rounded bg-gray-100 hover:bg-gray-200 px-3 py-1.5 text-[11px] font-bold text-gray-500 transition shadow-xs"
            >
              Verify OTP
            </button>
          </div>

          {/* Username */}
          <input
            type="text"
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Enter your username"
            className="h-10 w-full rounded-md bg-white px-3 text-xs font-medium text-gray-900 placeholder:text-gray-400 focus:outline-none border border-gray-200 shadow-xs"
          />

          {/* Password */}
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="h-10 w-full rounded-md bg-white px-3 pr-9 text-xs font-medium text-gray-900 placeholder:text-gray-400 focus:outline-none border border-gray-200 shadow-xs"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
              aria-label="Toggle password visibility"
            >
              {showPassword ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
            </button>
          </div>

          {/* Confirm Password */}
          <div className="relative">
            <input
              type={showConfirmPassword ? 'text' : 'password'}
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Enter your confirm password"
              className="h-10 w-full rounded-md bg-white px-3 pr-9 text-xs font-medium text-gray-900 placeholder:text-gray-400 focus:outline-none border border-gray-200 shadow-xs"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
              aria-label="Toggle confirm password visibility"
            >
              {showConfirmPassword ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
            </button>
          </div>

          {/* Campaign Code */}
          <input
            type="text"
            value={campaignCode}
            onChange={(e) => setCampaignCode(e.target.value)}
            placeholder="Enter Campaign Code"
            className="h-10 w-full rounded-md bg-white px-3 text-xs font-medium text-gray-900 placeholder:text-gray-400 focus:outline-none border border-gray-200 shadow-xs"
          />

          {/* Register Button */}
          <button
            type="submit"
            className="h-11 w-full rounded-md bg-[#FACC15] text-xs font-bold text-gray-900 hover:bg-[#EAB308] shadow-sm transition active:scale-[0.99]"
          >
            Register
          </button>

          {/* Send OTP Button */}
          <button
            type="button"
            onClick={() => showToast('OTP sent successfully (demo)', 'success')}
            className="h-11 w-full rounded-md bg-[#3B82F6] text-xs font-bold text-white hover:bg-[#2563EB] shadow-sm transition active:scale-[0.99]"
          >
            Send OTP
          </button>

          {/* Already have account */}
          <p className="text-center text-xs text-white pt-1">
            Already have account?{' '}
            <Link
              href="/login"
              className="font-bold underline text-white hover:text-yellow-300 transition"
            >
              Sign in
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}

export default function SignupPage() {
  return (
    <Suspense fallback={<div className="flex h-64 items-center justify-center text-gray-500">Loading...</div>}>
      <SignupForm />
    </Suspense>
  );
}
