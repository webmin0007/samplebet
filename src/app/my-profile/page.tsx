'use client';

import { Suspense, useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { Eye, EyeOff, KeyRound, Lock, User } from 'lucide-react';
import clsx from 'clsx';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';

type ProfileTab = 'personal' | 'password' | '2fa';

function MyProfileContent() {
  const searchParams = useSearchParams();
  const initialTab = searchParams?.get('tab') === '2fa' ? '2fa' : 'personal';
  const { user, updateProfile, changePassword } = useAuth();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<ProfileTab>(initialTab);

  useEffect(() => {
    if (searchParams?.get('tab') === '2fa') {
      setActiveTab('2fa');
    }
  }, [searchParams]);

  // Personal Info state
  const [username, setUsername] = useState(user.username || user.name || 'reddy66');
  const [fullName, setFullName] = useState(user.name || 'Reddy Player');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState(user.phone || '918877009912');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [pinCode, setPinCode] = useState('');

  // Change Password state
  const [oldPwd, setOldPwd] = useState('••••••••••••••');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  return (
    <div className="p-2.5 lg:p-4">
      <div className="grid grid-cols-1 gap-4 rounded-lg border border-gray-200 bg-white p-4 shadow-sm md:grid-cols-[240px_1fr]">
        {/* Left Account Settings Menu */}
        <div className="border-b border-gray-100 pb-4 md:border-b-0 md:border-r md:pb-0 md:pr-4">
          <h1 className="mb-4 text-sm font-bold text-gray-900">Account Settings</h1>
          <div className="space-y-1.5">
            <button
              type="button"
              onClick={() => setActiveTab('personal')}
              className={clsx(
                'flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-xs font-semibold transition',
                activeTab === 'personal'
                  ? 'bg-blue-50 text-blue-600'
                  : 'text-gray-700 hover:bg-gray-50'
              )}
            >
              <User className="h-4 w-4" />
              <span>Personal Information</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('password')}
              className={clsx(
                'flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-xs font-semibold transition',
                activeTab === 'password'
                  ? 'bg-blue-50 text-blue-600'
                  : 'text-gray-700 hover:bg-gray-50'
              )}
            >
              <KeyRound className="h-4 w-4" />
              <span>Change Password</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('2fa')}
              className={clsx(
                'flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-xs font-semibold transition',
                activeTab === '2fa'
                  ? 'bg-blue-50 text-blue-600'
                  : 'text-gray-700 hover:bg-gray-50'
              )}
            >
              <Lock className="h-4 w-4" />
              <span>Two-Factor Authentication</span>
            </button>
          </div>
        </div>

        {/* Right Tab Content */}
        <div className="min-w-0">
          {activeTab === 'personal' && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const res = await updateProfile({
                  fullName,
                  email,
                  phone,
                  address,
                  city,
                  pinCode,
                });
                showToast(res.message || 'Personal information saved', res.success ? 'success' : 'error');
              }}
              className="space-y-4"
            >
              {[
                { label: 'User Name', val: username, setter: setUsername, ph: 'Enter' },
                { label: 'Full Name', val: fullName, setter: setFullName, ph: 'Enter' },
                { label: 'Email Address', val: email, setter: setEmail, ph: 'Enter' },
                { label: 'Phone Number', val: phone, setter: setPhone, ph: 'Enter' },
                { label: 'Address', val: address, setter: setAddress, ph: 'Enter' },
                { label: 'City', val: city, setter: setCity, ph: 'Enter' },
                { label: 'Pin Code', val: pinCode, setter: setPinCode, ph: 'Enter' },
              ].map((field) => (
                <div key={field.label} className="relative pt-2">
                  <span className="absolute left-3 top-0 z-10 rounded-[3px] bg-[#0f2462] px-2.5 py-0.5 text-[10px] font-bold uppercase text-white">
                    {field.label}
                  </span>
                  <input
                    type="text"
                    value={field.val}
                    onChange={(e) => field.setter(e.target.value)}
                    placeholder={field.ph}
                    className="h-9 w-full rounded-[4px] border border-gray-300 bg-white px-3 pt-1 text-xs text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-[#0f2462]"
                  />
                </div>
              ))}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setEmail('');
                    setAddress('');
                    setCity('');
                    setPinCode('');
                    showToast('Fields reset', 'success');
                  }}
                  className="h-9 rounded bg-gray-500 px-5 text-xs font-bold text-white hover:bg-gray-600"
                >
                  Reset
                </button>
                <button
                  type="submit"
                  className="h-9 rounded-[4px] bg-[#1a3da6] px-5 text-xs font-bold uppercase text-white hover:bg-[#0f2462]"
                >
                  Save
                </button>
              </div>
            </form>
          )}

          {activeTab === 'password' && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!newPwd || newPwd !== confirmPwd) {
                  showToast('Passwords do not match', 'error');
                  return;
                }
                const res = await changePassword(oldPwd, newPwd);
                showToast(res.message || 'Password updated successfully', res.success ? 'success' : 'error');
              }}
              className="space-y-4 pt-2"
            >
              <div className="relative pt-2">
                <span className="absolute left-3 top-0 z-10 rounded-[3px] bg-[#0f2462] px-2.5 py-0.5 text-[10px] font-bold uppercase text-white">
                  Old Password
                </span>
                <input
                  type={showOld ? 'text' : 'password'}
                  value={oldPwd}
                  onChange={(e) => setOldPwd(e.target.value)}
                  className="h-9 w-full rounded-full bg-blue-50 px-4 pr-10 pt-1 text-xs text-gray-900 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowOld(!showOld)}
                  className="absolute right-3.5 top-4 text-gray-500"
                >
                  {showOld ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                </button>
              </div>

              <div className="relative pt-2">
                <span className="absolute left-3 top-0 z-10 rounded-[3px] bg-[#0f2462] px-2.5 py-0.5 text-[10px] font-bold uppercase text-white">
                  New Password
                </span>
                <input
                  type={showNew ? 'text' : 'password'}
                  value={newPwd}
                  onChange={(e) => setNewPwd(e.target.value)}
                  placeholder="Enter"
                  className="h-9 w-full rounded-[4px] border border-gray-300 bg-white px-3 pr-10 pt-1 text-xs text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-[#0f2462]"
                />
                <button
                  type="button"
                  onClick={() => setShowNew(!showNew)}
                  className="absolute right-3.5 top-4 text-gray-400"
                >
                  {showNew ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                </button>
              </div>

              <div className="relative pt-2">
                <span className="absolute left-3 top-0 z-10 rounded-[3px] bg-[#0f2462] px-2.5 py-0.5 text-[10px] font-bold uppercase text-white">
                  Confirm Password
                </span>
                <input
                  type={showConfirm ? 'text' : 'password'}
                  value={confirmPwd}
                  onChange={(e) => setConfirmPwd(e.target.value)}
                  placeholder="Enter"
                  className="h-9 w-full rounded-[4px] border border-gray-300 bg-white px-3 pr-10 pt-1 text-xs text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-[#0f2462]"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="absolute right-3.5 top-4 text-gray-400"
                >
                  {showConfirm ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                </button>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="h-10 rounded-[4px] bg-[#1a3da6] px-5 text-xs font-bold uppercase text-white shadow-sm hover:bg-[#0f2462]"
                >
                  Update Password
                </button>
              </div>
            </form>
          )}

          {activeTab === '2fa' && (
            <div>
              <h2 className="text-base font-bold text-gray-900">Two-Factor Authentication Setup</h2>
              <p className="mt-0.5 text-xs text-gray-500">
                Secure your account with an additional layer of protection
              </p>

              <div className="mt-4 rounded-lg border border-gray-100 bg-white p-6 shadow-xs">
                <div className="mx-auto max-w-md text-center">
                  <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                    <Lock className="h-5 w-5" />
                  </div>
                  <h3 className="text-sm font-bold text-gray-900">Enable Two-Factor Authentication</h3>
                  <p className="mt-1 text-xs text-gray-500">
                    Add an extra layer of security to your account with 2FA.
                  </p>

                  <div className="mt-5 space-y-2.5 text-left text-xs text-gray-600">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-100 text-[10px] font-bold text-blue-600">
                        1
                      </span>
                      <span>Download an authenticator app like Google Authenticator or Authy</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-100 text-[10px] font-bold text-blue-600">
                        2
                      </span>
                      <span>Scan the QR code that will be generated</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-100 text-[10px] font-bold text-blue-600">
                        3
                      </span>
                      <span>Enter the 6-digit code to complete setup</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => showToast('2FA setup wizard initiated (demo)', 'success')}
                    className="mt-6 h-10 w-full rounded-md bg-[#2563EB] text-xs font-bold text-white shadow-sm transition hover:bg-[#1D4ED8]"
                  >
                    Setup 2FA
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function MyProfilePage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs text-gray-500">Loading profile...</div>}>
      <MyProfileContent />
    </Suspense>
  );
}
