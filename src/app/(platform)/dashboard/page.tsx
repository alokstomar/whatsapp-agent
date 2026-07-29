'use client';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Users, MessageSquare, Clock, Zap,
  TrendingUp, Radio, CheckCircle2, Bot,
  Sparkles, Activity, Send,
  ArrowRight, AlertTriangle, Check, MessageCircle, Info
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import Link from 'next/link';

export default function DashboardPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [actionDone, setActionDone] = useState<Record<string, boolean>>({});
  const { addToast } = useAppStore();

  useEffect(() => {
    fetch('/api/v1/dashboard')
      .then((res) => res.json())
      .then((res) => {
        if (res.data) setData(res.data);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const handleAction = (id: string, label: string) => {
    setActionDone((prev) => ({ ...prev, [id]: true }));
    addToast({ title: `${label} executed successfully!`, type: 'success' });
  };

  if (loading) {
    return (
      <div className="p-6 max-w-[1400px] mx-auto space-y-6 animate-pulse">
        <div className="h-28 bg-slate-100 rounded-3xl" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 bg-slate-100 rounded-2xl" />
          ))}
        </div>
        <div className="h-64 bg-slate-100 rounded-3xl" />
      </div>
    );
  }

  const overview = data?.overview || {};
  const briefing = data?.morningBriefing || {};
  const recs: any[] = data?.aiRecommendations || [];
  const attention: any[] = data?.employeesRequiringAttention || [];
  const health = data?.conversationHealth || {};
  const automations = data?.automationStatus || {};
  const broadcasts = data?.broadcastPerformance || {};

  // Derive safe zero-state values
  const totalEmployees = overview.totalEmployees ?? 0;
  const pendingReplies = overview.pendingReplies ?? 0;
  const runningAutomations = overview.runningAutomations ?? 0;
  const activeBroadcasts = overview.activeBroadcasts ?? 0;

  const healthHealthy = health.healthy ?? 0;
  const healthWarning = health.warning ?? 0;
  const healthCritical = health.critical ?? 0;
  const healthTrend = health.healthTrend || 'No data yet';

  const successRate = Number(automations.overallSuccessRate ?? 0).toFixed(1);
  const activeWorkflows = automations.running ?? 0;

  const deliveryRate = Number(broadcasts.avgDeliveryRate ?? 0).toFixed(1);
  const readRate = Number(broadcasts.avgReadRate ?? 0).toFixed(1);

  const isEmpty = totalEmployees === 0 && runningAutomations === 0 && activeBroadcasts === 0;

  return (
    <div className="p-4 sm:p-6 max-w-[1400px] mx-auto space-y-6">
      {/* 1. Executive AI Briefing Hero Card */}
      <div className="bg-white border border-slate-200/80 rounded-3xl p-5 sm:p-6 shadow-xs relative overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="pl-3 sm:pl-4 space-y-2.5">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-700 text-xs font-semibold">
            <Sparkles size={13} className="text-emerald-600" />
            <span>AI Operations Active</span>
          </div>

          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            {briefing.title || 'Good Morning, Boss 👋'}
          </h2>

          <div className="space-y-1 text-xs text-slate-600 font-medium">
            {isEmpty ? (
              <>
                <p className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-300 inline-block shrink-0" />
                  <span>No employees added yet — get started by adding your team</span>
                </p>
                <p className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-300 inline-block shrink-0" />
                  <span>No broadcasts sent yet — create your first campaign</span>
                </p>
                <p className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-300 inline-block shrink-0" />
                  <span>No automation workflows configured yet</span>
                </p>
              </>
            ) : (
              (briefing.keyChanges || []).slice(0, 3).map((change: string, i: number) => (
                <p key={i} className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E] inline-block shrink-0" />
                  <span>{change}</span>
                </p>
              ))
            )}
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
          <Link
            href="/broadcast"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#25D366] hover:bg-[#1db854] text-white text-xs font-bold transition-all shadow-2xs hover:shadow-md hover:-translate-y-0.5 active:translate-y-0"
          >
            <Radio size={14} />
            <span>New Broadcast</span>
          </Link>
          <Link
            href="/inbox"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold border border-slate-200/90 transition-all shadow-2xs hover:border-slate-300"
          >
            <MessageSquare size={14} />
            <span>Open Inbox</span>
          </Link>
        </div>
      </div>

      {/* 2. Executive Stats Row — live data only */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {[
          { label: 'Total Employees', value: totalEmployees, icon: Users, color: '#6366F1', bg: '#EEF2FF', href: '/employees', badge: 'Active Staff' },
          { label: 'Pending Replies', value: pendingReplies, icon: Clock, color: '#F59E0B', bg: '#FEF3C7', href: '/inbox', badge: 'Needs Attention' },
          { label: 'Running Automations', value: runningAutomations, icon: Zap, color: '#25D366', bg: '#DCFCE7', href: '/automation', badge: 'Workflows' },
          { label: 'Active Broadcasts', value: activeBroadcasts, icon: Radio, color: '#3B82F6', bg: '#DBEAFE', href: '/broadcast', badge: 'Campaigns' },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <Link key={card.label} href={card.href}>
              <div className="card p-4 sm:p-5 hover:border-[#25D366]/40 transition-all cursor-pointer group">
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 rounded-2xl flex items-center justify-center shadow-2xs" style={{ background: card.bg }}>
                    <Icon size={18} style={{ color: card.color }} />
                  </div>
                  <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">
                    {card.badge}
                  </span>
                </div>
                <div className="text-2xl font-black text-slate-900">{card.value}</div>
                <div className="text-xs text-slate-500 font-semibold mt-0.5">{card.label}</div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Quick Actions Bar */}
      <div className="card p-4 sm:p-5 border-slate-200/80 bg-white space-y-3">
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Quick Actions Workspace</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
          {[
            { label: 'Add Staff', href: '/employees', icon: Users, color: '#25D366' },
            { label: 'Create Team', href: '/teams', icon: Users, color: '#6366F1' },
            { label: 'New Broadcast', href: '/broadcast', icon: Radio, color: '#3B82F6' },
            { label: 'Automation', href: '/automation', icon: Zap, color: '#F59E0B' },
            { label: 'Calendar', href: '/calendar', icon: Clock, color: '#EC4899' },
            { label: 'Templates', href: '/templates', icon: Send, color: '#8B5CF6' },
            { label: 'Media Assets', href: '/media', icon: Activity, color: '#10B981' },
            { label: 'Reports', href: '/reports', icon: TrendingUp, color: '#14B8A6' },
          ].map((act) => {
            const Icon = act.icon;
            return (
              <Link key={act.label} href={act.href}>
                <div className="p-3 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200/80 transition-all flex flex-col items-center justify-center gap-1.5 text-center group cursor-pointer shadow-2xs">
                  <div className="w-8 h-8 rounded-xl flex items-center justify-center text-white font-bold text-xs shrink-0 shadow-2xs group-hover:scale-105 transition-transform" style={{ background: act.color }}>
                    <Icon size={16} />
                  </div>
                  <span className="text-[11px] font-bold text-slate-800 group-hover:text-[#25D366] transition-colors">{act.label}</span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* 3. AI Recommendations & Attention */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* AI Recommendations */}
        <div className="card p-5 lg:col-span-2 border-slate-200/80 bg-white">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Sparkles size={18} className="text-emerald-600" />
              <h3 className="text-base font-bold text-slate-900">AI Proactive Recommendations</h3>
            </div>
            {recs.length > 0 && (
              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/60 px-2.5 py-1 rounded-full">
                {recs.length} Suggestion{recs.length !== 1 ? 's' : ''}
              </span>
            )}
          </div>

          {recs.length === 0 ? (
            <div className="py-10 flex flex-col items-center gap-3 text-center">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center">
                <Bot size={22} className="text-slate-400" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-600">No Recommendations Yet</p>
                <p className="text-xs text-slate-400 mt-0.5 max-w-xs">
                  Add employees, configure automations, and send broadcasts — the AI will surface real-time suggestions here.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {recs.map((rec: any) => (
                <div key={rec.id} className="p-4 rounded-2xl bg-slate-50/50 border border-slate-200/80 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-emerald-300 transition-all">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700 bg-emerald-100/70 px-2 py-0.5 rounded-md">
                        {rec.category}
                      </span>
                      <span className="text-xs font-bold text-slate-900">{rec.title}</span>
                    </div>
                    <p className="text-xs text-slate-500 leading-relaxed">{rec.description}</p>
                  </div>
                  <button
                    onClick={() => handleAction(rec.id, rec.actionLabel)}
                    disabled={actionDone[rec.id]}
                    className={`shrink-0 text-xs font-bold w-36 sm:w-40 py-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                      actionDone[rec.id]
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                        : 'bg-[#25D366] hover:bg-[#1db854] text-white shadow-2xs hover:shadow-md'
                    }`}
                  >
                    {actionDone[rec.id] ? (
                      <><Check size={14} /> Completed</>
                    ) : (
                      <><span>{rec.actionLabel}</span><ArrowRight size={13} /></>
                    )}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Employees Requiring Attention */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <AlertTriangle size={18} className="text-amber-500" />
              <h3 className="text-base font-bold text-slate-900">Requires Attention</h3>
            </div>
            <Link href="/employees" className="text-xs font-bold text-indigo-600 hover:underline">
              View All
            </Link>
          </div>

          {attention.length === 0 ? (
            <div className="py-8 flex flex-col items-center gap-2 text-center">
              <CheckCircle2 size={28} className="text-emerald-400" />
              <p className="text-xs font-bold text-slate-600">All Clear</p>
              <p className="text-[11px] text-slate-400">No employees require immediate attention.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {attention.map((emp: any) => (
                <div key={emp.id} className="p-3 bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-900 truncate">{emp.name}</p>
                    <p className="text-[11px] text-slate-500 truncate">{emp.department} · {emp.suggestedAction}</p>
                  </div>
                  <button
                    onClick={() => handleAction(`att_${emp.id}`, 'Nudge')}
                    disabled={actionDone[`att_${emp.id}`]}
                    className="shrink-0 px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-amber-100 text-amber-800 hover:bg-amber-200 transition-all"
                  >
                    {actionDone[`att_${emp.id}`] ? 'Sent ✓' : 'Nudge'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 4. Health, Automations & Broadcast */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Conversation Health */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-slate-900">Conversation Health</h3>
            <Activity size={16} className="text-emerald-500" />
          </div>
          <div className="grid grid-cols-3 gap-2 text-center py-2 bg-slate-50 rounded-2xl border border-slate-100 mb-3">
            <div>
              <p className="text-lg font-black text-emerald-600">{healthHealthy}</p>
              <p className="text-[10px] text-slate-500 font-semibold">Healthy</p>
            </div>
            <div>
              <p className="text-lg font-black text-amber-600">{healthWarning}</p>
              <p className="text-[10px] text-slate-500 font-semibold">Warning</p>
            </div>
            <div>
              <p className="text-lg font-black text-rose-600">{healthCritical}</p>
              <p className="text-[10px] text-slate-500 font-semibold">Critical</p>
            </div>
          </div>
          <p className="text-xs text-slate-500 font-medium flex items-center gap-1.5">
            <TrendingUp size={14} className="text-emerald-500" />
            {healthTrend}
          </p>
        </div>

        {/* Automation Performance */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-slate-900">Automation Status</h3>
            <Zap size={16} className="text-indigo-500" />
          </div>
          {activeWorkflows === 0 ? (
            <div className="py-6 flex flex-col items-center gap-2 text-center">
              <Zap size={22} className="text-slate-300" />
              <p className="text-xs text-slate-400">No active workflows yet.</p>
              <Link href="/automation" className="text-xs font-bold text-[#25D366] hover:underline">Create Automation →</Link>
            </div>
          ) : (
            <>
              <div className="space-y-2 mb-3">
                <div className="flex justify-between text-xs font-semibold text-slate-700">
                  <span>Success Rate</span>
                  <span className="text-emerald-600 font-bold">{successRate}%</span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${successRate}%` }} />
                </div>
              </div>
              <p className="text-xs text-slate-500 font-medium">
                {activeWorkflows} active workflow{activeWorkflows !== 1 ? 's' : ''} running.
              </p>
            </>
          )}
        </div>

        {/* Broadcast Performance */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-slate-900">Broadcast Performance</h3>
            <Radio size={16} className="text-blue-500" />
          </div>
          {broadcasts.totalCampaigns === 0 ? (
            <div className="py-6 flex flex-col items-center gap-2 text-center">
              <Radio size={22} className="text-slate-300" />
              <p className="text-xs text-slate-400">No campaigns sent yet.</p>
              <Link href="/broadcast" className="text-xs font-bold text-[#25D366] hover:underline">Send Broadcast →</Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2 text-center py-2 bg-slate-50 rounded-2xl border border-slate-100">
              <div>
                <p className="text-base font-black text-slate-900">{deliveryRate}%</p>
                <p className="text-[10px] text-slate-500 font-semibold">Delivery Rate</p>
              </div>
              <div>
                <p className="text-base font-black text-indigo-600">{readRate}%</p>
                <p className="text-[10px] text-slate-500 font-semibold">Read Rate</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
