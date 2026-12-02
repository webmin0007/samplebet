'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import clsx from 'clsx';
import { useWallet } from '@/context/WalletContext';
import { useToast } from '@/context/ToastContext';

export default function WithdrawPage() {
  const { balance, saveWithdrawalAccount } = useWallet();
  const { showToast } = useToast();
  const [method, setMethod] = useState<'BANK' | 'CRYPTO'>('BANK');
  const [provider, setProvider] = useState('Option 1');
  const [showAddForm, setShowAddForm] = useState(true);

  // Bank fields
  const [accountNumber, setAccountNumber] = useState('');
  const [holderName, setHolderName] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [bankName, setBankName] = useState('');
  const [branchName, setBranchName] = useState('');
  const [ifscCode, setIfscCode] = useState('');

  // Crypto fields
  const [cryptoCurrency, setCryptoCurrency] = useState('');
  const [walletAddress, setWalletAddress] = useState('');

  const [otp, setOtp] = useState('');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveWithdrawalAccount({
      method,
      providerOption: provider,
      displayName,
      accountNumber,
      holderName,
      bankName,
      branchName,
      ifscCode,
      cryptoCurrency,
      walletAddress,
    });
  };

  return (
    <div className="p-2.5 lg:p-4">
      <div className="overflow-hidden rounded border border-gray-200 bg-white shadow-sm">
        {/* Dark Slate Header */}
        <div className="bg-[#0f2462] px-4 py-2 text-xs font-bold uppercase text-white">
          Cashable Amount: {balance.toLocaleString('en-IN')}
        </div>

        <div className="p-4">
          {/* Method Tabs */}
          <div className="mb-4 flex items-center gap-3">
            {(['BANK', 'CRYPTO'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMethod(m)}
                className={clsx(
                  'h-9 min-w-[100px] rounded border px-5 text-xs font-bold shadow-xs transition',
                  method === m
                    ? 'border-[#0f2462] bg-white text-[#0f2462] ring-1 ring-[#0f2462]'
                    : 'border-gray-300 bg-white text-gray-600 hover:bg-gray-50'
                )}
              >
                {m}
              </button>
            ))}
          </div>

          {/* Select Provider */}
          <div className="mb-4 max-w-md">
            <label className="mb-1.5 block text-xs font-semibold text-gray-800">
              Select Provider
            </label>
            <select
              value={provider}
              onChange={(e) => setProvider(e.target.value)}
              className="h-9 w-full rounded border border-gray-300 bg-white px-3 text-xs text-gray-800 focus:border-[#0f2462] focus:outline-none"
            >
              <option value="Option 1">Option 1</option>
              <option value="Option 2">Option 2</option>
            </select>
          </div>

          {/* Select Payment Option */}
          <div className="mb-5">
            <label className="mb-2 block text-xs font-semibold text-gray-800">
              Select Payment Option:
            </label>
            <div className="flex items-center gap-3">
              <span className="text-xs text-gray-600">No accounts found</span>
              <button
                type="button"
                onClick={() => setShowAddForm(true)}
                className="flex h-36 w-28 flex-col items-center justify-center rounded-lg border border-dashed border-gray-300 bg-gray-50/50 p-2 text-center transition hover:border-gray-400 hover:bg-gray-50"
              >
                <Plus className="mb-2 h-4 w-4 text-gray-700" />
                <span className="text-xs font-medium text-gray-800">Add New Account</span>
              </button>
            </div>
          </div>

          {showAddForm && (
            <form onSubmit={handleSave} className="max-w-lg space-y-3">
              {method === 'BANK' ? (
                <>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-gray-800">Account Number</label>
                    <input
                      type="text"
                      value={accountNumber}
                      onChange={(e) => setAccountNumber(e.target.value)}
                      placeholder="Enter Account Number"
                      className="h-9 w-full rounded border border-gray-200 px-3 text-xs text-gray-800 placeholder:text-gray-400 focus:border-[#0f2462] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-gray-800">Account Holder Name</label>
                    <input
                      type="text"
                      value={holderName}
                      onChange={(e) => setHolderName(e.target.value)}
                      placeholder="Enter Account Holder Name"
                      className="h-9 w-full rounded border border-gray-200 px-3 text-xs text-gray-800 placeholder:text-gray-400 focus:border-[#0f2462] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-gray-800">Display Name</label>
                    <input
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="Enter Display Name"
                      className="h-9 w-full rounded border border-gray-200 px-3 text-xs text-gray-800 placeholder:text-gray-400 focus:border-[#0f2462] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-gray-800">Bank Name</label>
                    <input
                      type="text"
                      value={bankName}
                      onChange={(e) => setBankName(e.target.value)}
                      placeholder="Enter Bank Name"
                      className="h-9 w-full rounded border border-gray-200 px-3 text-xs text-gray-800 placeholder:text-gray-400 focus:border-[#0f2462] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-gray-800">Branch Name</label>
                    <input
                      type="text"
                      value={branchName}
                      onChange={(e) => setBranchName(e.target.value)}
                      placeholder="Enter Branch Name"
                      className="h-9 w-full rounded border border-gray-200 px-3 text-xs text-gray-800 placeholder:text-gray-400 focus:border-[#0f2462] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-gray-800">Ifsc Code</label>
                    <input
                      type="text"
                      value={ifscCode}
                      onChange={(e) => setIfscCode(e.target.value)}
                      placeholder="Enter IFSC Code"
                      className="h-9 w-full rounded border border-gray-200 px-3 text-xs text-gray-800 placeholder:text-gray-400 focus:border-[#0f2462] focus:outline-none"
                    />
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-gray-800">Select Currency</label>
                    <select
                      value={cryptoCurrency}
                      onChange={(e) => setCryptoCurrency(e.target.value)}
                      className="h-9 w-full rounded border border-blue-500 bg-white px-3 text-xs text-gray-800 focus:outline-none"
                    >
                      <option value="">Select a crypto</option>
                      <option value="USDT-TRC20">USDT (TRC20)</option>
                      <option value="USDT-ERC20">USDT (ERC20)</option>
                      <option value="BTC">Bitcoin (BTC)</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-gray-800">Wallet address</label>
                    <input
                      type="text"
                      value={walletAddress}
                      onChange={(e) => setWalletAddress(e.target.value)}
                      placeholder="Enter Wallet Address"
                      className="h-9 w-full rounded border border-gray-200 px-3 text-xs text-gray-800 placeholder:text-gray-400 focus:border-[#0f2462] focus:outline-none"
                    />
                  </div>
                </>
              )}

              {/* OTP Row */}
              <div>
                <label className="mb-1 block text-xs font-bold text-gray-800">OTP</label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="OTP"
                    className="h-9 w-56 rounded border border-gray-200 px-3 text-xs text-gray-800 placeholder:text-gray-400 focus:border-[#0f2462] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => showToast('OTP sent to registered phone (demo)', 'success')}
                    className="h-9 rounded-[4px] bg-[#1a3da6] px-4 text-xs font-bold uppercase text-white transition hover:bg-[#0f2462]"
                  >
                    Send OTP
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="mt-2 h-10 w-full rounded bg-[#64748B] text-xs font-bold text-white transition hover:bg-[#475569]"
              >
                Save Changes
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
