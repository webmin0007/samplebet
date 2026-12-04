'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, X } from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';

export function RegisterForm() {
  const router = useRouter();
  const { signup } = useAuth();
  const { showToast } = useToast();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [campaignCode, setCampaignCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    // Normalize phone: strip +91 or leading 0, keep 10 digits
    const rawPhone = phone.trim().replace(/^\+91/, '').replace(/^0/, '');
    if (rawPhone && !/^\d{10}$/.test(rawPhone)) {
      showToast('Mobile number must be 10 digits', 'error');
      return;
    }
    if (password.length < 8) {
      showToast('Password must be at least 8 characters', 'error');
      return;
    }
    if (password !== confirmPassword) {
      showToast('Passwords do not match', 'error');
      return;
    }

    setSubmitting(true);
    const res = await signup({
      username: username.trim(),
      email: email.trim(),
      phone: rawPhone,
      password,
      campaignCode,
    });
    setSubmitting(false);

    if (res.success) {
      showToast(res.message || 'Registration successful!', 'success');
      router.push(res.needsVerification ? '/login' : '/');
    } else {
      showToast(res.message || 'Registration failed', 'error');
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-[#1a3da6] to-[#0f2462] px-4 py-8">
      <div className="mb-4 flex justify-center">
        <BrandLogo className="w-[155px]" />
      </div>

      <div className="relative w-full max-w-[360px] rounded-md bg-white p-5 text-[#212529] shadow-2xl">
        <Link
          href="/"
          className="absolute right-3 top-3 text-gray-500 hover:text-black"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </Link>

        <h1 className="mb-1 text-center text-lg font-black uppercase text-[#0f2462]">SIGN UP</h1>
        <p className="mb-3 text-center text-[10px] text-gray-500">
          You can login later with your username, email, or mobile number
        </p>

        <form onSubmit={handleSubmit} className="space-y-2.5">
          <div>
            <label htmlFor="reg-username" className="sr-only">Username</label>
            <input
              id="reg-username"
              name="username"
              type="text"
              required
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Username"
              className="h-9 w-full rounded border border-[#dee2e6] bg-[#f8f9fa] px-3 text-xs font-semibold text-[#212529] focus:border-[#1a3da6] focus:outline-none"
            />
            <p className="mt-0.5 text-[10px] text-gray-400">Used to login — choose carefully</p>
          </div>

          <div>
            <label htmlFor="reg-email" className="sr-only">Email address</label>
            <input
              id="reg-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              className="h-9 w-full rounded border border-[#dee2e6] bg-[#f8f9fa] px-3 text-xs font-semibold text-[#212529] focus:border-[#1a3da6] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="reg-phone" className="sr-only">Mobile Number</label>
            <input
              id="reg-phone"
              name="phone"
              type="tel"
              required
              autoComplete="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Mobile Number (10 digits)"
              maxLength={13}
              className="h-9 w-full rounded border border-[#dee2e6] bg-[#f8f9fa] px-3 text-xs font-semibold text-[#212529] focus:border-[#1a3da6] focus:outline-none"
            />
            <p className="mt-0.5 text-[10px] text-gray-400">Used to login — 10-digit Indian mobile</p>
          </div>

          <div className="relative">
            <label htmlFor="reg-password" className="sr-only">Password</label>
            <input
              id="reg-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              required
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password (min 8 characters)"
              className="h-9 w-full rounded border border-[#dee2e6] bg-[#f8f9fa] px-3 pr-9 text-xs font-semibold text-[#212529] focus:border-[#1a3da6] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500"
              aria-label="Toggle password"
            >
              {showPassword ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
            </button>
          </div>

          <div className="relative">
            <label htmlFor="reg-confirm-password" className="sr-only">Confirm Password</label>
            <input
              id="reg-confirm-password"
              name="confirmPassword"
              type={showConfirmPassword ? 'text' : 'password'}
              required
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm Password"
              className="h-9 w-full rounded border border-[#dee2e6] bg-[#f8f9fa] px-3 pr-9 text-xs font-semibold text-[#212529] focus:border-[#1a3da6] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500"
              aria-label="Toggle confirm password"
            >
              {showConfirmPassword ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
            </button>
          </div>

          <div>
            <label htmlFor="reg-campaign" className="sr-only">Referral or Campaign Code</label>
            <input
              id="reg-campaign"
              name="campaignCode"
              type="text"
              value={campaignCode}
              onChange={(e) => setCampaignCode(e.target.value)}
              placeholder="Referral / Campaign Code (Optional)"
              className="h-9 w-full rounded border border-[#dee2e6] bg-[#f8f9fa] px-3 text-xs font-semibold text-[#212529] focus:border-[#1a3da6] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="h-10 w-full rounded bg-[#1a3da6] text-xs font-black uppercase text-white transition hover:bg-[#0f2462] disabled:opacity-60"
          >
            {submitting ? 'Creating account...' : 'Sign Up'}
          </button>

          <p className="pt-1 text-center text-xs font-semibold text-[#343a40]">
            Already have an account?{' '}
            <Link href="/login" className="font-black text-[#1a3da6] hover:underline">
              Login
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
