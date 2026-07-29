'use client';
import { useRef, useEffect, useState } from 'react';
import {
  ArrowLeft, Phone, MoreVertical, Bot, Zap,
  Paperclip, Smile, Mic, Send, Sparkles,
  CheckCheck, Check, Clock, AlertCircle,
  FileText, Image as ImageIcon, PanelRight, X,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppStore } from '@/store/useAppStore';
import { getMessagesApi } from '@/lib/api';
import {
  cn, formatMessageTime, formatDateLabel,
  getInitials, getAvatarColor,
} from '@/lib/utils';
import type { Message } from '@/types';

const REACTION_EMOJIS = ['👍', '❤️', '🙏', '😂', '😮'];

export default function ChatWindow({ conversationId }: { conversationId: string }) {
  const {
    conversations,
    messages,
    setMessagesForConversation,
    sendMessage,
    addReaction,
    toggleAutoReply,
    aiPanelOpen,
    setAIPanelOpen,
    setMobileViewMode,
    setMobileAiSheetOpen,
    addToast,
  } = useAppStore();

  const conv = conversations.find((c) => c.id === conversationId);
  const msgs = messages[conversationId] ?? [];

  useEffect(() => {
    if (!conversationId) return;
    getMessagesApi(conversationId)
      .then((data) => {
        if (Array.isArray(data)) {
          setMessagesForConversation(conversationId, data);
        }
      })
      .catch(() => {});
  }, [conversationId, setMessagesForConversation]);

  const displayMsgs: Message[] = msgs.length > 0
    ? msgs
    : (conv?.lastMessage
        ? [{
            id: `msg_fallback_${conv.id}`,
            conversationId: conv.id,
            from: (conv.lastMessageFrom || 'bot') as any,
            type: 'text' as const,
            text: conv.lastMessage,
            timestamp: conv.lastMessageTime || new Date().toISOString(),
            status: 'delivered' as const,
          }]
        : []);

  const [input, setInput] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [selectedAttachment, setSelectedAttachment] = useState<string | null>(null);
  const [activeReactionMsgId, setActiveReactionMsgId] = useState<string | null>(null);

  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [displayMsgs]);

  if (!conv) return null;

  const handleSend = () => {
    if (!input.trim() && !selectedAttachment) return;
    const textToSend = selectedAttachment
      ? `${input.trim()} [Attachment: ${selectedAttachment}]`
      : input.trim();

    sendMessage(conversationId, textToSend);
    setInput('');
    setSelectedAttachment(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const avatarColor = getAvatarColor(conv.employeeName);
  const grouped = groupByDate(displayMsgs);

  return (
    <div className="flex flex-col h-full w-full relative">
      {/* ─────────────────────────────────────────────────────────────
          HEADER
         ───────────────────────────────────────────────────────────── */}
      <div className="h-14 bg-white border-b border-slate-200/80 flex items-center px-3 sm:px-4 gap-2.5 shrink-0 z-20 shadow-xs">
        {/* Mobile Back Button */}
        <button
          onClick={() => setMobileViewMode('list')}
          className="md:hidden w-8 h-8 rounded-full flex items-center justify-center text-slate-600 hover:bg-slate-100 transition-colors"
          aria-label="Back to conversations"
        >
          <ArrowLeft size={18} />
        </button>

        {/* Employee Avatar */}
        <div className="relative shrink-0">
          <div
            className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-semibold shrink-0"
            style={{ background: avatarColor }}
          >
            {getInitials(conv.employeeName)}
          </div>
          <span className={`status-dot absolute -bottom-0.5 -right-0.5 ${conv.employeeStatus}`} />
        </div>

        {/* Name & Subtitle */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="text-[13.5px] font-semibold text-slate-900 truncate">
              {conv.employeeName}
            </span>
            <span className="text-[9px] bg-[#DCFCE7] text-[#15803D] px-1.5 py-0.5 rounded-full font-semibold shrink-0">
              WhatsApp
            </span>
          </div>
          <p className="text-[10.5px] text-slate-400 truncate">
            {conv.employeePhone} · {conv.employeeDepartment}
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          {/* Auto Reply Toggle */}
          <button
            onClick={() => toggleAutoReply(conversationId)}
            className={cn(
              'flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold border transition-all',
              conv.automationEnabled
                ? 'bg-[#DCFCE7] text-[#15803D] border-[#25D366]/30 shadow-2xs'
                : 'bg-slate-50 text-slate-500 border-slate-200 hover:border-slate-300'
            )}
          >
            <Bot size={13} />
            <span className="hidden sm:inline">Auto</span> {conv.automationEnabled ? 'On' : 'Off'}
          </button>

          {/* AI Assistant Button */}
          <button
            onClick={() => {
              if (window.innerWidth < 768) {
                setMobileAiSheetOpen(true);
              } else {
                setAIPanelOpen(!aiPanelOpen);
              }
            }}
            className={cn(
              'flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold border transition-all',
              aiPanelOpen || false
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
            )}
            title="Toggle AI Assistant"
          >
            <Sparkles size={13} className="text-[#25D366]" />
            <span className="hidden sm:inline font-medium">AI Panel</span>
          </button>

          <button
            onClick={() =>
              addToast({
                title: 'Employee Info',
                description: `${conv.employeeName} (${conv.employeePhone}) - ${conv.employeeDepartment}`,
                type: 'info',
              })
            }
            className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-slate-100 transition-colors text-slate-500"
          >
            <MoreVertical size={16} />
          </button>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          MESSAGES THREAD
         ───────────────────────────────────────────────────────────── */}
      <div
        className="flex-1 overflow-y-auto px-3 sm:px-5 py-4 space-y-1.5"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%2325D366' fill-opacity='0.035'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }}
      >
        {grouped.map(({ date, messages: dayMsgs }) => (
          <div key={date}>
            {/* Date separator */}
            <div className="flex items-center justify-center my-3">
              <span className="text-[10.5px] font-medium text-slate-500 bg-white/90 px-3 py-1 rounded-full shadow-xs border border-slate-100">
                {date}
              </span>
            </div>

            {dayMsgs.map((msg, i) => (
              <MessageBubble
                key={msg.id}
                msg={msg}
                showAvatar={
                  msg.from === 'employee' &&
                  (i === 0 || dayMsgs[i - 1].from !== 'employee')
                }
                conv={conv}
                activeReactionMsgId={activeReactionMsgId}
                setActiveReactionMsgId={setActiveReactionMsgId}
                onReact={(emoji) => {
                  addReaction(conversationId, msg.id, emoji);
                  setActiveReactionMsgId(null);
                }}
              />
            ))}
          </div>
        ))}



        <div ref={bottomRef} />
      </div>

      {/* ─────────────────────────────────────────────────────────────
          ATTACHMENT PREVIEW BAR
         ───────────────────────────────────────────────────────────── */}
      {selectedAttachment && (
        <div className="bg-emerald-50 px-4 py-2 border-t border-emerald-100 flex items-center justify-between text-xs text-emerald-800">
          <div className="flex items-center gap-2 truncate">
            <Paperclip size={14} className="text-[#25D366]" />
            <span className="font-medium truncate">Attached: {selectedAttachment}</span>
          </div>
          <button
            onClick={() => setSelectedAttachment(null)}
            className="text-slate-400 hover:text-slate-600"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* EMOJI / QUICK PICKER POPUP */}
      <AnimatePresence>
        {showEmojiPicker && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="absolute bottom-16 left-4 bg-white rounded-2xl shadow-xl border border-slate-200 p-3 z-30 flex gap-2"
          >
            {['👍', '🙏', '✅', '🌅', '📊', '💼', '🚀', '💯'].map((emoji) => (
              <button
                key={emoji}
                onClick={() => {
                  setInput((prev) => prev + ' ' + emoji);
                  setShowEmojiPicker(false);
                }}
                className="text-lg hover:scale-125 transition-transform p-1"
              >
                {emoji}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ─────────────────────────────────────────────────────────────
          COMPOSER
         ───────────────────────────────────────────────────────────── */}
      <div className="bg-white border-t border-slate-200/80 p-3 shrink-0">
        <div className="flex items-end gap-2 max-w-[1200px] mx-auto">
          {/* Attachment button */}
          <button
            onClick={() => {
              const files = ['Attendance_Doc.pdf', 'Work_Log.xlsx', 'Screenshot.png'];
              const pick = files[Math.floor(Math.random() * files.length)];
              setSelectedAttachment(pick);
            }}
            className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-colors shrink-0 text-slate-600"
            title="Attach file"
          >
            <Paperclip size={16} />
          </button>

          {/* Emoji button */}
          <button
            onClick={() => setShowEmojiPicker(!showEmojiPicker)}
            className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-colors shrink-0 text-slate-600"
            title="Add emoji"
          >
            <Smile size={16} />
          </button>

          {/* Input field */}
          <div className="flex-1 relative">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={`Message ${conv.employeeName}...`}
              rows={1}
              className="w-full px-4 py-2.5 text-[13px] bg-slate-100 text-slate-900 placeholder:text-slate-400 rounded-2xl outline-none focus:bg-white focus:ring-2 focus:ring-[#25D366]/30 border border-transparent focus:border-[#25D366]/40 transition-all resize-none"
              style={{ maxHeight: 120, minHeight: 40 }}
            />
          </div>

          {/* Send or Voice */}
          <button
            onClick={handleSend}
            className={cn(
              'w-9 h-9 rounded-xl flex items-center justify-center transition-all shrink-0 shadow-xs',
              input.trim() || selectedAttachment
                ? 'bg-[#25D366] text-white hover:bg-[#1db854] active:scale-95'
                : 'bg-slate-100 text-slate-400'
            )}
          >
            {input.trim() || selectedAttachment ? <Send size={15} /> : <Mic size={15} />}
          </button>
        </div>
      </div>
    </div>
  );
}

function MessageBubble({
  msg,
  showAvatar,
  conv,
  activeReactionMsgId,
  setActiveReactionMsgId,
  onReact,
}: {
  msg: Message;
  showAvatar: boolean;
  conv: { employeeName: string; employeeStatus: string };
  activeReactionMsgId: string | null;
  setActiveReactionMsgId: (id: string | null) => void;
  onReact: (emoji: string) => void;
}) {
  const isOutgoing = msg.from === 'boss' || msg.from === 'bot' || msg.from !== 'employee';
  const isBot = msg.from === 'bot';
  const avatarColor = getAvatarColor(conv.employeeName);
  const showReactions = activeReactionMsgId === msg.id;

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18 }}
      className={cn(
        'flex items-end gap-2 group relative',
        isOutgoing ? 'flex-row-reverse' : 'flex-row'
      )}
    >
      {/* Avatar (incoming only) */}
      {!isOutgoing && (
        <div className="w-6 h-6 shrink-0 mb-0.5">
          {showAvatar && (
            <div
              className="w-6 h-6 rounded-full flex items-center justify-center text-white text-[8px] font-semibold shadow-2xs"
              style={{ background: isBot ? '#25D366' : avatarColor }}
            >
              {isBot ? '🤖' : getInitials(conv.employeeName)}
            </div>
          )}
        </div>
      )}

      {/* Bubble Container */}
      <div className={cn('max-w-[82%] sm:max-w-[65%] min-w-0 flex flex-col', isOutgoing ? 'items-end' : 'items-start')}>
        {/* Bot header label */}
        {isBot && showAvatar && (
          <span className="text-[9.5px] text-[#15803D] font-semibold mb-0.5 ml-1">
            🤖 Auto-Reply Workflow
          </span>
        )}

        <div
          className={cn(
            'px-3.5 py-2.5 text-[13px] leading-relaxed break-words shadow-2xs relative group/bubble',
            isOutgoing ? 'bubble-out text-slate-900' : 'bubble-in text-slate-900',
            isBot && 'border border-[#25D366]/30'
          )}
        >
          {/* Context Reaction Trigger Button */}
          <button
            onClick={() => setActiveReactionMsgId(showReactions ? null : msg.id)}
            className={cn(
              'absolute top-1 opacity-0 group-hover/bubble:opacity-100 transition-opacity bg-white/90 rounded-full p-1 shadow-xs border border-slate-200 text-slate-500 hover:text-slate-800 z-10',
              isOutgoing ? '-left-7' : '-right-7'
            )}
            title="React to message"
          >
            <Smile size={12} />
          </button>

          {/* Reaction Popover */}
          <AnimatePresence>
            {showReactions && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 5 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 5 }}
                className={cn(
                  'absolute -top-10 bg-white border border-slate-200 rounded-full shadow-lg px-2 py-1 flex gap-1 z-30',
                  isOutgoing ? 'right-0' : 'left-0'
                )}
              >
                {REACTION_EMOJIS.map((emoji) => (
                  <button
                    key={emoji}
                    onClick={() => onReact(emoji)}
                    className="hover:scale-125 transition-transform text-sm px-1"
                  >
                    {emoji}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Document Attachment view */}
          {msg.type === 'document' && (
            <div className="flex items-center gap-2.5 min-w-[180px] p-1.5 bg-black/5 rounded-xl">
              <div className="w-9 h-9 rounded-lg bg-[#25D366]/20 flex items-center justify-center shrink-0">
                <FileText size={16} className="text-[#15803D]" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[12px] font-semibold truncate max-w-[160px]">
                  {msg.mediaName || msg.text}
                </p>
                <p className="text-[10px] text-slate-500">PDF Document · 2.1 MB</p>
              </div>
            </div>
          )}

          {/* Image view */}
          {msg.type === 'image' && (
            <div className="w-48 h-36 rounded-xl bg-slate-200 flex items-center justify-center overflow-hidden">
              <ImageIcon size={24} className="text-slate-400" />
            </div>
          )}

          {/* Text content */}
          {(msg.type === 'text' || msg.type === 'template') && (
            <p className="whitespace-pre-wrap">{msg.text}</p>
          )}

          {/* Timestamp & Delivery Ticks */}
          <div className={cn('flex items-center gap-1 mt-1 justify-end')}>
            <span className="text-[10px] text-slate-400">
              {formatMessageTime(msg.timestamp)}
            </span>
            {isOutgoing && <StatusIcon status={msg.status} />}
          </div>

          {/* Attached Reactions Badges */}
          {msg.reactions && msg.reactions.length > 0 && (
            <div className="absolute -bottom-2.5 right-2 bg-white rounded-full px-1.5 py-0.5 border border-slate-200 shadow-xs flex items-center gap-0.5 text-[10px]">
              {msg.reactions.map((r, idx) => (
                <span key={idx}>{r.emoji}</span>
              ))}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function StatusIcon({ status }: { status: Message['status'] }) {
  if (status === 'sending') return <Clock size={12} className="text-slate-400" />;
  if (status === 'sent') return <Check size={12} className="text-slate-400" />;
  if (status === 'delivered') return <CheckCheck size={12} className="text-slate-400" />;
  if (status === 'read') return <CheckCheck size={12} className="text-[#25D366]" />;
  if (status === 'failed') return <AlertCircle size={12} className="text-red-500" />;
  return null;
}

function groupByDate(msgs: Message[]): { date: string; messages: Message[] }[] {
  const map = new Map<string, Message[]>();
  for (const msg of msgs) {
    const label = formatDateLabel(msg.timestamp);
    if (!map.has(label)) map.set(label, []);
    map.get(label)!.push(msg);
  }
  return Array.from(map.entries()).map(([date, messages]) => ({ date, messages }));
}
