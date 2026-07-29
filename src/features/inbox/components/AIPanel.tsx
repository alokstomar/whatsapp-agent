'use client';
import { useState, useEffect } from 'react';
import {
  Bot, Sparkles, ChevronDown, ChevronUp,
  TrendingUp, TrendingDown, Minus, Tag,
  Clock, Radio, Zap, MessageSquare,
  Phone, Building2, Wifi, Plus, Check,
  AlertTriangle, ShieldCheck, HeartPulse, Send,
  FileDown, Calendar, UserCheck, ArrowUpRight, Copy, Paperclip
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppStore } from '@/store/useAppStore';
import { cn, formatTime, getAvatarColor, getInitials } from '@/lib/utils';
import type { AITone } from '@/types';

const TONE_TABS: { key: AITone; label: string }[] = [
  { key: 'professional', label: 'Brief' },
  { key: 'friendly', label: 'Friendly' },
  { key: 'strict', label: 'Strict' },
  { key: 'hindi', label: 'Hindi' },
  { key: 'shorter', label: 'Short' },
  { key: 'longer', label: 'Detailed' },
];

export default function AIPanel({ conversationId }: { conversationId: string }) {
  const { conversations, sendMessage, addNote, addToast } = useAppStore();
  const conv = conversations.find((c) => c.id === conversationId);

  const [intel, setIntel] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTone, setActiveTone] = useState<AITone>('professional');
  const [noteInput, setNoteInput] = useState('');
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  useEffect(() => {
    if (!conversationId) return;
    setLoading(true);
    fetch(`/api/v1/conversations/${conversationId}/intelligence`)
      .then((res) => res.json())
      .then((res) => {
        if (res.data) setIntel(res.data);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [conversationId]);

  if (!conv) return null;

  const avatarColor = getAvatarColor(conv.employeeName);
  const summary = intel?.summary || {};
  const healthScore = intel?.healthScore || {};
  const sentiment = intel?.sentiment || {};
  const intents = intel?.intents || ['Task Update', 'Attendance'];
  const suggestedReplies = intel?.suggestedRepliesByTone?.[activeTone] || [
    `Please ensure your attendance is marked before 10 AM, ${conv.employeeName}.`,
    `Thank you for the update. Share the revised report by EOD.`,
  ];
  const recommendedActions = intel?.recommendedActions || [];
  const attachments = intel?.attachments || [];

  const handleCopyReply = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    addToast({ title: 'Copied to Clipboard', type: 'success' });
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleQuickAction = (label: string) => {
    addToast({
      title: `${label} Initiated`,
      description: `Executed action for ${conv.employeeName}`,
      type: 'success',
    });
  };

  return (
    <div className="flex flex-col h-full overflow-hidden bg-white">
      {/* Panel Header */}
      <div className="h-14 border-b border-slate-200/80 flex items-center px-4 gap-2.5 shrink-0 bg-slate-50/50">
        <div className="w-7 h-7 rounded-lg bg-[#DCFCE7] flex items-center justify-center shadow-2xs">
          <Bot size={15} className="text-[#25D366]" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[13px] font-semibold text-slate-900">AI Personal Assistant</p>
          <p className="text-[10px] text-slate-400">Executive Copilot · Real-time</p>
        </div>
        <div className="flex items-center gap-1.5 bg-[#DCFCE7] px-2.5 py-1 rounded-full text-[10px] text-[#15803D] font-bold">
          <span className="w-1.5 h-1.5 rounded-full bg-[#25D366] animate-pulse" />
          Active
        </div>
      </div>

      {/* Scrollable Intelligence Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* 1. Executive AI Summary */}
        <div className="bg-gradient-to-br from-[#F0FDF4] via-emerald-50/40 to-[#DCFCE7]/60 rounded-2xl p-3.5 border border-[#25D366]/30 shadow-2xs space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Sparkles size={14} className="text-[#25D366]" />
              <span className="text-[11px] font-extrabold text-[#15803D] uppercase tracking-wide">
                Executive Summary
              </span>
            </div>
            <span className="text-[10px] font-bold text-amber-700 bg-amber-100/80 px-2 py-0.5 rounded-md">
              Priority: {summary.priority || 'Medium'}
            </span>
          </div>
          <p className="text-xs text-slate-700 leading-relaxed font-medium">
            {summary.text || `${conv.employeeName} submitted updated metrics. Awaiting review.`}
          </p>
          <div className="pt-2 border-t border-[#25D366]/20 flex items-center justify-between text-[10.5px]">
            <span className="text-slate-500">Pending Action:</span>
            <span className="font-bold text-slate-900">{summary.pendingAction || 'Review Request'}</span>
          </div>
        </div>

        {/* 2. AI Suggested Replies by Tone */}
        <div className="space-y-2.5 pt-2 border-t border-slate-100">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-900 uppercase tracking-wider">AI Suggested Replies</span>
            <span className="text-[10px] font-semibold text-slate-400">Select Tone</span>
          </div>

          {/* Tone Selector */}
          <div className="flex items-center gap-1 overflow-x-auto pb-1 no-scrollbar border-b border-slate-100">
            {TONE_TABS.map((t) => (
              <button
                key={t.key}
                onClick={() => setActiveTone(t.key)}
                className={cn(
                  'text-[10px] font-bold px-2.5 py-1 rounded-lg transition-all shrink-0 capitalize',
                  activeTone === t.key
                    ? 'bg-[#25D366] text-white shadow-2xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                )}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Reply Cards */}
          <div className="space-y-2">
            {suggestedReplies.map((reply: string, i: number) => (
              <div key={i} className="p-3 rounded-2xl bg-white border border-slate-200/80 hover:border-[#25D366] transition-all shadow-2xs space-y-2 group">
                <p className="text-xs text-slate-700 leading-snug font-medium">{reply}</p>
                <div className="flex items-center justify-end gap-1.5 pt-1.5 border-t border-slate-100">
                  <button
                    onClick={() => handleCopyReply(reply, i)}
                    className="px-2 py-1 rounded-md text-[10px] font-bold bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors flex items-center gap-1"
                  >
                    {copiedIndex === i ? <Check size={11} className="text-emerald-600" /> : <Copy size={11} />}
                    {copiedIndex === i ? 'Copied' : 'Copy'}
                  </button>
                  <button
                    onClick={() => {
                      sendMessage(conversationId, reply);
                      addToast({ title: 'Reply Sent', description: 'Dispatched via WhatsApp Outgoing Pipeline', type: 'success' });
                    }}
                    className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-[#25D366] hover:bg-[#1db854] text-white transition-colors flex items-center gap-1 shadow-2xs"
                  >
                    <Send size={11} /> Send
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 6. Employee Snapshot */}
        <div className="space-y-2 pt-2 border-t border-slate-100">
          <p className="text-[11px] font-bold text-slate-900 uppercase tracking-wider">Employee Snapshot</p>
          <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Department:</span>
              <span className="font-bold text-slate-900">{conv.employeeDepartment || 'General'}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Phone:</span>
              <span className="font-bold text-slate-900">{conv.employeePhone}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Status:</span>
              <span className="font-bold text-emerald-700 capitalize">{conv.employeeStatus || 'online'}</span>
            </div>
          </div>
        </div>

        {/* 7. Internal Boss Notes */}
        <div className="space-y-2 pt-2 border-t border-slate-100">
          <p className="text-[11px] font-bold text-slate-900 uppercase tracking-wider">Internal Boss Notes</p>
          <div className="space-y-2">
            {conv.notes.map((note) => (
              <div key={note.id} className="p-2.5 bg-amber-50 border border-amber-200/70 rounded-xl">
                <p className="text-xs text-amber-900 font-medium">{note.text}</p>
                <p className="text-[9.5px] text-amber-600 mt-1">{formatTime(note.createdAt)}</p>
              </div>
            ))}
            <div className="flex gap-2">
              <input
                type="text"
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && noteInput.trim()) {
                    addNote(conversationId, noteInput.trim());
                    setNoteInput('');
                  }
                }}
                placeholder="Add private boss note..."
                className="flex-1 px-3 py-2 text-xs bg-slate-100 rounded-xl outline-none focus:bg-white focus:ring-1 focus:ring-amber-400 transition-all placeholder:text-slate-400"
              />
              <button
                onClick={() => {
                  if (noteInput.trim()) {
                    addNote(conversationId, noteInput.trim());
                    setNoteInput('');
                  }
                }}
                className="w-8 h-8 rounded-xl bg-amber-500 hover:bg-amber-600 text-white flex items-center justify-center transition-colors shrink-0"
              >
                <Plus size={14} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
