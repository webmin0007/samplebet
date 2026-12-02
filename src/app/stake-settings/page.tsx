'use client';

import { useState } from 'react';
import { useWallet } from '@/context/WalletContext';
import { useToast } from '@/context/ToastContext';

export default function StakeSettingsPage() {
  const { stakePresets, updateStakePresets } = useWallet();
  const { showToast } = useToast();
  const [stakes, setStakes] = useState(() =>
    stakePresets.map((s) => ({ label: s.label, value: String(s.value) }))
  );

  const updateRow = (index: number, field: 'label' | 'value', val: string) => {
    setStakes((prev) =>
      prev.map((row, i) => (i === index ? { ...row, [field]: val } : row))
    );
  };

  return (
    <div className="p-2.5 lg:p-4">
      <div className="overflow-hidden rounded border border-gray-200 bg-white shadow-sm">
        <div className="bg-[#0f2462] px-4 py-2.5 text-sm font-bold text-white uppercase">
          Stake Settings
        </div>

        <div className="mx-auto max-w-md p-6">
          <div className="mb-3 grid grid-cols-2 gap-3 text-xs font-semibold text-gray-800">
            <div>Price Label</div>
            <div>Price Value</div>
          </div>

          <div className="space-y-3">
            {stakes.map((row, i) => (
              <div key={i} className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={row.label}
                  onChange={(e) => updateRow(i, 'label', e.target.value)}
                  className="h-9 rounded-[4px] border border-gray-300 px-3 text-xs text-gray-800 focus:border-[#0f2462] focus:outline-none"
                />
                <input
                  type="text"
                  value={row.value}
                  onChange={(e) => updateRow(i, 'value', e.target.value)}
                  className="h-9 rounded-[4px] border border-gray-300 px-3 text-xs text-gray-800 focus:border-[#0f2462] focus:outline-none"
                />
              </div>
            ))}
          </div>

          <div className="mt-5 flex justify-center">
            <button
              type="button"
              onClick={async () => {
                await updateStakePresets(
                  stakes.map((s) => ({
                    label: s.label,
                    value: Number(s.value.replace(/,/g, '')) || 100,
                  }))
                );
                showToast('Stake settings updated', 'success');
              }}
              className="h-9 rounded-[4px] bg-[#1a3da6] px-6 text-xs font-bold text-white shadow-sm transition hover:bg-[#0f2462]"
            >
              Update
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
