'use client';

import { useState } from 'react';
import Link from 'next/link';
import { X } from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';

export default function ForgotPasswordPage() {
  const { requestPasswordReset } = useAuth();
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    const res = await requestPasswordReset(email);
    setSubmitting(false);
    if (res.success) {
      setSubmitted(true);
      showToast(res.message || 'Reset link sent', 'success');
    } else {
      showToast(res.message || 'Unable to send reset link', 'error');
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-[#1a3da6] to-[#0f2462] px-4 py-8">
      <div className="mb-4 flex justify-center">
        <BrandLogo className="w-[155px]" />
      </div>

      <div className="relative w-full max-w-[330px] rounded-md bg-white p-5 text-[#212529] shadow-2xl">
        <Link
          href="/login"
          className="absolute right-3 top-3 text-gray-500 hover:text-black"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </Link>

        <h1 className="mb-4 text-center text-base font-black uppercase text-[#0f2462]">
          FORGOT PASSWORD
        </h1>

        {submitted ? (
          <div className="space-y-3 text-center">
            <p className="text-xs font-semibold text-[#343a40]">
              If an account exists for <strong>{email}</strong>, we&apos;ve sent a password reset
              link. Check your inbox and follow the instructions to choose a new password.
            </p>
            <Link
              href="/login"
              className="inline-block h-10 w-full rounded bg-[#1a3da6] pt-3 text-center text-xs font-black uppercase text-white hover:bg-[#0f2462]"
            >
              Back to Login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <p className="text-xs text-gray-600">
              Enter the email address associated with your account. We&apos;ll send you a link to
              reset your password.
            </p>

            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              className="h-10 w-full rounded border border-[#dee2e6] bg-[#f8f9fa] px-3 text-xs font-semibold text-[#212529] focus:border-[#1a3da6] focus:outline-none"
            />

            <button
              type="submit"
              disabled={submitting}
              className="h-10 w-full rounded bg-[#1a3da6] text-xs font-black uppercase text-white transition hover:bg-[#0f2462] disabled:opacity-60"
            >
              {submitting ? 'Sending...' : 'Send Reset Link'}
            </button>

            <p className="text-center text-xs font-semibold text-[#343a40]">
              Remembered password?{' '}
              <Link href="/login" className="font-black text-[#1a3da6] hover:underline">
                Back to Login
              </Link>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
