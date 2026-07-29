'use client';
import { useState, useEffect } from 'react';
import { Search, Filter, CheckCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppStore } from '@/store/useAppStore';
import { cn, formatTime, getInitials, getAvatarColor, truncate } from '@/lib/utils';
import type { Conversation } from '@/types';

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'unread', label: 'Unread' },
  { key: 'pending', label: 'Pending' },
  { key: 'resolved', label: 'Resolved' },
] as const;

export default function ConversationList() {
  const {
    conversations,
    setConversations,
    activeConversationId,
    setActiveConversation,
    inboxFilter,
    setInboxFilter,
    inboxSearch,
    setInboxSearch,
  } = useAppStore();

  const [loading, setLoading] = useState(conversations.length === 0);

  useEffect(() => {
    fetch('/api/v1/conversations')
      .then((r) => r.json())
      .then((r) => {
        if (r.data && Array.isArray(r.data)) {
          setConversations(r.data);
          if (r.data.length > 0 && !activeConversationId) {
            setActiveConversation(r.data[0].id);
          }
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = conversations
    .filter((c) => {
      if (inboxFilter === 'unread') return c.unreadCount > 0;
      if (inboxFilter === 'pending') return c.status === 'pending';
      if (inboxFilter === 'resolved') return c.status === 'resolved';
      return true;
    })
    .filter((c) => {
      if (!inboxSearch) return true;
      const q = inboxSearch.toLowerCase();
      return (
        c.employeeName.toLowerCase().includes(q) ||
        c.lastMessage.toLowerCase().includes(q) ||
        c.employeeDepartment.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      return new Date(b.lastMessageTime).getTime() - new Date(a.lastMessageTime).getTime();
    });

  const totalUnread = conversations.reduce((sum, c) => sum + c.unreadCount, 0);

  return (
    <>
      {/* Header */}
      <div className="p-3 border-b border-slate-100">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <h2 className="text-[13px] font-semibold text-slate-900">Conversations</h2>
            {totalUnread > 0 && (
              <span className="text-[10px] font-bold text-white bg-[#25D366] rounded-full px-1.5 py-0.5 min-w-[18px] text-center leading-none">
                {totalUnread}
              </span>
            )}
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search conversations..."
            value={inboxSearch}
            onChange={(e) => setInboxSearch(e.target.value)}
            className="w-full pl-8 pr-3 py-2 text-[12px] bg-slate-100 rounded-lg outline-none placeholder:text-slate-400 focus:bg-white focus:ring-1 focus:ring-[#25D366]/30 transition-all"
          />
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex border-b border-slate-100 px-2 pt-1">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setInboxFilter(f.key)}
            className={cn(
              'flex-1 text-[11px] font-medium py-2 border-b-2 transition-colors',
              inboxFilter === f.key
                ? 'border-[#25D366] text-[#25D366]'
                : 'border-transparent text-slate-400 hover:text-slate-600'
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto">
        <AnimatePresence mode="popLayout">
          {filtered.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center h-48 text-center px-6"
            >
              {loading ? (
                <p className="text-xs text-slate-400 animate-pulse">Loading conversations...</p>
              ) : (
                <p className="text-xs text-slate-400">No conversations found</p>
              )}
            </motion.div>
          ) : (
            filtered.map((conv) => (
              <ConvCard
                key={conv.id}
                conv={conv}
                active={conv.id === activeConversationId}
                onClick={() => setActiveConversation(conv.id)}
              />
            ))
          )}
        </AnimatePresence>
      </div>
    </>
  );
}

function ConvCard({
  conv,
  active,
  onClick,
}: {
  conv: Conversation;
  active: boolean;
  onClick: () => void;
}) {
  const initials = getInitials(conv.employeeName);
  const color = getAvatarColor(conv.employeeName);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -8 }}
      transition={{ duration: 0.2 }}
      onClick={onClick}
      className={cn(
        'conv-card',
        active && 'active bg-[#F0FDF4] border-l-2 border-l-[#25D366]'
      )}
    >
      {/* Avatar */}
      <div className="relative shrink-0">
        <div
          className="w-10 h-10 rounded-full flex items-center justify-center text-white text-xs font-semibold"
          style={{ background: color }}
        >
          {initials}
        </div>
        <span className={`status-dot absolute -bottom-0.5 -right-0.5 ${conv.employeeStatus}`} />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-0.5">
          <span className="text-[12.5px] font-semibold text-slate-900 truncate">
            {conv.employeeName}
          </span>
          <span className="text-[10px] text-slate-400 shrink-0 ml-1" suppressHydrationWarning>
            {formatTime(conv.lastMessageTime)}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <p className="text-[11px] text-slate-500 truncate flex-1 mr-2">
            {conv.lastMessageFrom === 'bot' && (
              <span className="text-[#25D366] font-medium">🤖 </span>
            )}
            {conv.lastMessageFrom === 'boss' && (
              <span className="text-slate-400">You: </span>
            )}
            {truncate(conv.lastMessage, 45)}
          </p>
          {conv.unreadCount > 0 && (
            <span className="text-[10px] font-bold text-white bg-[#25D366] rounded-full min-w-[17px] h-[17px] flex items-center justify-center px-1 shrink-0">
              {conv.unreadCount}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5 mt-1">
          <span className="text-[9px] text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded-full">
            {conv.employeeDepartment}
          </span>
          {conv.automationEnabled && (
            <span className="text-[9px] text-[#25D366] bg-[#DCFCE7] px-1.5 py-0.5 rounded-full">
              Auto
            </span>
          )}
          {conv.isPinned && (
            <span className="text-[9px] text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded-full">
              Pinned
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
}
