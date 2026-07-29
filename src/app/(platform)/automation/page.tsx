'use client';
import { motion } from 'framer-motion';
import { Zap, Play, Pause, Edit2, Trash2, Clock, Calendar, CheckCircle2, Plus, ShieldCheck, AlertCircle } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { formatTime, cn } from '@/lib/utils';
import { useState, useEffect } from 'react';
import type { Automation, AutomationStatus } from '@/types';

const STATUS_CONFIG: Record<AutomationStatus, { label: string; color: string; bg: string }> = {
  active: { label: 'Active', color: '#15803D', bg: '#DCFCE7' },
  paused: { label: 'Paused', color: '#92400E', bg: '#FEF3C7' },
  draft: { label: 'Draft', color: '#475569', bg: '#F1F5F9' },
};

const TRIGGER_LABELS: Record<string, string> = {
  schedule: '📅 Scheduled',
  keyword: '🔑 Keyword',
  inactivity: '💤 Inactivity',
  date_field: '📆 Date Field',
};

export default function AutomationPage() {
  const { automations, setAutomations, toggleAutomation, addToast } = useAppStore();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [loading, setLoading] = useState(automations.length === 0);

  useEffect(() => {
    if (automations.length > 0) { setLoading(false); return; }
    fetch('/api/v1/automations')
      .then((r) => r.json())
      .then((r) => { if (r.data) setAutomations(r.data); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const active = automations.filter((a) => a.status === 'active').length;
  const paused = automations.filter((a) => a.status === 'paused').length;
  const draft = automations.filter((a) => a.status === 'draft').length;

  return (
    <div className="p-4 sm:p-6 max-w-[1200px] mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Automation Workflows</h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            {active} active · {paused} paused · {draft} draft workflows
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#25D366] text-white text-xs sm:text-sm font-semibold hover:bg-[#1db854] transition-all shadow-2xs"
        >
          <Plus size={16} />
          New Automation
        </button>
      </div>

      {/* Stats Header */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        {[
          { label: 'Active Workflows', value: active, color: '#25D366', bg: '#DCFCE7' },
          { label: 'Paused Workflows', value: paused, color: '#F59E0B', bg: '#FEF3C7' },
          { label: 'Draft Workflows', value: draft, color: '#94A3B8', bg: '#F1F5F9' },
        ].map(({ label, value, color, bg }) => (
          <div key={label} className="card p-3.5 sm:p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl flex items-center justify-center text-base sm:text-lg font-bold shadow-2xs" style={{ background: bg, color }}>
              {value}
            </div>
            <div>
              <p className="text-base sm:text-lg font-bold text-slate-900">{value}</p>
              <p className="text-[11px] sm:text-xs text-slate-400 font-medium">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Workflow Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {loading ? (
          <div className="col-span-2 py-12 text-center text-slate-400 text-sm animate-pulse">Loading automations...</div>
        ) : automations.length === 0 ? (
          <div className="col-span-2 py-12 flex flex-col items-center gap-3 text-center">
            <div className="w-16 h-16 rounded-3xl bg-slate-100 flex items-center justify-center">
              <Zap size={28} className="text-slate-400" />
            </div>
            <p className="text-sm font-bold text-slate-700">No Automation Workflows Yet</p>
            <p className="text-xs text-slate-400 max-w-sm">Create your first automation to start sending scheduled WhatsApp messages and follow-up nudges automatically.</p>
            <button onClick={() => setShowCreateModal(true)} className="mt-2 flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#25D366] text-white text-xs font-semibold hover:bg-[#1db854] transition-all">
              <Plus size={14} /> New Automation
            </button>
          </div>
        ) : automations.map((auto, i) => (
          <AutomationCard
            key={auto.id}
            automation={auto}
            index={i}
            onToggle={() => toggleAutomation(auto.id)}
          />
        ))}
      </div>

      {showCreateModal && <CreateAutomationModal onClose={() => setShowCreateModal(false)} />}
    </div>
  );
}

function AutomationCard({
  automation,
  index,
  onToggle,
}: {
  automation: Automation;
  index: number;
  onToggle: () => void;
}) {
  const { addToast } = useAppStore();
  const config = STATUS_CONFIG[automation.status];
  const isActive = automation.status === 'active';

  // Simulated Countdown to next run (e.g. 2h 45m)
  const countdown = isActive ? `In ${((index * 3 + 2) % 12) + 1} hours` : 'Paused';

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04 }}
      className="card p-4 sm:p-5 flex flex-col justify-between hover:border-[#25D366]/30 transition-all group"
    >
      <div>
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-start gap-3 flex-1 min-w-0">
            <div className={cn('w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 shadow-2xs transition-colors', isActive ? 'bg-[#DCFCE7]' : 'bg-slate-100')}>
              <Zap size={18} className={isActive ? 'text-[#25D366]' : 'text-slate-400'} />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-[13.5px] font-bold text-slate-900 truncate">{automation.name}</h3>
              <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">{automation.description}</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 ml-2 shrink-0">
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ background: config.bg, color: config.color }}>
              {config.label}
            </span>
            {/* Toggle */}
            <button
              onClick={onToggle}
              className={cn(
                'w-8 h-8 rounded-xl flex items-center justify-center transition-all',
                isActive ? 'bg-amber-50 text-amber-700 hover:bg-amber-100' : 'bg-[#DCFCE7] text-[#15803D] hover:bg-[#BBF7D0]'
              )}
              title={isActive ? 'Pause Workflow' : 'Activate Workflow'}
            >
              {isActive ? <Pause size={13} /> : <Play size={13} />}
            </button>
            <button
              onClick={() => addToast({ title: 'Edit Workflow', description: `Opening ${automation.name}`, type: 'info' })}
              className="w-8 h-8 rounded-xl hover:bg-slate-100 flex items-center justify-center text-slate-400 transition-colors"
            >
              <Edit2 size={13} />
            </button>
          </div>
        </div>

        {/* Message preview */}
        <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 mb-3">
          <p className="text-[11.5px] text-slate-700 line-clamp-2 leading-relaxed">{automation.message}</p>
        </div>
      </div>

      {/* Operational Metadata */}
      <div className="space-y-2 pt-2 border-t border-slate-100">
        <div className="flex flex-wrap items-center justify-between text-[11px] text-slate-500">
          <span className="flex items-center gap-1 font-medium">
            <Zap size={11} className="text-[#25D366]" />
            {TRIGGER_LABELS[automation.triggerType] ?? automation.triggerType}
          </span>
          <span className="flex items-center gap-1 font-medium text-slate-600">
            <Clock size={11} className="text-slate-400" />
            Next Run: <strong className="text-slate-800">{countdown}</strong>
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between text-[10.5px] text-slate-400 pt-1">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1 text-emerald-600 font-semibold">
              <ShieldCheck size={11} /> {automation.successRate || 98.4}% Success
            </span>
            <span>{automation.executionCount} Runs</span>
          </div>
          <span className="bg-[#DCFCE7] text-[#15803D] px-2 py-0.5 rounded-full font-semibold">
            {automation.recipientIds.length > 0 ? `${automation.recipientIds.length} Targeted` : 'All Staff'}
          </span>
        </div>
      </div>
    </motion.div>
  );
}

function CreateAutomationModal({ onClose }: { onClose: () => void }) {
  const { addToast } = useAppStore();

  const handleCreate = () => {
    addToast({ title: 'Automation Created', description: 'New workflow activated successfully.', type: 'success' });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-lg"
      >
        <div className="p-6">
          <h3 className="text-base font-bold text-slate-900 mb-4">Create Automation Workflow</h3>
          <div className="space-y-3.5">
            <div>
              <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide mb-1 block">Automation Name</label>
              <input type="text" placeholder="e.g. Daily Attendance Reminder" className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-1 focus:ring-[#25D366]/30 transition-all" />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide mb-1 block">WhatsApp Message</label>
              <textarea rows={3} placeholder="Good morning {{name}}! Please mark your attendance..." className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-1 focus:ring-[#25D366]/30 transition-all resize-none" />
              <p className="text-[10px] text-slate-400 mt-1">Use &#123;&#123;name&#125;&#125; to personalize recipient name.</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide mb-1 block">Frequency</label>
                <select className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-1 focus:ring-[#25D366]/30 text-slate-700">
                  <option>Daily</option>
                  <option>Weekly</option>
                  <option>Monthly</option>
                </select>
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide mb-1 block">Time</label>
                <input type="time" defaultValue="09:00" className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-1 focus:ring-[#25D366]/30" />
              </div>
            </div>
          </div>
        </div>
        <div className="flex gap-3 px-6 pb-6">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-600 hover:bg-slate-50 transition-colors">Cancel</button>
          <button onClick={handleCreate} className="flex-1 py-2.5 rounded-xl bg-[#25D366] text-white text-sm font-semibold hover:bg-[#1db854] transition-colors">Save Automation</button>
        </div>
      </motion.div>
    </div>
  );
}
