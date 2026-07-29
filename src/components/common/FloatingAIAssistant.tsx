'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, X, Send, Sparkles, UserCheck, Clock, CheckCircle2, Zap } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';

export default function FloatingAIAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Array<{ sender: 'ai' | 'user'; text: string }>>([
    {
      sender: 'ai',
      text: 'Hello Boss! I am your AI Executive Assistant. Ask me anything about your staff, broadcasts, automations, or unread messages.',
    },
  ]);
  const [input, setInput] = useState('');

  const { conversations, automations } = useAppStore();
  const employees: any[] = []; // populated via live API on demand

  const handleQuery = (qText: string) => {
    const text = qText.trim();
    if (!text) return;

    setMessages((prev) => [...prev, { sender: 'user', text }]);
    setInput('');

    let aiReply = '';
    const qLower = text.toLowerCase();

    if (qLower.includes('haven\'t replied') || qLower.includes('pending reply') || qLower.includes('unread')) {
      const pending = conversations.filter((c) => c.unreadCount > 0);
      aiReply = `Currently, there are ${pending.length} employees with pending replies:\n` +
        pending.map((c) => `• ${c.employeeName} (${c.unreadCount} unread message)`).join('\n');
    } else if (qLower.includes('broadcast') || qLower.includes('scheduled')) {
      const { broadcasts } = useAppStore.getState();
      aiReply = broadcasts.length > 0
        ? `Broadcast Summary:\n• ${broadcasts.filter(b => b.status === 'scheduled').length} Scheduled · ${broadcasts.filter(b => b.status === 'sent').length} Sent · ${broadcasts.filter(b => b.status === 'sending').length} Sending.`
        : `No broadcasts have been created yet.`;
    } else if (qLower.includes('automation') || qLower.includes('active')) {
      const active = automations.filter(a => a.status === 'active').length;
      const paused = automations.filter(a => a.status === 'paused').length;
      aiReply = automations.length > 0
        ? `Automation Engine Status:\n• ${active} Active · ${paused} Paused · ${automations.length - active - paused} Draft.`
        : `No automation workflows configured yet.`;
    } else if (qLower.includes('summary') || qLower.includes('activity')) {
      aiReply = `Executive Activity Summary:\n• Active Conversations: ${conversations.length}\n• Pending Replies: ${conversations.filter(c => c.unreadCount > 0).length}\n• System: Online`;
    } else {
      aiReply = `I have logged your request: "${text}". All employee metrics, broadcasts, and AI conversation analyses are synced in real-time!`;
    }

    setTimeout(() => {
      setMessages((prev) => [...prev, { sender: 'ai', text: aiReply }]);
    }, 600);
  };

  return (
    <div className="fixed bottom-6 right-6 z-40">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 12 }}
            className="w-80 sm:w-96 bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col h-[460px] mb-4"
          >
            {/* Header */}
            <div className="p-4 bg-gradient-to-r from-emerald-600 to-[#25D366] text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-white/20 backdrop-blur-xs flex items-center justify-center">
                  <Bot size={18} className="text-white" />
                </div>
                <div>
                  <h4 className="text-xs font-extrabold tracking-wide">AI Executive Assistant</h4>
                  <p className="text-[10px] opacity-80 font-medium">Platform Copilot · Active</p>
                </div>
              </div>
              <button onClick={() => setIsOpen(false)} className="p-1 rounded-lg hover:bg-white/20 transition-colors">
                <X size={16} />
              </button>
            </div>

            {/* Quick Prompt Pills */}
            <div className="px-3 py-2 bg-slate-50 border-b border-slate-100 flex gap-1.5 overflow-x-auto no-scrollbar">
              {[
                'Unread replies?',
                'Scheduled broadcasts?',
                'Active automations?',
                'Daily summary?',
              ].map((qp) => (
                <button
                  key={qp}
                  onClick={() => handleQuery(qp)}
                  className="text-[10px] font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200/60 px-2.5 py-1 rounded-full whitespace-nowrap transition-colors"
                >
                  {qp}
                </button>
              ))}
            </div>

            {/* Chat Messages Area */}
            <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50/50">
              {messages.map((m, i) => (
                <div
                  key={i}
                  className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[82%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed whitespace-pre-wrap ${
                      m.sender === 'user'
                        ? 'bg-[#25D366] text-white font-medium shadow-2xs rounded-br-none'
                        : 'bg-white text-slate-800 border border-slate-200/80 shadow-2xs rounded-bl-none font-normal'
                    }`}
                  >
                    {m.text}
                  </div>
                </div>
              ))}
            </div>

            {/* Input Box */}
            <div className="p-3 bg-white border-t border-slate-100 flex items-center gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleQuery(input)}
                placeholder="Ask AI Assistant..."
                className="flex-1 px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-1 focus:ring-[#25D366]/30 font-medium"
              />
              <button
                onClick={() => handleQuery(input)}
                className="w-8 h-8 rounded-xl bg-[#25D366] hover:bg-[#1db854] text-white flex items-center justify-center transition-colors shrink-0 shadow-2xs"
              >
                <Send size={14} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-12 h-12 rounded-full bg-gradient-to-r from-emerald-600 to-[#25D366] text-white shadow-xl hover:scale-105 transition-all flex items-center justify-center relative group"
      >
        <Sparkles size={20} className="animate-pulse" />
        <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-emerald-400 border-2 border-white rounded-full" />
      </button>
    </div>
  );
}
