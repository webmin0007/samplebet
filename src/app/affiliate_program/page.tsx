'use client';

import { useState } from 'react';
import { X } from 'lucide-react';
import clsx from 'clsx';
import { useToast } from '@/context/ToastContext';

type AffiliateTab = 'Campaigns' | 'Commission' | 'Funds' | 'FTD Report';

export default function AffiliateProgramPage() {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<AffiliateTab>('Campaigns');
  const [modalOpen, setModalOpen] = useState(false);
  const [campaignName, setCampaignName] = useState('');
  const [campaignId, setCampaignId] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!campaignName.trim() || !campaignId.trim()) {
      showToast('Please enter Campaign Name and Campaign ID', 'error');
      return;
    }
    showToast(`Campaign "${campaignName.trim()}" created (demo)`, 'success');
    setModalOpen(false);
    setCampaignName('');
    setCampaignId('');
  };

  return (
    <div className="p-2.5 lg:p-4">
      <div className="overflow-hidden rounded border border-gray-200 bg-white shadow-sm">
        <div className="bg-[#0f2462] px-4 py-2.5 text-sm font-bold text-white uppercase">
          Affiliate Program
        </div>

        <div className="p-4">
          {/* Tabs */}
          <div className="mb-4 flex flex-wrap gap-3">
            {(['Campaigns', 'Commission', 'Funds', 'FTD Report'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={clsx(
                  'h-9 rounded-md px-5 text-xs font-semibold shadow-2xs transition',
                  activeTab === tab
                    ? 'bg-[#0f2462] text-white'
                    : 'border border-gray-200 bg-gray-100 text-gray-700 hover:bg-gray-200'
                )}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Content Box */}
          <div className="flex flex-col items-center justify-center rounded-lg border border-gray-200 bg-gray-50/70 py-10 text-center">
            <p className="text-xs font-bold text-gray-800">The affiliate is not active.</p>
            <p className="mt-1 text-[11px] text-gray-500">
              The affiliate is not active. Please create new.
            </p>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="mt-3 rounded bg-[#3B82F6] px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#2563EB]"
            >
              Add New
            </button>
          </div>
        </div>
      </div>

      {/* Add Affiliate / Create Campaign Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
        >
          <div className="w-full max-w-[400px] rounded-lg bg-white p-5 shadow-2xl">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold text-gray-900">Add Affiliate</h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded p-1 text-gray-500 hover:bg-gray-100"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mb-4 text-center">
              <h3 className="text-base font-bold text-gray-900">Create Campaign</h3>
              <p className="text-[11px] text-gray-500">Fill in the details to create a new campaign</p>
            </div>

            <form onSubmit={handleCreate} className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-gray-700">Campaign name</label>
                <input
                  type="text"
                  value={campaignName}
                  onChange={(e) => setCampaignName(e.target.value)}
                  placeholder="Enter campaign ID"
                  className="h-9 w-full rounded border border-gray-200 px-3 text-xs text-gray-800 placeholder:text-gray-400 focus:border-[#0f2462] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-gray-700">Campaign ID</label>
                <input
                  type="text"
                  value={campaignId}
                  onChange={(e) => setCampaignId(e.target.value)}
                  placeholder="Enter campaign ID"
                  className="h-9 w-full rounded border border-gray-200 px-3 text-xs text-gray-800 placeholder:text-gray-400 focus:border-[#0f2462] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-gray-700">Referral Link</label>
                <input
                  type="text"
                  readOnly
                  value={`reddy66.io/register?campaignId=${campaignId}`}
                  className="h-9 w-full rounded border border-gray-200 bg-gray-100 px-3 text-xs text-gray-600 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setCampaignName('');
                    setCampaignId('');
                  }}
                  className="rounded bg-gray-200 px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-300"
                >
                  Reset
                </button>
                <button
                  type="submit"
                  className={clsx(
                    'rounded px-4 py-2 text-xs font-semibold text-white transition',
                    campaignName && campaignId
                      ? 'bg-[#1a3da6] hover:bg-[#0f2462]'
                      : 'bg-gray-200 text-gray-400'
                  )}
                >
                  Create Campaign
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
