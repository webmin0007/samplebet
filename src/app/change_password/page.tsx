'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronLeft, Eye, EyeOff, Lock } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';

export default function ChangePasswordPage() {
  const router = useRouter();
  const { changePassword } = useAuth();
  const { showToast } = useToast();

  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!oldPassword || !newPassword || !confirmPassword) {
      showToast('Please fill all password fields', 'error');
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast('New passwords do not match', 'error');
      return;
    }
    const res = await changePassword(oldPassword, newPassword);
    if (res.success) {
      showToast(res.message || 'Password changed successfully', 'success');
      router.push('/');
    } else {
      showToast(res.message || 'Password update failed', 'error');
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-140px)] items-center justify-center p-4">
      <div className="w-full max-w-[380px] rounded-xl bg-white p-6 shadow-xl border border-gray-100">
        <div className="mb-5 flex items-center justify-between">
          <button
            type="button"
            onClick={() => router.back()}
            className="flex h-7 w-7 items-center justify-center rounded-full bg-red-50 text-gray-700 hover:bg-red-100"
            aria-label="Go back"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <h1 className="text-sm font-bold text-gray-900">Change Password</h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-gray-800">Old Password</label>
            <div className="relative flex h-10 items-center rounded bg-gray-100 px-3">
              <Lock className="mr-2.5 h-3.5 w-3.5 text-gray-800" />
              <input
                type={showOld ? 'text' : 'password'}
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                placeholder="Enter your password"
                className="h-full flex-1 bg-transparent text-xs text-gray-800 placeholder:text-gray-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowOld(!showOld)}
                className="ml-2 text-gray-600"
              >
                {showOld ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-gray-800">New Password</label>
            <div className="relative flex h-10 items-center rounded bg-gray-200/80 px-3">
              <Lock className="mr-2.5 h-3.5 w-3.5 text-red-700" />
              <input
                type={showNew ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter your password"
                className="h-full flex-1 bg-transparent text-xs text-gray-800 placeholder:text-gray-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowNew(!showNew)}
                className="ml-2 text-gray-600"
              >
                {showNew ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-gray-800">New Password</label>
            <div className="relative flex h-10 items-center rounded bg-gray-200/80 px-3">
              <Lock className="mr-2.5 h-3.5 w-3.5 text-red-700" />
              <input
                type={showConfirm ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Enter your password"
                className="h-full flex-1 bg-transparent text-xs text-gray-800 placeholder:text-gray-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                className="ml-2 text-gray-600"
              >
                {showConfirm ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => router.back()}
              className="h-10 rounded border border-gray-300 bg-white text-xs font-semibold text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-10 rounded-[4px] bg-[#1a3da6] text-xs font-bold uppercase text-white hover:bg-[#0f2462]"
            >
              Submit
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
