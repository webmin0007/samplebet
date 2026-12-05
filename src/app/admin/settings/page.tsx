'use client';

import { useState } from 'react';
import clsx from 'clsx';
import { Save, Globe, Shield, Percent, Bell, Lock } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';

type SettingsTab = 'general' | 'commission' | 'limits' | 'security' | 'notifications';

const TABS: { key: SettingsTab; label: string; icon: typeof Globe }[] = [
  { key: 'general', label: 'General', icon: Globe },
  { key: 'commission', label: 'Commission', icon: Percent },
  { key: 'limits', label: 'Betting Limits', icon: Shield },
  { key: 'security', label: 'Security', icon: Lock },
  { key: 'notifications', label: 'Notifications', icon: Bell },
];

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-8 border-b border-slate-100 py-4 last:border-0">
      <div className="min-w-0 flex-1">
        <div className="text-xs font-bold text-slate-800">{label}</div>
        {hint && <div className="mt-0.5 text-[11px] text-slate-500">{hint}</div>}
      </div>
      <div className="shrink-0 w-56">{children}</div>
    </div>
  );
}

function TextInput({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="h-9 w-full rounded border border-slate-300 bg-white px-3 text-xs focus:border-amber-500 focus:outline-none"
    />
  );
}

function NumberInput({
  value,
  onChange,
  min,
  max,
  prefix,
}: {
  value: string;
  onChange: (v: string) => void;
  min?: number;
  max?: number;
  prefix?: string;
}) {
  return (
    <div className="flex h-9 items-center overflow-hidden rounded border border-slate-300 bg-white">
      {prefix && (
        <span className="border-r border-slate-300 bg-slate-50 px-2.5 text-xs font-bold text-slate-500">
          {prefix}
        </span>
      )}
      <input
        type="number"
        value={value}
        min={min}
        max={max}
        onChange={(e) => onChange(e.target.value)}
        className="h-full flex-1 px-3 text-xs focus:outline-none"
      />
    </div>
  );
}

function Toggle({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!value)}
      className={clsx(
        'relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus:outline-none',
        value ? 'bg-amber-500' : 'bg-slate-200'
      )}
    >
      <span
        className={clsx(
          'inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition-transform',
          value ? 'translate-x-5' : 'translate-x-0'
        )}
      />
    </button>
  );
}

export default function AdminSettingsPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [tab, setTab] = useState<SettingsTab>('general');
  const isSuperAdmin = user.role === 'super_admin';

  // General settings
  const [siteName, setSiteName] = useState('Rudra777');
  const [siteTagline, setSiteTagline] = useState('Bet Smart. Win Big.');
  const [supportEmail, setSupportEmail] = useState('support@reddy66.com');
  const [supportPhone, setSupportPhone] = useState('+91 98765 43210');
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [registrationEnabled, setRegistrationEnabled] = useState(true);

  // Commission defaults
  const [defaultMasterComm, setDefaultMasterComm] = useState('2.5');
  const [defaultAgentComm, setDefaultAgentComm] = useState('1.5');

  // Betting limits
  const [minStake, setMinStake] = useState('10');
  const [maxStake, setMaxStake] = useState('500000');
  const [maxExposure, setMaxExposure] = useState('10000000');
  const [maxOdds, setMaxOdds] = useState('10');
  const [layBettingEnabled, setLayBettingEnabled] = useState(true);
  const [liveBettingEnabled, setLiveBettingEnabled] = useState(true);

  // Security
  const [sessionTimeout, setSessionTimeout] = useState('60');
  const [maxLoginAttempts, setMaxLoginAttempts] = useState('5');
  const [twoFaForAdmins, setTwoFaForAdmins] = useState(false);
  const [ipWhitelistEnabled, setIpWhitelistEnabled] = useState(false);

  // Notifications
  const [emailOnDeposit, setEmailOnDeposit] = useState(true);
  const [emailOnWithdrawal, setEmailOnWithdrawal] = useState(true);
  const [emailOnBetSettled, setEmailOnBetSettled] = useState(false);
  const [slackWebhook, setSlackWebhook] = useState('');

  const handleSave = () => {
    showToast(`${tab.charAt(0).toUpperCase() + tab.slice(1)} settings saved`, 'success');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-black text-slate-900">Platform Settings</h1>
          <p className="text-xs text-slate-500">
            {isSuperAdmin
              ? 'Full platform configuration — super admin only'
              : 'View platform configuration — read-only for admins'}
          </p>
        </div>
        {isSuperAdmin && (
          <button
            onClick={handleSave}
            className="flex items-center gap-1.5 rounded-lg bg-amber-600 px-4 py-2 text-xs font-bold text-white hover:bg-amber-700"
          >
            <Save className="h-4 w-4" />
            Save changes
          </button>
        )}
      </div>

      {!isSuperAdmin && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-800">
          You are viewing settings in read-only mode. Only the super admin can modify platform settings.
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        {/* Tab bar */}
        <div className="flex border-b border-slate-200">
          {TABS.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={clsx(
                'flex items-center gap-1.5 px-4 py-3 text-xs font-bold transition',
                tab === key
                  ? 'border-b-2 border-amber-500 text-amber-700'
                  : 'text-slate-500 hover:text-slate-800'
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          ))}
        </div>

        <div className="p-6">
          {tab === 'general' && (
            <div>
              <Field label="Site Name" hint="Displayed in the browser title and emails.">
                <TextInput value={siteName} onChange={setSiteName} placeholder="Rudra777" />
              </Field>
              <Field label="Site Tagline" hint="Short marketing line shown on the homepage.">
                <TextInput value={siteTagline} onChange={setSiteTagline} />
              </Field>
              <Field label="Support Email" hint="Displayed in footer and notification emails.">
                <TextInput value={supportEmail} onChange={setSupportEmail} />
              </Field>
              <Field label="Support Phone" hint="Shown in the help / contact page.">
                <TextInput value={supportPhone} onChange={setSupportPhone} />
              </Field>
              <Field
                label="Maintenance Mode"
                hint="When on, only admins can log in. Players see a maintenance notice."
              >
                <Toggle value={maintenanceMode} onChange={setMaintenanceMode} />
              </Field>
              <Field
                label="Player Registration"
                hint="Allow new players to self-register. Disable to allow agents-only creation."
              >
                <Toggle value={registrationEnabled} onChange={setRegistrationEnabled} />
              </Field>
            </div>
          )}

          {tab === 'commission' && (
            <div>
              <div className="mb-4 text-xs text-slate-500">
                These are the default commission percentages assigned when a master/agent is created.
                Individual overrides can be set per user.
              </div>
              <Field
                label="Default Master Commission %"
                hint="Commission earned by masters on their agents' turnover."
              >
                <NumberInput value={defaultMasterComm} onChange={setDefaultMasterComm} min={0} max={100} prefix="%" />
              </Field>
              <Field
                label="Default Agent Commission %"
                hint="Commission earned by agents on their players' turnover."
              >
                <NumberInput value={defaultAgentComm} onChange={setDefaultAgentComm} min={0} max={100} prefix="%" />
              </Field>
            </div>
          )}

          {tab === 'limits' && (
            <div>
              <Field label="Minimum stake (₹)" hint="Per bet. Players cannot stake below this.">
                <NumberInput value={minStake} onChange={setMinStake} min={1} prefix="₹" />
              </Field>
              <Field label="Maximum stake (₹)" hint="Per bet. Can be overridden per user by admin.">
                <NumberInput value={maxStake} onChange={setMaxStake} min={1} prefix="₹" />
              </Field>
              <Field
                label="Max liability / exposure (₹)"
                hint="Maximum unhedged exposure a user can hold simultaneously."
              >
                <NumberInput value={maxExposure} onChange={setMaxExposure} min={0} prefix="₹" />
              </Field>
              <Field label="Maximum odds" hint="Lay/back bets above this odds value are rejected.">
                <NumberInput value={maxOdds} onChange={setMaxOdds} min={1.01} />
              </Field>
              <Field label="Lay betting enabled" hint="Allow players to place lay bets in the exchange.">
                <Toggle value={layBettingEnabled} onChange={setLayBettingEnabled} />
              </Field>
              <Field label="Live / in-play betting" hint="Allow bets on live matches.">
                <Toggle value={liveBettingEnabled} onChange={setLiveBettingEnabled} />
              </Field>
            </div>
          )}

          {tab === 'security' && (
            <div>
              <Field
                label="Session timeout (minutes)"
                hint="Inactive sessions are logged out after this duration."
              >
                <NumberInput value={sessionTimeout} onChange={setSessionTimeout} min={5} max={1440} />
              </Field>
              <Field
                label="Max failed login attempts"
                hint="Account is temporarily locked after this many consecutive failures."
              >
                <NumberInput value={maxLoginAttempts} onChange={setMaxLoginAttempts} min={3} max={20} />
              </Field>
              <Field
                label="Require 2FA for admins"
                hint="All admin and super-admin logins must pass a TOTP challenge."
              >
                <Toggle value={twoFaForAdmins} onChange={setTwoFaForAdmins} />
              </Field>
              <Field
                label="IP whitelist for admin panel"
                hint="Only allow admin logins from pre-approved IP addresses."
              >
                <Toggle value={ipWhitelistEnabled} onChange={setIpWhitelistEnabled} />
              </Field>
            </div>
          )}

          {tab === 'notifications' && (
            <div>
              <Field
                label="Email on deposit approved"
                hint="Send confirmation email to player when their deposit is approved."
              >
                <Toggle value={emailOnDeposit} onChange={setEmailOnDeposit} />
              </Field>
              <Field
                label="Email on withdrawal processed"
                hint="Notify player when their withdrawal request is actioned."
              >
                <Toggle value={emailOnWithdrawal} onChange={setEmailOnWithdrawal} />
              </Field>
              <Field
                label="Email on bet settled"
                hint="Send settlement result email to player."
              >
                <Toggle value={emailOnBetSettled} onChange={setEmailOnBetSettled} />
              </Field>
              <Field
                label="Slack webhook URL"
                hint="Paste a Slack incoming webhook to get admin alerts in your channel."
              >
                <TextInput
                  value={slackWebhook}
                  onChange={setSlackWebhook}
                  placeholder="https://hooks.slack.com/..."
                />
              </Field>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
