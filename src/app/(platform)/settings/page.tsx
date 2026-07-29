'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Palette, Bell, MessageSquare, Bot, User, Shield, Keyboard, Info, Check } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { cn } from '@/lib/utils';

const SECTIONS = [
  { id: 'profile', icon: User, label: 'Profile & Company' },
  { id: 'appearance', icon: Palette, label: 'Appearance & Shortcuts' },
  { id: 'notifications', icon: Bell, label: 'Notifications' },
  { id: 'whatsapp', icon: MessageSquare, label: 'WhatsApp Integration' },
  { id: 'ai', icon: Bot, label: 'AI Executive Engine' },
  { id: 'about', icon: Info, label: 'About Version 1.0' },
];

export default function SettingsPage() {
  const [activeSection, setActiveSection] = useState('profile');
  const { theme, toggleTheme, addToast } = useAppStore();

  const handleSave = () => {
    addToast({
      title: 'Settings Saved',
      description: 'Platform preferences updated successfully.',
      type: 'success',
    });
  };

  return (
    <div className="p-4 sm:p-6 max-w-[1000px] mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Enterprise Application Settings</h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">Centralized platform preferences and infrastructure controls</p>
        </div>
        <button
          onClick={handleSave}
          className="px-4 py-2 bg-[#25D366] hover:bg-[#1db854] text-white text-xs font-bold rounded-xl transition-all shadow-2xs"
        >
          Save Changes
        </button>
      </div>

      <div className="flex flex-col md:flex-row gap-5">
        {/* Sidebar Nav */}
        <div className="w-full md:w-56 shrink-0 space-y-1">
          {SECTIONS.map(({ id, icon: Icon, label }) => (
            <button
              key={id}
              onClick={() => setActiveSection(id)}
              className={cn(
                'w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-left text-xs sm:text-sm font-semibold transition-all',
                activeSection === id
                  ? 'bg-[#DCFCE7] text-[#15803D] shadow-2xs'
                  : 'text-slate-600 hover:bg-slate-100'
              )}
            >
              <Icon size={16} />
              {label}
            </button>
          ))}
        </div>

        {/* Settings Content Area */}
        <div className="flex-1 card p-5 sm:p-6 min-h-[420px]">
          {activeSection === 'profile' && (
            <SettingSection title="Profile & Organization Settings">
              <SettingRow label="Boss Profile Name" description="Your display name in executive briefings">
                <input type="text" defaultValue="Enterprise Executive Boss" className="w-64 px-3 py-2 text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl outline-none" />
              </SettingRow>
              <SettingRow label="Company Name" description="Organization title used in reports & notifications">
                <input type="text" defaultValue="" placeholder="Your company name" className="w-64 px-3 py-2 text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl outline-none" />
              </SettingRow>
              <SettingRow label="Timezone" description="Default timezone for broadcast scheduler">
                <select className="w-64 px-3 py-2 text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl outline-none">
                  <option>Asia/Kolkata (IST +5:30)</option>
                  <option>UTC (Coordinated Universal Time)</option>
                </select>
              </SettingRow>
            </SettingSection>
          )}

          {activeSection === 'appearance' && (
            <SettingSection title="Appearance & Shortcuts">
              <SettingRow label="Theme Mode" description="Switch between Light and Dark visual mode">
                <div className="flex gap-2">
                  {(['light', 'dark'] as const).map((t) => (
                    <button
                      key={t}
                      onClick={() => theme !== t && toggleTheme()}
                      className={cn(
                        'px-4 py-2 rounded-xl text-xs font-bold capitalize border transition-all',
                        theme === t
                          ? 'bg-[#25D366] text-white border-[#25D366]'
                          : 'border-slate-200 text-slate-600 hover:border-slate-300'
                      )}
                    >
                      {t === 'light' ? '☀️ Light' : '🌙 Dark'}
                    </button>
                  ))}
                </div>
              </SettingRow>
              <SettingRow label="Global Search Shortcut" description="Universal search modal toggle">
                <span className="text-xs font-bold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-md border border-slate-200">
                  Ctrl / Cmd + K
                </span>
              </SettingRow>
              <SettingRow label="Compact Mode" description="Reduce spacing for high-density information display">
                <Toggle />
              </SettingRow>
            </SettingSection>
          )}

          {activeSection === 'notifications' && (
            <SettingSection title="Notification Preferences">
              <SettingRow label="Real-time Incoming Message Alerts" description="Notify immediately when employees reply on WhatsApp">
                <Toggle defaultOn />
              </SettingRow>
              <SettingRow label="Broadcast Execution Status" description="Alert upon broadcast campaign completion">
                <Toggle defaultOn />
              </SettingRow>
              <SettingRow label="Automation Failure Alerts" description="High priority notifications if automation fails">
                <Toggle defaultOn />
              </SettingRow>
            </SettingSection>
          )}

          {activeSection === 'whatsapp' && (
            <SettingSection title="Meta WhatsApp Cloud API Configuration">
              <div className="bg-emerald-50 border border-emerald-200/80 rounded-2xl p-4 mb-4">
                <p className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
                  <Shield size={14} className="text-[#25D366]" /> Enterprise Meta Cloud API Integration Live
                </p>
                <p className="text-[11px] text-emerald-700 mt-0.5">
                  Webhook listener active on <code className="bg-emerald-100 px-1 py-0.5 rounded font-mono">POST /api/v1/whatsapp/webhook</code>
                </p>
              </div>
              <SettingRow label="Phone Number ID" description="Meta WhatsApp Business Account Phone ID">
                <input type="text" defaultValue="1092837465019" className="w-64 px-3 py-2 text-xs font-mono bg-slate-50 border border-slate-200 rounded-xl outline-none" />
              </SettingRow>
              <SettingRow label="Webhook Verification Token" description="Secret token for Meta webhook handshake">
                <input type="password" defaultValue="whatsapp_agent_verify_secret_key" className="w-64 px-3 py-2 text-xs font-mono bg-slate-50 border border-slate-200 rounded-xl outline-none" />
              </SettingRow>
            </SettingSection>
          )}

          {activeSection === 'ai' && (
            <SettingSection title="AI Executive Engine Settings">
              <SettingRow label="AI Executive Assistant Model" description="LLM provider for conversation copilot & briefing">
                <select className="w-64 px-3 py-2 text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl outline-none">
                  <option>OpenAI GPT-4o (Default)</option>
                  <option>OpenAI GPT-4o-Mini</option>
                </select>
              </SettingRow>
              <SettingRow label="Auto Conversation Summaries" description="Update AI panel summaries automatically">
                <Toggle defaultOn />
              </SettingRow>
            </SettingSection>
          )}

          {activeSection === 'about' && (
            <SettingSection title="About Platform — Version 1.0.0">
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-2 text-xs">
                <p className="font-bold text-slate-900">WhatsApp Employee Automation Platform</p>
                <p className="text-slate-500">Version 1.0.0 (Production Release)</p>
                <p className="text-slate-500">Engineered with Next.js 16, NestJS Enterprise Monorepo, Prisma ORM, BullMQ, and Meta WhatsApp Cloud API.</p>
              </div>
            </SettingSection>
          )}
        </div>
      </div>
    </div>
  );
}

function SettingSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-4">
      <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">{title}</h3>
      <div className="space-y-4">{children}</div>
    </div>
  );
}

function SettingRow({
  label,
  description,
  children,
}: {
  label: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between py-2.5 border-b border-slate-100 last:border-0 gap-2">
      <div>
        <p className="text-xs font-bold text-slate-800">{label}</p>
        {description && <p className="text-[11px] text-slate-400 mt-0.5">{description}</p>}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

function Toggle({ defaultOn = false }: { defaultOn?: boolean }) {
  const [on, setOn] = useState(defaultOn);
  return (
    <button
      onClick={() => setOn(!on)}
      className={cn(
        'w-10 rounded-full transition-all duration-200 relative p-0.5',
        on ? 'bg-[#25D366]' : 'bg-slate-200'
      )}
      style={{ height: 22 }}
    >
      <span
        className={cn(
          'block bg-white rounded-full shadow-2xs transition-all duration-200',
          on ? 'translate-x-4.5' : 'translate-x-0'
        )}
        style={{ width: 18, height: 18 }}
      />
    </button>
  );
}
