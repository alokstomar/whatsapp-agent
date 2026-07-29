'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, Users, MessageSquare, Radio, Zap, ArrowRight, CornerDownLeft } from 'lucide-react';
import { getEmployeesApi } from '@/lib/api';
import { useAppStore } from '@/store/useAppStore';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function GlobalSearchModal({ isOpen, onClose }: GlobalSearchModalProps) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [employees, setEmployees] = useState<any[]>([]);
  const { conversations, broadcasts, automations } = useAppStore();

  useEffect(() => {
    getEmployeesApi({ limit: 200 })
      .then((data) => setEmployees(data || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
        else {
          // toggle open
        }
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const matchedEmployees = query
    ? employees.filter((e) => e.name.toLowerCase().includes(query.toLowerCase()) || e.department.toLowerCase().includes(query.toLowerCase()))
    : [];

  const matchedConversations = query
    ? conversations.filter((c) => c.employeeName.toLowerCase().includes(query.toLowerCase()) || c.lastMessage.toLowerCase().includes(query.toLowerCase()))
    : [];

  const matchedBroadcasts = query
    ? broadcasts.filter((b) => b.name.toLowerCase().includes(query.toLowerCase()) || b.message.toLowerCase().includes(query.toLowerCase()))
    : [];

  const matchedAutomations = query
    ? automations.filter((a) => a.name.toLowerCase().includes(query.toLowerCase()) || (a.description && a.description.toLowerCase().includes(query.toLowerCase())))
    : [];

  const hasResults = matchedEmployees.length > 0 || matchedConversations.length > 0 || matchedBroadcasts.length > 0 || matchedAutomations.length > 0;

  const navigateTo = (path: string) => {
    router.push(path);
    onClose();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-slate-900/60 backdrop-blur-xs">
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.96 }}
          className="w-full max-w-xl bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-200"
        >
          {/* Search Input Bar */}
          <div className="flex items-center px-4 py-3.5 border-b border-slate-100 gap-3">
            <Search size={18} className="text-[#25D366] shrink-0" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search employees, conversations, broadcasts, automations... (Ctrl + K)"
              className="w-full text-sm bg-transparent outline-none placeholder:text-slate-400 font-medium"
            />
            {query && (
              <button onClick={() => setQuery('')} className="p-1 hover:bg-slate-100 rounded-lg text-slate-400">
                <X size={14} />
              </button>
            )}
            <kbd className="hidden sm:inline-block text-[10px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200">
              ESC
            </kbd>
          </div>

          {/* Search Results Area */}
          <div className="max-h-[380px] overflow-y-auto p-4 space-y-4">
            {!query && (
              <div className="py-8 text-center text-slate-400 space-y-1">
                <p className="text-xs font-semibold text-slate-500">Universal Platform Search</p>
                <p className="text-[11px]">Type employee names, keywords, departments, or broadcast titles</p>
              </div>
            )}

            {query && !hasResults && (
              <div className="py-8 text-center text-slate-400 space-y-1">
                <p className="text-xs font-semibold text-slate-600">No matching results found</p>
                <p className="text-[11px]">Try searching for employee names, departments, or broadcast titles</p>
              </div>
            )}

            {/* Employees Group */}
            {matchedEmployees.length > 0 && (
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5 text-[10.5px] font-bold text-slate-400 uppercase tracking-wider">
                  <Users size={12} className="text-indigo-500" /> Employees ({matchedEmployees.length})
                </div>
                {matchedEmployees.map((emp) => (
                  <div
                    key={emp.id}
                    onClick={() => navigateTo(`/employees/${emp.id}`)}
                    className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 border border-transparent hover:border-slate-200/80 cursor-pointer transition-all group"
                  >
                    <div>
                      <p className="text-xs font-bold text-slate-900">{emp.name}</p>
                      <p className="text-[10.5px] text-slate-400">{emp.department} · {emp.phone}</p>
                    </div>
                    <ArrowRight size={14} className="text-slate-300 group-hover:text-[#25D366] transition-colors" />
                  </div>
                ))}
              </div>
            )}

            {/* Conversations Group */}
            {matchedConversations.length > 0 && (
              <div className="space-y-1.5 pt-2 border-t border-slate-100">
                <div className="flex items-center gap-1.5 text-[10.5px] font-bold text-slate-400 uppercase tracking-wider">
                  <MessageSquare size={12} className="text-emerald-500" /> Conversations ({matchedConversations.length})
                </div>
                {matchedConversations.map((conv) => (
                  <div
                    key={conv.id}
                    onClick={() => navigateTo(`/inbox?id=${conv.id}`)}
                    className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 border border-transparent hover:border-slate-200/80 cursor-pointer transition-all group"
                  >
                    <div>
                      <p className="text-xs font-bold text-slate-900">{conv.employeeName}</p>
                      <p className="text-[10.5px] text-slate-400 line-clamp-1">{conv.lastMessage}</p>
                    </div>
                    <ArrowRight size={14} className="text-slate-300 group-hover:text-[#25D366] transition-colors" />
                  </div>
                ))}
              </div>
            )}

            {/* Broadcasts Group */}
            {matchedBroadcasts.length > 0 && (
              <div className="space-y-1.5 pt-2 border-t border-slate-100">
                <div className="flex items-center gap-1.5 text-[10.5px] font-bold text-slate-400 uppercase tracking-wider">
                  <Radio size={12} className="text-blue-500" /> Broadcasts ({matchedBroadcasts.length})
                </div>
                {matchedBroadcasts.map((bc) => (
                  <div
                    key={bc.id}
                    onClick={() => navigateTo('/broadcast')}
                    className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 border border-transparent hover:border-slate-200/80 cursor-pointer transition-all group"
                  >
                    <div>
                      <p className="text-xs font-bold text-slate-900">{bc.name}</p>
                      <p className="text-[10.5px] text-slate-400 line-clamp-1">{bc.message}</p>
                    </div>
                    <ArrowRight size={14} className="text-slate-300 group-hover:text-[#25D366] transition-colors" />
                  </div>
                ))}
              </div>
            )}

            {/* Automations Group */}
            {matchedAutomations.length > 0 && (
              <div className="space-y-1.5 pt-2 border-t border-slate-100">
                <div className="flex items-center gap-1.5 text-[10.5px] font-bold text-slate-400 uppercase tracking-wider">
                  <Zap size={12} className="text-amber-500" /> Automations ({matchedAutomations.length})
                </div>
                {matchedAutomations.map((aut) => (
                  <div
                    key={aut.id}
                    onClick={() => navigateTo('/automation')}
                    className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 border border-transparent hover:border-slate-200/80 cursor-pointer transition-all group"
                  >
                    <div>
                      <p className="text-xs font-bold text-slate-900">{aut.name}</p>
                      <p className="text-[10.5px] text-slate-400">Trigger: {aut.description || aut.triggerType}</p>
                    </div>
                    <ArrowRight size={14} className="text-slate-300 group-hover:text-[#25D366] transition-colors" />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Footer */}
          <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
            <span>Navigate with click or arrow keys</span>
            <span className="flex items-center gap-1">
              Select <CornerDownLeft size={10} />
            </span>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
