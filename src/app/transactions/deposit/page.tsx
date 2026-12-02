'use client';

import { useState } from 'react';
import clsx from 'clsx';
import { useWallet } from '@/context/WalletContext';
import { useToast } from '@/context/ToastContext';

type DepositMethod = 'UPI' | 'BANK' | 'CRYPTO' | 'WHATSAPP DEPOSIT';

const QUICK_AMOUNTS = [500, 1000, 5000, 10000, 25000, 50000, 100000, 500000, 1000000];

export default function DepositPage() {
  const { submitDeposit } = useWallet();
  const { showToast } = useToast();
  const [method, setMethod] = useState<DepositMethod>('BANK');
  const [option, setOption] = useState<'Option 1' | 'Option 2' | 'Option 3'>('Option 1');
  const [amount, setAmount] = useState('');

  const handleAddAmount = (val: number) => {
    const current = Number(amount) || 0;
    setAmount(String(current + val));
  };

  const handleNext = async () => {
    const num = Number(amount);
    const ok = await submitDeposit({
      amount: num,
      method,
      providerOption: option,
    });
    if (ok) {
      setAmount('');
    }
  };

  return (
    <div className="p-3 lg:p-5 space-y-3">
      {/* Top Method Selector Card */}
      <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          {(['UPI', 'BANK', 'CRYPTO'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMethod(m)}
              className={clsx(
                'h-9 rounded px-4 text-xs font-bold shadow-xs transition',
                method === m
                  ? 'bg-[#0F172A] text-white'
                  : 'border border-gray-300 bg-white text-gray-800 hover:bg-gray-50'
              )}
            >
              {m}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              setMethod('WHATSAPP DEPOSIT');
              showToast('Opening WhatsApp Deposit Support (demo)', 'success');
            }}
            className="h-9 rounded-[4px] bg-[#008000] px-4 text-xs font-bold uppercase text-white shadow-xs transition hover:bg-[#006600]"
          >
            WHATSAPP DEPOSIT
          </button>
        </div>
        <p className="mt-2.5 text-[11px] text-gray-400">
          Disclaimer: For faster and more reliable payments, please use the bank transfer option.
        </p>
      </div>

      {/* Main Deposit Card */}
      <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
        {/* Options */}
        <div className="mb-4 flex items-center gap-2">
          {(['Option 1', 'Option 2', 'Option 3'] as const).map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => setOption(opt)}
              className={clsx(
                'h-8 rounded-md px-3.5 text-xs font-semibold transition',
                option === opt
                  ? 'bg-[#0f2462] text-white shadow-xs'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              )}
            >
              {opt}
            </button>
          ))}
        </div>

        {/* Amount Input */}
        <div className="mb-3">
          <label className="mb-1.5 block text-xs font-bold text-gray-800">Amount*</label>
          <div className="flex h-10 items-center rounded border border-gray-200 bg-white px-3">
            <span className="mr-1.5 text-xs text-gray-400">₹</span>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Enter Amount"
              className="h-full flex-1 text-xs text-gray-800 placeholder:text-gray-400 focus:outline-none"
            />
            <span className="ml-2 text-xs font-bold text-gray-800">INR</span>
          </div>
          <button
            type="button"
            onClick={() => setAmount('')}
            className="mt-1 text-[11px] font-medium text-blue-600 hover:underline"
          >
            Clear
          </button>
        </div>

        {/* Quick Amount Grid */}
        <div className="grid grid-cols-3 gap-2 mb-3">
          {QUICK_AMOUNTS.map((val) => (
            <button
              key={val}
              type="button"
              onClick={() => handleAddAmount(val)}
              className="h-8 rounded-[4px] bg-[#1a3da6] text-xs font-semibold text-white transition hover:bg-[#0f2462]"
            >
              +{val}
            </button>
          ))}
        </div>

        <p className="mb-3 text-[11px] text-gray-500">
          Note: Please allow 30 mins for the deposit amount to be credited. In case of further delay, contact customer support.
        </p>

        <button
          type="button"
          onClick={handleNext}
          className={clsx(
            'h-10 w-full rounded text-xs font-bold text-white transition',
            Number(amount) > 0
              ? 'bg-[#22A849] hover:bg-[#1B8A3B]'
              : 'bg-[#8FD1A2] hover:bg-[#76C48D]'
          )}
        >
          Next
        </button>
      </div>
    </div>
  );
}
