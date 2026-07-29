'use client';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Bot } from 'lucide-react';
import ConversationList from '@/features/inbox/components/ConversationList';
import ChatWindow from '@/features/inbox/components/ChatWindow';
import AIPanel from '@/features/inbox/components/AIPanel';
import { useAppStore } from '@/store/useAppStore';

export default function InboxPage() {
  const {
    activeConversationId,
    aiPanelOpen,
    setAIPanelOpen,
    mobileViewMode,
    mobileAiSheetOpen,
    setMobileAiSheetOpen,
  } = useAppStore();

  return (
    <div className="flex h-full w-full overflow-hidden relative bg-[#F0F2F5]">
      {/* ─────────────────────────────────────────────────────────────
          1. DESKTOP & TABLET LAYOUT
         ───────────────────────────────────────────────────────────── */}
      {/* Left Panel: Conversation List (Desktop & Tablet) */}
      <div className="hidden md:flex w-[280px] lg:w-[320px] border-r border-slate-200/80 flex-col bg-white shrink-0 overflow-hidden">
        <ConversationList />
      </div>

      {/* Center Panel: Chat Window (Desktop & Tablet) */}
      <div className="hidden md:flex flex-1 min-w-0 flex-col overflow-hidden">
        {activeConversationId ? (
          <ChatWindow conversationId={activeConversationId} />
        ) : (
          <EmptyChat />
        )}
      </div>

      {/* Right Panel: Desktop AI Panel (xl screen >= 1280px) */}
      {aiPanelOpen && (
        <div className="hidden xl:flex w-[320px] border-l border-slate-200/80 flex-col bg-white shrink-0 overflow-hidden">
          {activeConversationId ? (
            <AIPanel conversationId={activeConversationId} />
          ) : null}
        </div>
      )}

      {/* Tablet Slide-over Drawer AI Panel (md to xl screen) */}
      <AnimatePresence>
        {aiPanelOpen && activeConversationId && (
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 220 }}
            className="hidden md:flex xl:hidden fixed inset-y-0 right-0 w-[340px] bg-white border-l border-slate-200 z-30 shadow-2xl flex-col"
          >
            <div className="flex items-center justify-between px-4 py-2 border-b border-slate-100 bg-slate-50">
              <span className="text-xs font-semibold text-slate-700">AI Assistant</span>
              <button
                onClick={() => setAIPanelOpen(false)}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:bg-slate-200"
              >
                <X size={15} />
              </button>
            </div>
            <div className="flex-1 overflow-hidden">
              <AIPanel conversationId={activeConversationId} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ─────────────────────────────────────────────────────────────
          2. MOBILE LAYOUT (<768px)
         ───────────────────────────────────────────────────────────── */}
      <div className="md:hidden flex flex-1 w-full h-full overflow-hidden">
        {mobileViewMode === 'list' ? (
          <div className="w-full h-full flex flex-col bg-white">
            <ConversationList />
          </div>
        ) : (
          <div className="w-full h-full flex flex-col bg-[#F0F2F5]">
            {activeConversationId ? (
              <ChatWindow conversationId={activeConversationId} />
            ) : (
              <EmptyChat />
            )}
          </div>
        )}
      </div>

      {/* Mobile AI Bottom Sheet (<768px) */}
      <AnimatePresence>
        {mobileAiSheetOpen && activeConversationId && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileAiSheetOpen(false)}
              className="md:hidden fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
            />
            {/* Bottom Sheet */}
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="md:hidden fixed bottom-0 left-0 right-0 h-[82vh] bg-white rounded-t-3xl z-50 flex flex-col shadow-2xl overflow-hidden"
            >
              {/* Drag Handle */}
              <div className="w-full flex flex-col items-center pt-3 pb-2 bg-slate-50 border-b border-slate-100 cursor-grab active:cursor-grabbing">
                <div className="w-12 h-1.5 rounded-full bg-slate-300 mb-2" />
                <div className="flex items-center justify-between w-full px-5">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-lg bg-[#DCFCE7] flex items-center justify-center">
                      <Bot size={14} className="text-[#25D366]" />
                    </div>
                    <span className="text-xs font-semibold text-slate-800">AI Assistant</span>
                  </div>
                  <button
                    onClick={() => setMobileAiSheetOpen(false)}
                    className="w-7 h-7 rounded-full bg-slate-200/60 flex items-center justify-center text-slate-500"
                  >
                    <X size={15} />
                  </button>
                </div>
              </div>

              {/* Content */}
              <div className="flex-1 overflow-hidden">
                <AIPanel conversationId={activeConversationId} />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

function EmptyChat() {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center px-8">
      <div className="w-16 h-16 rounded-2xl bg-[#25D366]/10 flex items-center justify-center mb-4">
        <svg width="32" height="32" viewBox="0 0 32 32" fill="#25D366">
          <path d="M16 2C8.28 2 2 8.28 2 16c0 2.46.65 4.77 1.8 6.77L2 30l7.48-1.76A13.9 13.9 0 0 0 16 30c7.72 0 14-6.28 14-14S23.72 2 16 2zm0 25.5c-2.12 0-4.12-.56-5.86-1.54l-.42-.25-4.44 1.04 1.08-4.32-.28-.44A11.46 11.46 0 0 1 4.5 16C4.5 9.6 9.6 4.5 16 4.5S27.5 9.6 27.5 16 22.4 27.5 16 27.5z" />
        </svg>
      </div>
      <h3 className="text-sm font-semibold text-slate-900 mb-1">
        Select a conversation
      </h3>
      <p className="text-xs text-slate-400 max-w-xs">
        Choose an employee from the list to start chatting and view AI suggestions
      </p>
    </div>
  );
}
