'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Radio, Calendar, Search, CheckCheck, Users, Clock, Send,
  ChevronDown, X, Eye, CheckCircle2, AlertCircle, Loader2, Sparkles, FileText,
  Plus, Trash2, ShieldCheck, CornerDownRight, Check, Paperclip, Copy, RotateCcw,
  Wand2, Languages, FileCheck, AlertTriangle
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { getEmployeesApi, sendBroadcastApi } from '@/lib/api';
import { getInitials, getAvatarColor, formatTime, cn } from '@/lib/utils';
import type { Broadcast, BroadcastStatus, LanguageCode, MessageTemplate, TemplateAttachment, BroadcastSource } from '@/types';

const TABS = ['manual', 'scheduled', 'history'] as const;
type Tab = (typeof TABS)[number];

const STATUS_CONFIG: Record<BroadcastStatus, { label: string; color: string; bg: string; icon: React.ComponentType<{size:number;className?:string}> }> = {
  sent: { label: 'Sent', color: '#15803D', bg: '#DCFCE7', icon: CheckCheck },
  sending: { label: 'Sending', color: '#3B82F6', bg: '#DBEAFE', icon: Loader2 },
  scheduled: { label: 'Scheduled', color: '#6366F1', bg: '#EEF2FF', icon: Clock },
  draft: { label: 'Draft', color: '#94A3B8', bg: '#F1F5F9', icon: Clock },
  failed: { label: 'Failed', color: '#EF4444', bg: '#FEE2E2', icon: AlertCircle },
};

export default function BroadcastPage() {
  const [tab, setTab] = useState<Tab>('manual');
  const [scheduledPrefillMsg, setScheduledPrefillMsg] = useState('');
  const { broadcasts, setBroadcasts } = useAppStore();

  useEffect(() => {
    if (broadcasts.length > 0) return;
    fetch('/api/v1/broadcasts')
      .then((r) => r.json())
      .then((r) => { if (r.data) setBroadcasts(r.data); })
      .catch(() => {});
  }, []);

  const handleSwitchToSchedule = (msg: string) => {
    setScheduledPrefillMsg(msg);
    setTab('scheduled');
  };

  return (
    <div className="p-4 sm:p-6 max-w-[1200px] mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">WhatsApp Broadcast Engine</h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Broadcast targeted WhatsApp messages and configure enterprise reminder schedules
          </p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex gap-1 border-b border-slate-200">
        {(['manual', 'scheduled', 'history'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              'px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-semibold border-b-2 -mb-px transition-colors capitalize cursor-pointer',
              tab === t
                ? 'border-[#25D366] text-[#25D366]'
                : 'border-transparent text-slate-400 hover:text-slate-700'
            )}
          >
            {t === 'history' ? 'Broadcast History' : t === 'manual' ? '1. Quick Send & Compose' : '2. Advanced Schedule Engine'}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {tab === 'manual' && (
          <motion.div key="manual" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
            <ManualBroadcast onSwitchToSchedule={handleSwitchToSchedule} />
          </motion.div>
        )}
        {tab === 'scheduled' && (
          <motion.div key="scheduled" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
            <ScheduledBroadcast initialMessage={scheduledPrefillMsg} />
          </motion.div>
        )}
        {tab === 'history' && (
          <motion.div key="history" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
            <BroadcastHistory broadcasts={broadcasts} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ManualBroadcast({ onSwitchToSchedule }: { onSwitchToSchedule?: (msg: string) => void }) {
  const router = useRouter();
  const [employees, setEmployees] = useState<any[]>([]);

  useEffect(() => {
    getEmployeesApi({ limit: 200 })
      .then((data) => setEmployees(data || []))
      .catch(() => {});
  }, []);
  const {
    addToast,
    broadcastComposer,
    setComposerTemplate,
    setComposerTemplateId,
    updateComposerMessage,
    updateComposerLanguage,
    updateComposerAttachmentIds,
    applyAiAction,
    undoAiAction,
    restorePreviousComposerState,
    clearComposer,
    trackTemplateUsage,
    recentTemplateIds,
  } = useAppStore();

  const [search, setSearch] = useState('');
  const [selectedIndiv, setSelectedIndiv] = useState<string[]>([]);
  const [selectedTeams, setSelectedTeams] = useState<string[]>([]);
  const [targetTab, setTargetTab] = useState<'employees' | 'teams'>('employees');
  const [sending, setSending] = useState(false);
  const [showRemoveConfirmModal, setShowRemoveConfirmModal] = useState(false);
  const [postSendPreservation, setPostSendPreservation] = useState<{ active: boolean; templateName: string; count: number } | null>(null);

  // Draft Recovery & Auto Save state
  const [draftRecoveryDismissed, setDraftRecoveryDismissed] = useState(false);
  const [lastAutosavedTime, setLastAutosavedTime] = useState<string | null>(null);

  // Variable Search State
  const [varSearch, setVarSearch] = useState('');

  // Save As New Template Modal State
  const [isSaveAsNewOpen, setIsSaveAsNewOpen] = useState(false);
  const [saveAsNewName, setSaveAsNewName] = useState('');
  const [saveAsNewCategory, setSaveAsNewCategory] = useState<MessageTemplate['category']>('General');

  // Undo Template Removal State
  const [lastRemovedState, setLastRemovedState] = useState<any>(null);

  // Available Templates Registry
  const availableTemplates: MessageTemplate[] = [
    {
      id: 'tpl_001',
      name: 'Daily Morning Attendance Nudge',
      category: 'Attendance',
      language: 'en',
      description: 'Morning automated check-in reminder for staff',
      content: 'Good morning {{name}}! Please remember to mark your daily attendance on the portal before 10:00 AM. Thank you!',
      variables: ['name'],
      attachments: [],
      isFavorite: true,
      createdAt: '2026-07-01T10:00:00Z',
    },
    {
      id: 'tpl_002',
      name: 'Monthly Sales Target Reminder',
      category: 'Reminder',
      language: 'en',
      description: 'Monthly target cutoff reminder for sales department',
      content: 'Hi {{name}}, friendly reminder to submit your monthly sales target numbers for {{department}} by 5:00 PM today.',
      variables: ['name', 'department'],
      attachments: [
        { id: 'att_01', name: 'Q3_Sales_Target_Grid.pdf', type: 'document', url: '#', size: '1.2 MB' }
      ],
      isFavorite: true,
      createdAt: '2026-07-05T11:20:00Z',
    },
    {
      id: 'tpl_003',
      name: 'Independence Day Holiday Notice (Hindi)',
      category: 'Holiday',
      language: 'hi',
      description: 'Holiday notice broadcast template in Hindi',
      content: 'नमस्ते {{name}}, स्वतंत्रता दिवस के अवसर पर 15 अगस्त को कार्यालय बंद रहेगा। आप सभी को स्वतंत्रता दिवस की शुभकामनाएं!',
      variables: ['name'],
      attachments: [
        { id: 'att_02', name: 'Independence_Day_Banner.png', type: 'image', url: '#', size: '850 KB' }
      ],
      isFavorite: false,
      createdAt: '2026-07-10T12:00:00Z',
    },
    {
      id: 'tpl_004',
      name: 'Q3 Product Strategy Review Meeting',
      category: 'Meeting',
      language: 'en',
      description: 'Invitation for Q3 strategy review session',
      content: 'Dear {{name}}, you are invited to attend the Q3 Product Strategy Review meeting tomorrow at 3:00 PM.',
      variables: ['name'],
      attachments: [],
      isFavorite: false,
      createdAt: '2026-07-12T15:40:00Z',
    },
  ];

  // Central Media Library Registry
  const mediaLibraryRegistry: TemplateAttachment[] = [
    { id: 'att_01', name: 'Q3_Sales_Target_Grid.pdf', type: 'document', url: '#', size: '1.2 MB' },
    { id: 'att_02', name: 'Independence_Day_Banner.png', type: 'image', url: '#', size: '850 KB' },
    { id: 'att_03', name: 'Executive_Briefing_Audio.mp3', type: 'audio', url: '#', size: '4.8 MB' },
    { id: 'att_04', name: 'Product_Walkthrough_Video.mp4', type: 'video', url: '#', size: '14.2 MB' },
  ];

  // Derive active template using Lightweight selectedTemplateId reference
  const selectedTemplateId = broadcastComposer.selectedTemplateId;
  const activeTemplate = availableTemplates.find((t) => t.id === selectedTemplateId) || broadcastComposer.selectedTemplate;
  const draft = broadcastComposer.draft;
  const isDirty = broadcastComposer.isDirty;
  const message = draft?.message || '';
  const language: LanguageCode = draft?.language || 'en';

  // Resolve lightweight attachmentIds against Media Library
  const attachmentIds = draft?.attachmentIds || [];
  const attachments: TemplateAttachment[] = attachmentIds
    .map((id) => mediaLibraryRegistry.find((m) => m.id === id))
    .filter(Boolean) as TemplateAttachment[];

  const recentTemplates = recentTemplateIds
    .map((id) => availableTemplates.find((t) => t.id === id))
    .filter(Boolean) as MessageTemplate[];

  // Teams are managed via the Teams page. No hardcoded teams here.
  const mockTeams: Array<{ id: string; name: string; color: string; memberIds: string[] }> = [];

  const teamMemberIds = mockTeams
    .filter((t) => selectedTeams.includes(t.id))
    .flatMap((t) => t.memberIds);

  const uniqueRecipientIds = Array.from(new Set([...selectedIndiv, ...teamMemberIds]));

  const filtered = employees.filter(
    (e) => !search || e.name.toLowerCase().includes(search.toLowerCase()) || e.department.toLowerCase().includes(search.toLowerCase())
  );

  const toggleIndiv = (id: string) =>
    setSelectedIndiv((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);

  const toggleTeam = (id: string) =>
    setSelectedTeams((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);

  const selectAllIndiv = () => setSelectedIndiv(filtered.map((e) => e.id));
  const clearAll = () => { setSelectedIndiv([]); setSelectedTeams([]); };

  // Merged Variable System
  const systemVariables = ['name', 'department', 'phone', 'manager', 'company', 'office', 'today'];
  const templateVariables = activeTemplate?.variables || [];
  const mergedVariables = Array.from(new Set([...systemVariables, ...templateVariables])).sort();
  const filteredVariables = mergedVariables.filter((v) => !varSearch || v.toLowerCase().includes(varSearch.toLowerCase()));

  const insertVariable = (varName: string) => {
    updateComposerMessage(`${message} {{${varName}}}`);
  };

  const handleRemoveClick = () => {
    if (isDirty) {
      setShowRemoveConfirmModal(true);
    } else {
      executeRemoveTemplate();
    }
  };

  const executeRemoveTemplate = () => {
    setLastRemovedState(broadcastComposer);
    clearComposer();
    setShowRemoveConfirmModal(false);
    addToast({
      title: 'Template Removed',
      description: 'Composer reset. Click Undo to restore.',
      type: 'info',
    });
  };

  const handleUndoRemoval = () => {
    if (!lastRemovedState) return;
    restorePreviousComposerState(lastRemovedState);
    setLastRemovedState(null);
    addToast({ title: 'Template Restored', description: 'Restored template and previous edits.', type: 'success' });
  };

  const handleDuplicateTemplate = () => {
    if (!activeTemplate) return;
    const duplicated: MessageTemplate = {
      ...activeTemplate,
      id: `tpl_dup_${Date.now()}`,
      name: `${activeTemplate.name} (Copy)`,
    };
    setComposerTemplate(duplicated, 'duplicate');
    addToast({ title: 'Template Duplicated', description: 'Working on a duplicated template copy.', type: 'success' });
  };

  const handleOpenSaveAsNew = () => {
    setSaveAsNewName(activeTemplate ? `${activeTemplate.name} (Custom)` : 'Custom Broadcast Template');
    setSaveAsNewCategory(activeTemplate?.category || 'General');
    setIsSaveAsNewOpen(true);
  };

  const handleConfirmSaveAsNew = () => {
    if (!saveAsNewName.trim()) return;
    const extractedVars = Array.from(new Set(message.match(/\{\{([^}]+)\}\}/g)?.map((v) => v.replace(/[\{\}]/g, '')) || []));
    const newTpl: MessageTemplate = {
      id: `tpl_new_${Date.now()}`,
      name: saveAsNewName,
      category: saveAsNewCategory,
      language,
      description: 'Custom template saved from Broadcast Composer',
      content: message,
      variables: extractedVars,
      attachments,
      isFavorite: false,
      createdAt: new Date().toISOString(),
    };
    setComposerTemplate(newTpl, 'template');
    setIsSaveAsNewOpen(false);
    addToast({ title: 'Saved as New Template', description: `Created "${newTpl.name}"`, type: 'success' });
  };

  const handleAddDemoAttachment = () => {
    const availableToAdd = mediaLibraryRegistry.filter((m) => !attachmentIds.includes(m.id));
    if (availableToAdd.length === 0) {
      addToast({ title: 'All Media Attached', description: 'All sample media assets are attached.', type: 'info' });
      return;
    }
    const nextAtt = availableToAdd[0];
    updateComposerAttachmentIds([...attachmentIds, nextAtt.id]);
    addToast({ title: 'Media Attached', description: `Added ${nextAtt.name} from Media Library.`, type: 'success' });
  };

  const handleRemoveAttachment = (attId: string) => {
    const updated = attachmentIds.filter((id) => id !== attId);
    updateComposerAttachmentIds(updated);
  };

  const handleAIAction = (actionKey: string) => {
    if (!message.trim()) {
      addToast({ title: 'Message Required', description: 'Please type or load a message before invoking AI Copilot.', type: 'info' });
      return;
    }
    let transformed = message;
    if (actionKey === 'improve') {
      transformed = `${message.trim()}\n\nPlease review and action this prompt promptly.`;
    } else if (actionKey === 'rewrite') {
      transformed = `📌 Broadcast Announcement: ${message.trim()}`;
    } else if (actionKey === 'translate_hi') {
      transformed = `नमस्ते {{name}}, ${message.replace(/\{\{[^}]+\}\}/g, '').trim()} | धन्यवाद!`;
      updateComposerLanguage('hi');
    } else if (actionKey === 'shorten') {
      transformed = message.split('\n')[0].substring(0, 110);
    } else if (actionKey === 'expand') {
      transformed = `${message.trim()}\n\nNote: For further clarifications, contact the department lead or HR helpline immediately.`;
    } else if (actionKey === 'professional') {
      transformed = `Dear {{name}},\n\n${message.trim()}\n\nBest regards,\nCorporate Operations`;
    } else if (actionKey === 'friendly') {
      transformed = `Hey {{name}}! 👋\n\n${message.trim()}\n\nHave an amazing day! ✨`;
    } else if (actionKey === 'formal') {
      transformed = `MEMORANDUM:\n\n${message.trim()}\n\nStrict adherence required.`;
    }
    applyAiAction(actionKey, transformed);
    addToast({ title: 'AI Copilot Applied', description: `Enhanced message using "${actionKey}" tone.`, type: 'success' });
  };

  const handleSend = async () => {
    if (!message.trim() || uniqueRecipientIds.length === 0) return;
    setSending(true);

    const count = uniqueRecipientIds.length;
    try {
      // Dispatch via NestJS Enterprise WhatsApp Gateway
      const result = await sendBroadcastApi({
        name: activeTemplate ? activeTemplate.name : `Broadcast Campaign ${new Date().toLocaleTimeString()}`,
        message,
        recipientIds: uniqueRecipientIds,
        templateId: selectedTemplateId || undefined,
        language: language || 'en',
      });

      addToast({
        title: 'Broadcast Dispatched via WhatsApp Cloud API!',
        description: `Campaign ${result?.id || ''} queued for ${count} recipient(s).`,
        type: 'success',
      });
    } catch (err: any) {
      addToast({
        title: 'Broadcast Dispatch Error',
        description: err.message || 'Failed to dispatch broadcast',
        type: 'error',
      });
    } finally {
      setSending(false);
      if (activeTemplate) {
        trackTemplateUsage(activeTemplate.id);
        setPostSendPreservation({ active: true, templateName: activeTemplate.name, count });
      } else {
        clearComposer();
      }

      setSelectedIndiv([]);
      setSelectedTeams([]);
    }
  };

  const HINDI_WORD_MAP: Record<string, string> = {
    namaste: 'नमस्ते', aaj: 'आज', meeting: 'मीटिंग', hai: 'है', baje: 'बजे', kripya: 'कृपया',
    report: 'रिपोर्ट', bhej: 'भेज', dijiye: 'दीजिए', kal: 'कल', sab: 'सब', log: 'लोग', office: 'ऑफिस',
    aa: 'आ', jana: 'जाना', subah: 'सुबह', shaam: 'शाम', samay: 'समय', dhyan: 'ध्यान', shukriya: 'शुक्रिया',
    dhanyawad: 'धन्यवाद', dhanyavad: 'धन्यवाद', aapka: 'आपका', kaam: 'काम', team: 'टीम', sir: 'सर',
    boss: 'बॉस', ha: 'हाँ', haan: 'हाँ', ji: 'जी',
  };

  const handleMessageChange = (val: string) => {
    if (language === 'hi') {
      const transliterated = val.replace(/(\{\{[^}]+\}\})|([a-zA-Z]+)/g, (match, varMatch, wordMatch) => {
        if (varMatch) return varMatch;
        const lower = wordMatch.toLowerCase();
        return HINDI_WORD_MAP[lower] || wordMatch;
      });
      updateComposerMessage(transliterated);
    } else {
      updateComposerMessage(val);
    }
  };

  const sampleEmployee = employees.find((e) => uniqueRecipientIds.includes(e.id)) || employees[0] || { name: 'Employee Name', department: 'Department', phone: '+91XXXXXXXXXX' };
  const livePreviewText = message
    ? message
        .replace(/\{\{name\}\}/g, sampleEmployee.name)
        .replace(/\{\{department\}\}/g, sampleEmployee.department)
        .replace(/\{\{phone\}\}/g, sampleEmployee.phone)
        .replace(/\{\{manager\}\}/g, 'Your Manager')
        .replace(/\{\{company\}\}/g, 'Your Company')
        .replace(/\{\{office\}\}/g, 'Head Office')
        .replace(/\{\{today\}\}/g, new Date().toLocaleDateString('en-IN'))
    : '';

  const hasUnfinishedDraft = Boolean(draft && (draft.message || draft.selectedTemplateId) && !draftRecoveryDismissed);
  const lastAiAction = draft?.lastAiAction;
  const hasAiHistory = Boolean(draft?.previousMessageBeforeAi);

  return (
    <div className="space-y-5">
      {/* 4. Draft Recovery Alert Banner */}
      {hasUnfinishedDraft && (
        <div className="p-4 bg-indigo-50/90 border border-indigo-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
          <div className="flex items-center gap-2.5">
            <Sparkles size={18} className="text-indigo-600 shrink-0" />
            <div>
              <p className="text-xs font-bold text-slate-900">Unfinished Draft Found</p>
              <p className="text-[11.5px] text-slate-600">
                You have a previous unsaved draft loaded in your session. Continue editing or start fresh?
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setDraftRecoveryDismissed(true)}
              className="px-3.5 py-1.5 bg-indigo-600 text-white text-xs font-bold rounded-xl shadow-2xs hover:bg-indigo-700 cursor-pointer"
            >
              Continue Draft
            </button>
            <button
              onClick={() => {
                clearComposer();
                setDraftRecoveryDismissed(true);
                addToast({ title: 'Draft Discarded', type: 'info' });
              }}
              className="px-3.5 py-1.5 bg-white border border-slate-200 text-slate-700 text-xs font-bold rounded-xl hover:bg-slate-50 cursor-pointer"
            >
              Discard Draft
            </button>
          </div>
        </div>
      )}

      {/* Undo Removal Alert Banner */}
      {lastRemovedState && (
        <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-2xl flex items-center justify-between gap-3">
          <span className="text-xs font-bold text-amber-900">Template removed. Restore your template & edits?</span>
          <button
            onClick={handleUndoRemoval}
            className="px-3 py-1 bg-amber-600 text-white text-xs font-bold rounded-lg hover:bg-amber-700 cursor-pointer"
          >
            Undo Removal
          </button>
        </div>
      )}

      {/* Recently Used Templates Section */}
      <div className="card p-3.5 bg-slate-50 border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Clock size={16} className="text-[#25D366]" />
          <div>
            <span className="text-[10.5px] font-bold text-slate-500 uppercase tracking-wider block">Quick Pick</span>
            <span className="text-xs font-bold text-slate-800">Recently Used Templates</span>
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
          {recentTemplates.length > 0 ? (
            recentTemplates.map((t) => (
              <button
                key={t.id}
                onClick={() => {
                  setComposerTemplate(t, 'template');
                  addToast({ title: 'Template Loaded', description: `Loaded "${t.name}"`, type: 'success' });
                }}
                className={cn(
                  'px-3 py-1.5 rounded-xl border text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 cursor-pointer',
                  activeTemplate?.id === t.id
                    ? 'bg-[#25D366] text-white border-[#25D366]'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                )}
              >
                <FileText size={12} />
                <span className="truncate max-w-[130px]">{t.name}</span>
              </button>
            ))
          ) : (
            <span className="text-xs text-slate-400 italic">No recent templates</span>
          )}

          <button
            onClick={() => router.push('/templates')}
            className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-slate-900 text-xs font-bold transition-all shrink-0 flex items-center gap-1 cursor-pointer"
          >
            <span>Browse All</span>
            <CornerDownRight size={12} />
          </button>
        </div>
      </div>

      {/* Post Send Template Preservation Alert Bar */}
      {postSendPreservation?.active && (
        <div className="p-4 bg-emerald-50 border border-[#25D366]/40 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 size={20} className="text-[#15803D] shrink-0" />
            <div>
              <p className="text-xs font-bold text-slate-900">
                Broadcast sent to {postSendPreservation.count} recipients!
              </p>
              <p className="text-[11.5px] text-slate-600">
                Keep "{postSendPreservation.templateName}" loaded to send to another group?
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setPostSendPreservation(null)}
              className="px-3.5 py-1.5 bg-[#25D366] text-white text-xs font-bold rounded-xl shadow-2xs hover:bg-[#1db854] cursor-pointer"
            >
              Keep Using
            </button>
            <button
              onClick={() => {
                clearComposer();
                setPostSendPreservation(null);
                addToast({ title: 'Template Cleared', type: 'info' });
              }}
              className="px-3.5 py-1.5 bg-white border border-slate-200 text-slate-700 text-xs font-bold rounded-xl hover:bg-slate-50 cursor-pointer"
            >
              Remove Template
            </button>
          </div>
        </div>
      )}

      {/* Rich Active Template Information Card */}
      {activeTemplate && (
        <div className="card p-4 sm:p-5 bg-gradient-to-r from-emerald-50/70 via-white to-slate-50 border-emerald-200/80 shadow-2xs space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-emerald-100 pb-3">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#25D366]/15 text-[#15803D] flex items-center justify-center shrink-0">
                <FileText size={20} />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#15803D] bg-emerald-100/80 px-2 py-0.5 rounded-md">
                    Using Template
                  </span>
                  <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded-md capitalize">
                    Ref ID: {selectedTemplateId}
                  </span>
                  {isDirty && (
                    <span className="text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-200/80 px-2 py-0.5 rounded-md">
                      Edited
                    </span>
                  )}
                </div>
                <h3 className="text-sm font-bold text-slate-900 mt-1">{activeTemplate.name}</h3>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap shrink-0">
              <button
                onClick={handleOpenSaveAsNew}
                className="px-3 py-1.5 bg-indigo-50 border border-indigo-200 text-indigo-700 hover:bg-indigo-100 text-xs font-bold rounded-xl transition-all shadow-2xs flex items-center gap-1 cursor-pointer"
              >
                <Plus size={13} /> Save as New
              </button>
              <button
                onClick={() => router.push('/templates')}
                className="px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl transition-all shadow-2xs flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw size={13} /> Change Template
              </button>
              <button
                onClick={handleDuplicateTemplate}
                className="px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl transition-all shadow-2xs flex items-center gap-1 cursor-pointer"
              >
                <Copy size={13} /> Duplicate
              </button>
              <button
                onClick={handleRemoveClick}
                className="px-3 py-1.5 bg-rose-50 border border-rose-200 text-rose-600 hover:bg-rose-100 text-xs font-bold rounded-xl transition-all shadow-2xs flex items-center gap-1 cursor-pointer"
              >
                <Trash2 size={13} /> Remove
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold text-slate-600">
            <span className="bg-slate-100 px-2.5 py-1 rounded-lg">Category: <b>{activeTemplate.category}</b></span>
            <span className="bg-slate-100 px-2.5 py-1 rounded-lg">Language: <b>{language.toUpperCase()}</b></span>
            <span className="bg-slate-100 px-2.5 py-1 rounded-lg">Variables: <b>{templateVariables.length}</b></span>
            <span className="bg-slate-100 px-2.5 py-1 rounded-lg">Attachments: <b>{attachments.length}</b></span>
          </div>
        </div>
      )}

      {/* Main Grid: Audience Selector & Composer */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Audience Selector */}
        <div className="card p-4 sm:p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-slate-900">Step 1: Select Recipients</h3>
              <div className="flex items-center gap-2">
                <button onClick={selectAllIndiv} className="text-[11px] text-[#25D366] font-semibold hover:underline">Select All Staff</button>
                <span className="text-slate-300">·</span>
                <button onClick={clearAll} className="text-[11px] text-slate-400 hover:underline">Clear</button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl mb-3">
              <button
                onClick={() => setTargetTab('employees')}
                className={cn('py-1.5 text-xs font-bold rounded-lg transition-all', targetTab === 'employees' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500')}
              >
                Individual Staff ({selectedIndiv.length})
              </button>
              <button
                onClick={() => setTargetTab('teams')}
                className={cn('py-1.5 text-xs font-bold rounded-lg transition-all', targetTab === 'teams' ? 'bg-white text-[#15803D] shadow-2xs' : 'text-slate-500')}
              >
                Custom Teams ({selectedTeams.length})
              </button>
            </div>

            {targetTab === 'employees' ? (
              <>
                <div className="relative mb-3">
                  <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search employees by name or department..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full pl-8 pr-3 py-2 text-xs bg-slate-50 rounded-xl outline-none border border-slate-200"
                  />
                </div>

                <div className="space-y-1.5 max-h-[320px] overflow-y-auto pr-1">
                  {filtered.map((emp) => {
                    const isSelected = selectedIndiv.includes(emp.id);
                    return (
                      <div
                        key={emp.id}
                        onClick={() => toggleIndiv(emp.id)}
                        className={cn(
                          'flex items-center gap-3 p-2.5 rounded-xl cursor-pointer transition-all border',
                          isSelected ? 'bg-[#F0FDF4] border-[#25D366]/40' : 'border-transparent hover:bg-slate-50'
                        )}
                      >
                        <div
                          className="w-4 h-4 rounded border flex items-center justify-center shrink-0"
                          style={{ borderColor: isSelected ? '#25D366' : '#CBD5E1', background: isSelected ? '#25D366' : 'transparent' }}
                        >
                          {isSelected && <CheckCheck size={10} className="text-white" />}
                        </div>
                        <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-[10px] font-bold shrink-0" style={{ background: getAvatarColor(emp.name) }}>
                          {getInitials(emp.name)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[12px] font-semibold text-slate-800 truncate">{emp.name}</p>
                          <p className="text-[10px] text-slate-400">{emp.department} · {emp.phone}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            ) : (
              <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
                {mockTeams.map((team) => {
                  const isSelected = selectedTeams.includes(team.id);
                  return (
                    <div
                      key={team.id}
                      onClick={() => toggleTeam(team.id)}
                      className={cn(
                        'flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all border',
                        isSelected ? 'bg-white border-[#25D366] shadow-2xs' : 'border-slate-200/80 bg-slate-50/50 hover:bg-slate-100'
                      )}
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="w-3 h-3 rounded-full shrink-0" style={{ background: team.color }} />
                        <div>
                          <p className="text-xs font-bold text-slate-900">{team.name}</p>
                          <p className="text-[10.5px] text-slate-400">{team.memberIds.length} Members</p>
                        </div>
                      </div>
                      {isSelected && <CheckCheck size={16} className="text-[#25D366]" />}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {uniqueRecipientIds.length > 0 && (
            <div className="mt-3 px-3 py-2 bg-[#F0FDF4] rounded-xl border border-[#25D366]/30 flex items-center justify-between text-xs">
              <span className="text-[#15803D] font-bold">{uniqueRecipientIds.length} Unique Recipient{uniqueRecipientIds.length > 1 ? 's' : ''}</span>
              <span className="text-[10px] text-slate-400">Duplicates Auto-Removed</span>
            </div>
          )}
        </div>

        {/* Composer & Preview */}
        <div className="space-y-4">
          <div className="card p-4 sm:p-5 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-slate-900">Step 2: Compose Message</h3>
                <span className="text-[10px] text-slate-400 font-semibold bg-slate-100 px-2 py-0.5 rounded-md">
                  Autosaved
                </span>
              </div>
              
              {/* Language Selector */}
              <div className="flex items-center gap-2">
                <label className="text-[10.5px] font-bold text-slate-500 uppercase tracking-wider">Language:</label>
                <select
                  value={language}
                  onChange={(e: any) => updateComposerLanguage(e.target.value)}
                  className="px-3 py-1.5 text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl outline-none text-slate-700 focus:ring-1 focus:ring-[#25D366]/30"
                >
                  <option value="en">English</option>
                  <option value="hinglish">Hinglish</option>
                  <option value="hi">हिन्दी (Phonetic Typing)</option>
                </select>
              </div>
            </div>

            <textarea
              value={message}
              onChange={(e) => handleMessageChange(e.target.value)}
              placeholder={
                language === 'hi'
                  ? "Type in English to get Hindi: namaste {{name}}, aaj meeting 3 baje hai..."
                  : "Write your WhatsApp announcement here..."
              }
              rows={5}
              className="w-full px-3.5 py-3 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-1 focus:ring-[#25D366]/30 focus:bg-white transition-all resize-none font-normal"
            />

            {/* Media Attachment Support */}
            <div className="space-y-2 pt-1 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <span className="text-[10.5px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                  <Paperclip size={12} className="text-[#25D366]" /> Media Attachments ({attachments.length})
                </span>
                <button
                  onClick={handleAddDemoAttachment}
                  className="text-[11px] text-[#25D366] hover:underline font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Plus size={12} /> Add Attachment
                </button>
              </div>

              {attachments.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {attachments.map((att) => (
                    <div key={att.id} className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800">
                      <FileText size={13} className="text-indigo-600" />
                      <span>{att.name}</span>
                      {att.size && <span className="text-[10px] text-slate-400">({att.size})</span>}
                      <button onClick={() => handleRemoveAttachment(att.id)} className="text-slate-400 hover:text-rose-600 ml-1 cursor-pointer">
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <span className="text-[11px] text-slate-400 italic">No attachments added</span>
              )}
            </div>


          </div>

          {/* 5 & 7. Live WhatsApp Phone Preview with Rich Media Cards */}
          <div className="card p-4">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                Step 3: Live WhatsApp Phone Preview
              </h4>
              <span className="text-[10px] text-slate-400">Sample: {sampleEmployee.name}</span>
            </div>

            <div
              className="bg-[#E5DDD5] rounded-2xl p-4 min-h-[140px] flex items-start"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23000000' fill-opacity='0.04'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
              }}
            >
              {livePreviewText || attachments.length > 0 ? (
                <div className="inline-block bubble-in p-3.5 max-w-[310px] shadow-xs space-y-2">
                  {/* Rich Media Previews inside WhatsApp Bubble */}
                  {attachments.map((att) => (
                    <div key={att.id} className="rounded-xl overflow-hidden bg-slate-50 border border-slate-200/80 p-2.5 text-xs">
                      {att.type === 'image' && (
                        <div className="flex items-center gap-2">
                          <div className="w-10 h-10 rounded-lg bg-emerald-100 text-[#15803D] flex items-center justify-center font-bold text-xs shrink-0">
                            IMG
                          </div>
                          <div>
                            <p className="font-bold text-slate-900 truncate max-w-[170px]">{att.name}</p>
                            <p className="text-[10px] text-slate-400">Image Asset · {att.size}</p>
                          </div>
                        </div>
                      )}
                      {att.type === 'document' && (
                        <div className="flex items-center gap-2">
                          <div className="w-10 h-10 rounded-lg bg-rose-100 text-rose-700 flex items-center justify-center font-bold text-xs shrink-0">
                            PDF
                          </div>
                          <div>
                            <p className="font-bold text-slate-900 truncate max-w-[170px]">{att.name}</p>
                            <p className="text-[10px] text-slate-400">PDF Document · {att.size}</p>
                          </div>
                        </div>
                      )}
                      {att.type === 'audio' && (
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-[#25D366] text-white flex items-center justify-center font-bold shrink-0">
                            ▶
                          </div>
                          <div className="flex-1">
                            <div className="h-1 bg-slate-300 rounded-full w-full mb-1" />
                            <p className="text-[9.5px] text-slate-500 font-semibold">Voice Message · 0:42</p>
                          </div>
                        </div>
                      )}
                      {att.type === 'video' && (
                        <div className="flex items-center gap-2">
                          <div className="w-10 h-10 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs shrink-0">
                            VID
                          </div>
                          <div>
                            <p className="font-bold text-slate-900 truncate max-w-[170px]">{att.name}</p>
                            <p className="text-[10px] text-slate-400">Video File · {att.size}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}

                  {livePreviewText && (
                    <p className="text-[13px] text-slate-900 whitespace-pre-wrap leading-relaxed font-normal">
                      {livePreviewText}
                    </p>
                  )}
                </div>
              ) : (
                <p className="text-xs text-slate-400 italic m-auto">Start typing above to see live WhatsApp preview</p>
              )}
            </div>
          </div>

          {/* Action Buttons: Send Now vs Schedule Broadcast */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              onClick={handleSend}
              disabled={!message.trim() || uniqueRecipientIds.length === 0 || sending}
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-[#25D366] text-white text-sm font-bold hover:bg-[#1db854] disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-md active:scale-98 cursor-pointer"
            >
              {sending ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>Sending Broadcast...</span>
                </>
              ) : (
                <>
                  <Send size={16} />
                  <span>Send Now ({uniqueRecipientIds.length})</span>
                </>
              )}
            </button>

            <button
              onClick={() => onSwitchToSchedule?.(message)}
              disabled={!message.trim()}
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-indigo-600 text-white text-sm font-bold hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-md active:scale-98 cursor-pointer"
            >
              <Calendar size={16} />
              <span>Schedule Broadcast</span>
            </button>
          </div>
        </div>
      </div>

      {/* Safe Remove Confirmation Modal */}
      {showRemoveConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-6 space-y-4 border border-slate-200">
            <div className="flex items-center gap-3 text-rose-600">
              <AlertTriangle size={24} />
              <h3 className="text-base font-bold text-slate-900">Discard Template Changes?</h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              You've modified this template. Removing it will discard your changes and reset the message composer.
            </p>
            <div className="pt-2 border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                onClick={() => setShowRemoveConfirmModal(false)}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={executeRemoveTemplate}
                className="px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-2xs cursor-pointer"
              >
                Remove & Discard
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 8. Save as New Template Modal */}
      {isSaveAsNewOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-6 space-y-4 border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900">Save as New Template</h3>
              <button onClick={() => setIsSaveAsNewOpen(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer"><X size={16} /></button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-[10.5px] font-bold text-slate-500 uppercase block mb-1">New Template Title</label>
                <input
                  type="text"
                  value={saveAsNewName}
                  onChange={(e) => setSaveAsNewName(e.target.value)}
                  placeholder="e.g. Sales Followup Custom"
                  className="w-full px-3.5 py-2 text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl outline-none"
                />
              </div>

              <div>
                <label className="text-[10.5px] font-bold text-slate-500 uppercase block mb-1">Category</label>
                <select
                  value={saveAsNewCategory}
                  onChange={(e: any) => setSaveAsNewCategory(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl outline-none"
                >
                  {['General', 'Attendance', 'Leave', 'Meeting', 'HR', 'Holiday', 'Salary', 'Announcement', 'Reminder'].map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-end gap-2">
              <button onClick={() => setIsSaveAsNewOpen(false)} className="px-4 py-2 text-xs font-bold text-slate-500 hover:bg-slate-100 rounded-xl cursor-pointer">Cancel</button>
              <button onClick={handleConfirmSaveAsNew} className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-2xs cursor-pointer">Save New Template</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// ADVANCED ENTERPRISE BROADCAST SCHEDULER ENGINE
// ─────────────────────────────────────────────────────────────
type ScheduleMode = 'INTERVAL' | 'MANUAL' | 'FOLLOW_UP';

function ScheduledBroadcast({ initialMessage = '' }: { initialMessage?: string }) {
  const [employees, setEmployees] = useState<any[]>([]);
  useEffect(() => {
    getEmployeesApi().then((data) => setEmployees(data || [])).catch(() => {});
  }, []);
  const { addToast } = useAppStore();

  const [mode, setMode] = useState<ScheduleMode>('INTERVAL');
  const [message, setMessage] = useState(initialMessage);

  useEffect(() => {
    if (initialMessage) {
      setMessage(initialMessage);
    }
  }, [initialMessage]);

  // Mode 1: Interval Schedule state
  const [intervalVal, setIntervalVal] = useState(2);
  const [intervalUnit, setIntervalUnit] = useState<'minutes' | 'hours' | 'days'>('hours');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [startTime, setStartTime] = useState('09:00');

  // Mode 2: Manual Time Schedule state
  const [manualTimes, setManualTimes] = useState<string[]>(['13:00', '15:00', '17:30']);
  const [newTimeInput, setNewTimeInput] = useState('12:00');

  // Mode 3: Follow-up Schedule state
  const [followupDelay, setFollowupDelay] = useState(10);
  const [followupCount, setFollowupCount] = useState(3);
  const [followupTarget, setFollowupTarget] = useState<'non_replied' | 'everyone'>('non_replied');

  // Enterprise Options
  const [businessHoursOnly, setBusinessHoursOnly] = useState(true);
  const [skipWeekends, setSkipWeekends] = useState(true);
  const [preventDuplicates, setPreventDuplicates] = useState(true);

  const addManualTime = () => {
    if (!manualTimes.includes(newTimeInput)) {
      setManualTimes((prev) => [...prev, newTimeInput].sort());
    }
  };

  const removeManualTime = (t: string) => {
    setManualTimes((prev) => prev.filter((x) => x !== t));
  };

  const handleSaveSchedule = () => {
    if (!message.trim()) return;

    let summaryText = '';
    if (mode === 'INTERVAL') {
      summaryText = `Every ${intervalVal} ${intervalUnit} starting ${startTime}`;
    } else if (mode === 'MANUAL') {
      summaryText = `Manual dispatch at ${manualTimes.join(', ')}`;
    } else {
      summaryText = `Initial + ${followupCount} follow-ups every ${followupDelay} mins`;
    }

    addToast({
      title: `Enterprise Schedule Configured (${mode})`,
      description: summaryText,
      type: 'success',
    });

    setMessage('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
      {/* Main Configuration Card */}
      <div className="card p-5 lg:col-span-2 space-y-5">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Configure Broadcast Engine</h3>
            <p className="text-xs text-slate-400">Select one active scheduling mode below</p>
          </div>
          <span className="text-xs font-bold text-[#15803D] bg-emerald-50 border border-emerald-200/60 px-3 py-1 rounded-full">
            Mode: {mode}
          </span>
        </div>

        {/* 1. Mode Selection Segmented Control */}
        <div className="grid grid-cols-3 gap-2 p-1 bg-slate-100 rounded-2xl">
          {[
            { id: 'INTERVAL' as ScheduleMode, label: 'Interval Schedule', desc: 'Fixed repeat periods' },
            { id: 'MANUAL' as ScheduleMode, label: 'Manual Times', desc: 'Exact multi-slot dispatches' },
            { id: 'FOLLOW_UP' as ScheduleMode, label: 'Follow-up System', desc: 'Auto reminder nudges' },
          ].map((m) => (
            <button
              key={m.id}
              onClick={() => setMode(m.id)}
              className={cn(
                'p-3 rounded-xl transition-all text-left border',
                mode === m.id
                  ? 'bg-white border-[#25D366] shadow-2xs'
                  : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
              )}
            >
              <div className="flex items-center gap-1.5">
                <span className={cn('w-2 h-2 rounded-full', mode === m.id ? 'bg-[#25D366]' : 'bg-slate-300')} />
                <span className="text-xs font-bold">{m.label}</span>
              </div>
              <p className="text-[10px] text-slate-400 mt-1 line-clamp-1">{m.desc}</p>
            </button>
          ))}
        </div>

        {/* 2. Broadcast Message */}
        <div>
          <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wide mb-1.5 block">
            Broadcast Announcement Message
          </label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Write announcement message or notification payload..."
            rows={3}
            className="w-full px-3.5 py-3 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-1 focus:ring-[#25D366]/30 focus:bg-white transition-all resize-none"
          />
        </div>

        {/* 3. Mode Specific Configurations */}
        {mode === 'INTERVAL' && (
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-4">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
              <Clock size={14} className="text-[#25D366]" /> Mode 1: Interval Schedule Configuration
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-[10px] font-semibold text-slate-400 uppercase block mb-1">Repeat Every</label>
                <input
                  type="number"
                  min={1}
                  value={intervalVal}
                  onChange={(e) => setIntervalVal(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs font-bold bg-white border border-slate-200 rounded-xl outline-none"
                />
              </div>
              <div>
                <label className="text-[10px] font-semibold text-slate-400 uppercase block mb-1">Time Unit</label>
                <select
                  value={intervalUnit}
                  onChange={(e: any) => setIntervalUnit(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-bold bg-white border border-slate-200 rounded-xl outline-none"
                >
                  <option value="minutes">Minutes</option>
                  <option value="hours">Hours</option>
                  <option value="days">Days</option>
                </select>
              </div>
              <div>
                <label className="text-[10px] font-semibold text-slate-400 uppercase block mb-1">Start Time</label>
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-bold bg-white border border-slate-200 rounded-xl outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {mode === 'MANUAL' && (
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-3">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
              <Calendar size={14} className="text-[#25D366]" /> Mode 2: Multi-Slot Dispatch Times
            </h4>
            <div className="flex items-center gap-2">
              <input
                type="time"
                value={newTimeInput}
                onChange={(e) => setNewTimeInput(e.target.value)}
                className="px-3 py-2 text-xs font-bold bg-white border border-slate-200 rounded-xl outline-none"
              />
              <button
                onClick={addManualTime}
                className="px-3.5 py-2 rounded-xl bg-[#25D366] hover:bg-[#1db854] text-white text-xs font-bold transition-all shadow-2xs flex items-center gap-1"
              >
                <Plus size={13} /> Add Slot
              </button>
            </div>
            <div className="flex flex-wrap gap-2 pt-2">
              {manualTimes.map((t) => (
                <div key={t} className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-800 shadow-2xs">
                  <Clock size={12} className="text-[#25D366]" />
                  <span>{t}</span>
                  <button onClick={() => removeManualTime(t)} className="text-slate-400 hover:text-rose-500 ml-1">
                    <X size={12} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {mode === 'FOLLOW_UP' && (
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-4">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles size={14} className="text-[#25D366]" /> Mode 3: Intelligent Follow-up Nudges
            </h4>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="text-[10px] font-semibold text-slate-400 uppercase block mb-1">Nudge Delay (Mins)</label>
                <select
                  value={followupDelay}
                  onChange={(e) => setFollowupDelay(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs font-bold bg-white border border-slate-200 rounded-xl outline-none"
                >
                  <option value={5}>5 Mins</option>
                  <option value={10}>10 Mins</option>
                  <option value={15}>15 Mins</option>
                  <option value={30}>30 Mins</option>
                  <option value={60}>1 Hour</option>
                </select>
              </div>
              <div>
                <label className="text-[10px] font-semibold text-slate-400 uppercase block mb-1">Max Reminders</label>
                <select
                  value={followupCount}
                  onChange={(e) => setFollowupCount(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs font-bold bg-white border border-slate-200 rounded-xl outline-none"
                >
                  <option value={1}>1 Follow-up</option>
                  <option value={2}>2 Follow-ups</option>
                  <option value={3}>3 Follow-ups</option>
                  <option value={5}>5 Follow-ups</option>
                </select>
              </div>
              <div>
                <label className="text-[10px] font-semibold text-slate-400 uppercase block mb-1">Target Audience</label>
                <select
                  value={followupTarget}
                  onChange={(e: any) => setFollowupTarget(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-bold bg-white border border-slate-200 rounded-xl outline-none"
                >
                  <option value="non_replied">Non-Replied Only</option>
                  <option value="everyone">All Employees</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* 4. Advanced Enterprise Toggles */}
        <div className="pt-2 border-t border-slate-100 flex flex-wrap gap-4">
          <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700">
            <input type="checkbox" checked={businessHoursOnly} onChange={(e) => setBusinessHoursOnly(e.target.checked)} className="rounded text-[#25D366]" />
            Business Hours Only (9 AM - 6 PM)
          </label>
          <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700">
            <input type="checkbox" checked={skipWeekends} onChange={(e) => setSkipWeekends(e.target.checked)} className="rounded text-[#25D366]" />
            Skip Weekends
          </label>
          <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700">
            <input type="checkbox" checked={preventDuplicates} onChange={(e) => setPreventDuplicates(e.target.checked)} className="rounded text-[#25D366]" />
            Prevent Duplicates
          </label>
        </div>

        <button
          onClick={handleSaveSchedule}
          disabled={!message.trim()}
          className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-[#25D366] hover:bg-[#1db854] text-white text-sm font-bold disabled:opacity-40 transition-all shadow-md"
        >
          <Calendar size={16} /> Save Enterprise Schedule
        </button>
      </div>

      {/* Live Schedule Preview Side Panel */}
      <div className="card p-5 flex flex-col justify-between space-y-4">
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-slate-900">Live Schedule Timeline</h3>
            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
              Live Computed
            </span>
          </div>

          <div className="space-y-3 bg-slate-50 p-4 rounded-2xl border border-slate-200/80">
            <div className="flex items-start gap-2.5">
              <div className="w-6 h-6 rounded-full bg-[#25D366] text-white flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">
                1
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900">Original Broadcast</p>
                <p className="text-[11px] text-slate-500">{startTime || '09:00 AM'} · All 30 Staff</p>
              </div>
            </div>

            {mode === 'INTERVAL' && (
              <div className="flex items-start gap-2.5 pt-2 border-t border-slate-200/60">
                <CornerDownRight size={14} className="text-[#25D366] shrink-0 mt-1" />
                <div>
                  <p className="text-xs font-bold text-slate-800">Interval Dispatch</p>
                  <p className="text-[11px] text-slate-500">Every {intervalVal} {intervalUnit}</p>
                </div>
              </div>
            )}

            {mode === 'MANUAL' && manualTimes.map((t, idx) => (
              <div key={t} className="flex items-start gap-2.5 pt-2 border-t border-slate-200/60">
                <CornerDownRight size={14} className="text-indigo-500 shrink-0 mt-1" />
                <div>
                  <p className="text-xs font-bold text-slate-800">Manual Slot #{idx + 1}</p>
                  <p className="text-[11px] text-slate-500">Scheduled for {t}</p>
                </div>
              </div>
            ))}

            {mode === 'FOLLOW_UP' && [1, 2, 3].slice(0, followupCount).map((idx) => (
              <div key={idx} className="flex items-start gap-2.5 pt-2 border-t border-slate-200/60">
                <CornerDownRight size={14} className="text-amber-500 shrink-0 mt-1" />
                <div>
                  <p className="text-xs font-bold text-slate-800">Follow-up Nudge #{idx}</p>
                  <p className="text-[11px] text-slate-500">+{idx * followupDelay} mins · Non-replied only</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="p-3 bg-emerald-50/70 border border-emerald-200/80 rounded-2xl text-xs space-y-1">
          <p className="font-bold text-emerald-900 flex items-center gap-1.5">
            <ShieldCheck size={14} className="text-[#25D366]" /> Enterprise Delivery Guard Active
          </p>
          <p className="text-[11px] text-emerald-700">
            Messages automatically rate-limited to comply with Meta WhatsApp Cloud API guidelines.
          </p>
        </div>
      </div>
    </div>
  );
}

function BroadcastHistory({ broadcasts }: { broadcasts: Broadcast[] }) {
  if (broadcasts.length === 0) {
    return (
      <div className="card p-12 flex flex-col items-center gap-4 text-center">
        <div className="w-16 h-16 rounded-3xl bg-slate-100 flex items-center justify-center">
          <Radio size={28} className="text-slate-400" />
        </div>
        <div>
          <p className="text-sm font-bold text-slate-700">No Broadcast History Yet</p>
          <p className="text-xs text-slate-400 mt-1 max-w-sm">
            Sent broadcasts will appear here. Use the Quick Send tab to create your first broadcast.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-slate-200/80 bg-slate-50">
              {['Broadcast Name', 'Audience', 'Sent Time', 'Delivery Progress', 'Read Rate', 'Status'].map((h) => (
                <th key={h} className="px-4 py-3.5 text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {broadcasts.map((bc, i) => {
              const cfg = STATUS_CONFIG[bc.status];
              const Icon = cfg.icon;
              const deliveryPct = bc.audienceCount > 0 ? Math.round((bc.delivered / bc.audienceCount) * 100) : 0;
              return (
                <motion.tr
                  key={bc.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.04 }}
                  className="border-b border-slate-100 hover:bg-slate-50 transition-colors"
                >
                  <td className="px-4 py-3.5">
                    <p className="text-[13px] font-semibold text-slate-900">{bc.name}</p>
                    <p className="text-[11px] text-slate-400 line-clamp-1 max-w-[240px] mt-0.5">{bc.message}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-1 text-slate-700 text-xs font-semibold">
                      <Users size={12} className="text-slate-400" />
                      {bc.audienceCount}
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-500">
                    {bc.sentAt ? formatTime(bc.sentAt) : bc.scheduledAt ? `Scheduled ${formatTime(bc.scheduledAt)}` : '—'}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="min-w-[120px]">
                      <div className="flex justify-between text-[11px] font-semibold text-slate-700 mb-1">
                        <span>{bc.delivered}/{bc.audienceCount}</span>
                        <span>{deliveryPct}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-[#25D366] rounded-full transition-all" style={{ width: `${deliveryPct}%` }} />
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-xs font-semibold text-slate-700">
                    {bc.read} ({Math.round((bc.read / (bc.delivered || 1)) * 100)}%)
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="flex items-center gap-1 text-[10.5px] font-semibold px-2.5 py-0.5 rounded-full w-fit" style={{ background: cfg.bg, color: cfg.color }}>
                      <Icon size={11} />
                      {cfg.label}
                    </span>
                  </td>
                </motion.tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

