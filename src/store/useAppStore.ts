'use client';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { sendMessageApi } from '@/lib/api';
import type {
  Conversation, Message, Automation, Broadcast, Theme, MobileViewMode, ToastNotification,
  BroadcastComposerState, MessageTemplate, BroadcastSource, LanguageCode, TemplateAttachment
} from '@/types';

function normalizeLanguageCode(lang?: string): LanguageCode {
  if (!lang) return 'en';
  const lower = lang.toLowerCase();
  if (lower === 'hindi' || lower === 'hi') return 'hi';
  if (lower === 'hinglish') return 'hinglish';
  return 'en';
}

const DEFAULT_COMPOSER_STATE: BroadcastComposerState = {
  draft: null,
  selectedTemplateId: null,
  selectedTemplate: null,
  isDirty: false,
  lastUpdated: null,
  source: 'manual',
};

interface AppStore {
  // Theme
  theme: Theme;
  toggleTheme: () => void;

  // Sidebar & Navigation
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;
  mobileNavOpen: boolean;
  setMobileNavOpen: (open: boolean) => void;

  // Mobile Inbox Screen state ('list' | 'chat') & AI Bottom Sheet
  mobileViewMode: MobileViewMode;
  setMobileViewMode: (mode: MobileViewMode) => void;
  mobileAiSheetOpen: boolean;
  setMobileAiSheetOpen: (open: boolean) => void;

  // Inbox
  conversations: Conversation[];
  activeConversationId: string | null;
  messages: Record<string, Message[]>;
  inboxFilter: 'all' | 'unread' | 'pending' | 'resolved' | 'archived';
  inboxSearch: string;
  aiPanelOpen: boolean;

  setConversations: (conversations: Conversation[]) => void;
  setMessagesForConversation: (conversationId: string, messages: Message[]) => void;
  setActiveConversation: (id: string) => void;
  setInboxFilter: (filter: AppStore['inboxFilter']) => void;
  setInboxSearch: (q: string) => void;
  setAIPanelOpen: (open: boolean) => void;
  sendMessage: (conversationId: string, text: string) => void;
  receiveInboundMessage: (conversationId: string, text: string, type?: string, mediaUrl?: string) => void;
  updateMessageStatus: (messageId: string, status: 'sent' | 'delivered' | 'read' | 'failed') => void;
  addReaction: (conversationId: string, messageId: string, emoji: string) => void;
  toggleAutoReply: (conversationId: string) => void;
  addNote: (conversationId: string, text: string) => void;

  // Bulk Employee Selection
  selectedEmployeeIds: string[];
  toggleEmployeeSelection: (id: string) => void;
  selectAllEmployees: (ids: string[]) => void;
  clearEmployeeSelection: () => void;

  // Automations
  automations: Automation[];
  setAutomations: (automations: Automation[]) => void;
  toggleAutomation: (id: string) => void;

  // Broadcasts & Broadcast Composer State
  broadcasts: Broadcast[];
  setBroadcasts: (broadcasts: Broadcast[]) => void;
  broadcastComposer: BroadcastComposerState;
  recentTemplateIds: string[];

  setComposerTemplate: (template: MessageTemplate, source?: BroadcastSource) => void;
  setComposerTemplateId: (templateId: string, source?: BroadcastSource) => void;
  updateComposerMessage: (message: string) => void;
  updateComposerLanguage: (language: LanguageCode) => void;
  updateComposerAttachmentIds: (attachmentIds: string[]) => void;
  updateComposerAttachments: (attachments: TemplateAttachment[]) => void;
  applyAiAction: (actionKey: string, transformedText: string) => void;
  undoAiAction: () => void;
  restorePreviousComposerState: (prevState: BroadcastComposerState) => void;
  clearComposer: () => void;
  trackTemplateUsage: (templateId: string) => void;

  // Toast notifications
  toasts: ToastNotification[];
  addToast: (toast: Omit<ToastNotification, 'id'>) => void;
  removeToast: (id: string) => void;
}

export const useAppStore = create<AppStore>()(
  persist(
    (set, get) => ({
      // Theme
      theme: 'light',
      toggleTheme: () =>
        set((s) => ({
          theme: s.theme === 'light' ? 'dark' : 'light',
        })),

      // Sidebar
      sidebarOpen: true,
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
      mobileNavOpen: false,
      setMobileNavOpen: (open) => set({ mobileNavOpen: open }),

      // Mobile view
      mobileViewMode: 'list',
      setMobileViewMode: (mode) => set({ mobileViewMode: mode }),
      mobileAiSheetOpen: false,
      setMobileAiSheetOpen: (open) => set({ mobileAiSheetOpen: open }),

      // Inbox — starts empty, populated by API
      conversations: [],
      activeConversationId: null,
      messages: {},
      inboxFilter: 'all',
      inboxSearch: '',
      aiPanelOpen: true,

      setConversations: (conversations) => set({ conversations }),

      setActiveConversation: (id) => {
        set((s) => ({
          activeConversationId: id,
          mobileViewMode: 'chat',
          conversations: s.conversations.map((c) =>
            c.id === id ? { ...c, unreadCount: 0 } : c
          ),
        }));
      },

      setConversations: (conversations) => set({ conversations }),
      setMessagesForConversation: (conversationId, newMsgs) =>
        set((s) => ({
          messages: {
            ...s.messages,
            [conversationId]: newMsgs,
          },
        })),
      setInboxFilter: (filter) => set({ inboxFilter: filter }),
      setInboxSearch: (inboxSearch) => set({ inboxSearch }),
      setAIPanelOpen: (aiPanelOpen) => set({ aiPanelOpen }),

      sendMessage: (conversationId, text) => {
        if (!text.trim()) return;
        const newMsg: Message = {
          id: `msg_${Date.now()}`,
          conversationId,
          from: 'boss',
          type: 'text',
          text,
          timestamp: new Date().toISOString(),
          status: 'sent',
          reactions: [],
        };
        set((s) => ({
          messages: {
            ...s.messages,
            [conversationId]: [...(s.messages[conversationId] ?? []), newMsg],
          },
          conversations: s.conversations.map((c) =>
            c.id === conversationId
              ? {
                  ...c,
                  lastMessage: text,
                  lastMessageTime: newMsg.timestamp,
                  lastMessageFrom: 'boss',
                  updatedAt: newMsg.timestamp,
                }
              : c
          ),
        }));
        sendMessageApi(conversationId, text).catch(() => {});
        // Update local UI immediately
        setTimeout(() => {
          set((s) => ({
            messages: {
              ...s.messages,
              [conversationId]: (s.messages[conversationId] ?? []).map((m) =>
                m.id === newMsg.id ? { ...m, status: 'delivered' } : m
              ),
            },
          }));
        }, 1000);
      },

      receiveInboundMessage: (conversationId, text, type = 'text', mediaUrl) => {
        const inMsg: Message = {
          id: `msg_in_${Date.now()}`,
          conversationId,
          from: 'employee',
          type: type as any,
          text,
          mediaUrl,
          timestamp: new Date().toISOString(),
          status: 'delivered',
        };

        set((s) => {
          const list = s.messages[conversationId] ?? [];
          return {
            messages: {
              ...s.messages,
              [conversationId]: [...list, inMsg],
            },
            conversations: s.conversations.map((c) =>
              c.id === conversationId
                ? {
                    ...c,
                    lastMessage: text,
                    lastMessageTime: inMsg.timestamp,
                    lastMessageFrom: 'employee',
                    unreadCount: c.id === s.activeConversationId ? 0 : c.unreadCount + 1,
                    updatedAt: inMsg.timestamp,
                  }
                : c
            ),
          };
        });
      },

      updateMessageStatus: (messageId, status) => {
        set((s) => {
          const updatedMessages: Record<string, Message[]> = {};
          for (const [cId, msgs] of Object.entries(s.messages)) {
            updatedMessages[cId] = msgs.map((m) => (m.id === messageId ? { ...m, status } : m));
          }
          return { messages: updatedMessages };
        });
      },

      addReaction: (conversationId, messageId, emoji) => {
        set((s) => ({
          messages: {
            ...s.messages,
            [conversationId]: (s.messages[conversationId] ?? []).map((m) => {
              if (m.id !== messageId) return m;
              const existing = m.reactions ?? [];
              const filtered = existing.filter((r) => r.from !== 'boss');
              return {
                ...m,
                reactions: [...filtered, { emoji, from: 'boss' }],
              };
            }),
          },
        }));
        get().addToast({ title: 'Reaction added', description: `Reacted with ${emoji}`, type: 'success' });
      },

      toggleAutoReply: (conversationId) => {
        let isEnabled = false;
        set((s) => ({
          conversations: s.conversations.map((c) => {
            if (c.id === conversationId) {
              isEnabled = !c.automationEnabled;
              return { ...c, automationEnabled: isEnabled };
            }
            return c;
          }),
        }));
        get().addToast({
          title: isEnabled ? 'Auto-Reply Enabled' : 'Auto-Reply Paused',
          description: isEnabled ? 'AI will auto-respond to incoming employee messages.' : 'Manual mode active.',
          type: 'info',
        });
      },

      addNote: (conversationId, text) => {
        const note = {
          id: `note_${Date.now()}`,
          text,
          createdAt: new Date().toISOString(),
        };
        set((s) => ({
          conversations: s.conversations.map((c) =>
            c.id === conversationId
              ? { ...c, notes: [...c.notes, note] }
              : c
          ),
        }));
        get().addToast({ title: 'Note added', description: 'Internal note saved successfully.', type: 'success' });
      },

      // Bulk Selection
      selectedEmployeeIds: [],
      toggleEmployeeSelection: (id) =>
        set((s) => ({
          selectedEmployeeIds: s.selectedEmployeeIds.includes(id)
            ? s.selectedEmployeeIds.filter((x) => x !== id)
            : [...s.selectedEmployeeIds, id],
        })),
      selectAllEmployees: (ids) => set({ selectedEmployeeIds: ids }),
      clearEmployeeSelection: () => set({ selectedEmployeeIds: [] }),

      // Automations — starts empty, populated by API
      automations: [],
      setAutomations: (automations) => set({ automations }),
      toggleAutomation: (id) => {
        let newStatus = '';
        set((s) => ({
          automations: s.automations.map((a) => {
            if (a.id === id) {
              newStatus = a.status === 'active' ? 'paused' : 'active';
              return { ...a, status: newStatus as any };
            }
            return a;
          }),
        }));
        get().addToast({
          title: `Automation ${newStatus === 'active' ? 'Activated' : 'Paused'}`,
          type: 'success',
        });
      },

      // Broadcasts — starts empty, populated by API
      broadcasts: [],
      setBroadcasts: (broadcasts) => set({ broadcasts }),
      broadcastComposer: DEFAULT_COMPOSER_STATE,
      recentTemplateIds: [],

      setComposerTemplate: (template, source = 'template') => {
        const langCode = normalizeLanguageCode(template.language);
        const attachmentIds = template.attachments ? template.attachments.map((a) => a.id) : [];
        const draft = {
          message: template.content,
          language: langCode,
          attachmentIds,
          selectedTemplateId: template.id,
        };
        set((s) => ({
          broadcastComposer: {
            draft,
            selectedTemplateId: template.id,
            selectedTemplate: template,
            isDirty: false,
            lastUpdated: new Date().toISOString(),
            source,
          },
          recentTemplateIds: [template.id, ...s.recentTemplateIds.filter((id) => id !== template.id)].slice(0, 5),
        }));
      },

      setComposerTemplateId: (templateId, source = 'template') => {
        set((s) => ({
          broadcastComposer: {
            ...s.broadcastComposer,
            selectedTemplateId: templateId,
            lastUpdated: new Date().toISOString(),
            source,
          },
          recentTemplateIds: [templateId, ...s.recentTemplateIds.filter((id) => id !== templateId)].slice(0, 5),
        }));
      },

      updateComposerMessage: (message) => {
        set((s) => {
          const currentDraft = s.broadcastComposer.draft;
          const orig = s.broadcastComposer.selectedTemplate;
          const newDraft = {
            message,
            language: currentDraft?.language || 'en',
            attachmentIds: currentDraft?.attachmentIds || [],
            selectedTemplateId: currentDraft?.selectedTemplateId || s.broadcastComposer.selectedTemplateId,
            lastAiAction: currentDraft?.lastAiAction || null,
            previousMessageBeforeAi: currentDraft?.previousMessageBeforeAi || null,
          };
          const isDirty = orig ? orig.content !== message : false;
          return {
            broadcastComposer: {
              ...s.broadcastComposer,
              draft: newDraft,
              isDirty,
              lastUpdated: new Date().toISOString(),
            },
          };
        });
      },

      updateComposerLanguage: (language) => {
        set((s) => ({
          broadcastComposer: {
            ...s.broadcastComposer,
            draft: s.broadcastComposer.draft
              ? { ...s.broadcastComposer.draft, language }
              : { message: '', language, attachmentIds: [], selectedTemplateId: null },
            lastUpdated: new Date().toISOString(),
          },
        }));
      },

      updateComposerAttachmentIds: (attachmentIds) => {
        set((s) => ({
          broadcastComposer: {
            ...s.broadcastComposer,
            draft: s.broadcastComposer.draft
              ? { ...s.broadcastComposer.draft, attachmentIds }
              : { message: '', language: 'en', attachmentIds, selectedTemplateId: null },
            lastUpdated: new Date().toISOString(),
          },
        }));
      },

      updateComposerAttachments: (attachments) => {
        set((s) => ({
          broadcastComposer: {
            ...s.broadcastComposer,
            draft: s.broadcastComposer.draft
              ? {
                  ...s.broadcastComposer.draft,
                  attachmentIds: attachments.map((a) => a.id),
                }
              : { message: '', language: 'en', attachmentIds: attachments.map((a) => a.id), selectedTemplateId: null },
            lastUpdated: new Date().toISOString(),
          },
        }));
      },

      applyAiAction: (actionKey, transformedText) => {
        set((s) => {
          const currentMsg = s.broadcastComposer.draft?.message || '';
          return {
            broadcastComposer: {
              ...s.broadcastComposer,
              draft: {
                ...s.broadcastComposer.draft!,
                message: transformedText,
                lastAiAction: actionKey,
                previousMessageBeforeAi: currentMsg,
              },
              isDirty: true,
              lastUpdated: new Date().toISOString(),
            },
          };
        });
      },

      undoAiAction: () => {
        set((s) => {
          const prev = s.broadcastComposer.draft?.previousMessageBeforeAi;
          if (!prev) return s;
          return {
            broadcastComposer: {
              ...s.broadcastComposer,
              draft: {
                ...s.broadcastComposer.draft!,
                message: prev,
                lastAiAction: null,
                previousMessageBeforeAi: null,
              },
              isDirty: false,
              lastUpdated: new Date().toISOString(),
            },
          };
        });
      },

      restorePreviousComposerState: (prevState) => {
        set({ broadcastComposer: prevState });
      },

      clearComposer: () => {
        set({ broadcastComposer: DEFAULT_COMPOSER_STATE });
      },

      trackTemplateUsage: (templateId) => {
        set((s) => ({
          recentTemplateIds: [templateId, ...s.recentTemplateIds.filter((id) => id !== templateId)].slice(0, 5),
        }));
      },

      // Toasts
      toasts: [],
      addToast: (toast) => {
        const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2)}`;
        set((s) => ({ toasts: [...s.toasts, { ...toast, id }] }));
        setTimeout(() => get().removeToast(id), 4000);
      },
      removeToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
    }),
    {
      name: 'whatsapp-agent-store',
      partialize: (s) => ({
        theme: s.theme,
        sidebarOpen: s.sidebarOpen,
        broadcastComposer: s.broadcastComposer,
        recentTemplateIds: s.recentTemplateIds,
      }),
    }
  )
);
