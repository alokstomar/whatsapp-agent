// ============================================================
// WhatsApp Employee Automation Platform — TypeScript Contracts
// ============================================================

// ─────────────────────────────────────────
// EMPLOYEE
// ─────────────────────────────────────────
export type EmployeeStatus = 'online' | 'offline' | 'away' | 'busy';

export interface Employee {
  id: string;
  name: string;
  phone: string;
  email: string;
  department: string;
  designation: string;
  profilePhoto: string | null;
  status: EmployeeStatus;
  lastSeen: string;
  joiningDate: string;
  totalMessages: number;
  avgReplyMinutes: number;
  messagesThisMonth: number;
  conversationsTotal: number;
}

// ─────────────────────────────────────────
// CONVERSATION
// ─────────────────────────────────────────
export type ConversationStatus = 'open' | 'resolved' | 'pending' | 'archived';

export interface Conversation {
  id: string;
  employeeId: string;
  employeeName: string;
  employeePhone: string;
  employeeDepartment: string;
  employeePhoto: string | null;
  employeeStatus: EmployeeStatus;
  status: ConversationStatus;
  lastMessage: string;
  lastMessageTime: string;
  lastMessageFrom: 'employee' | 'boss' | 'bot';
  unreadCount: number;
  aiStatus: 'active' | 'paused';
  automationEnabled: boolean;
  isPinned: boolean;
  tags: string[];
  notes: Note[];
  createdAt: string;
  updatedAt: string;
}

// ─────────────────────────────────────────
// MESSAGE
// ─────────────────────────────────────────
export type MessageFrom = 'employee' | 'boss' | 'bot';
export type MessageType = 'text' | 'image' | 'document' | 'audio' | 'template' | 'sticker';
export type MessageStatus = 'sending' | 'sent' | 'delivered' | 'read' | 'failed';

export interface MessageReaction {
  emoji: string;
  from: 'boss' | 'employee';
}

export interface Message {
  id: string;
  conversationId: string;
  from: MessageFrom;
  type: MessageType;
  text?: string;
  mediaUrl?: string;
  mediaName?: string;
  mediaSize?: number;
  templateName?: string;
  timestamp: string;
  status: MessageStatus;
  replyToId?: string;
  reactions?: MessageReaction[];
}

// ─────────────────────────────────────────
// NOTE
// ─────────────────────────────────────────
export interface Note {
  id: string;
  text: string;
  createdAt: string;
}

// ─────────────────────────────────────────
// AI ANALYSIS
// ─────────────────────────────────────────
export type Sentiment = 'positive' | 'neutral' | 'negative';
export type Intent = 'attendance' | 'leave' | 'meeting' | 'task' | 'support' | 'general';
export type AITone = 'professional' | 'friendly' | 'strict' | 'hindi' | 'english' | 'shorter' | 'longer';

export interface TimelineEvent {
  id: string;
  type: 'broadcast_sent' | 'employee_replied' | 'automation_triggered' | 'reminder_sent' | 'status_changed';
  description: string;
  timestamp: string;
}

export interface AIAnalysis {
  conversationId: string;
  summary: string;
  suggestedRepliesByTone: Record<AITone, string[]>;
  suggestedReplies: string[]; // default fallback
  sentiment: Sentiment;
  sentimentScore: number;
  urgency: 'low' | 'medium' | 'high' | 'critical';
  replyProbability: number; // 0–1
  conversationHealth: 'excellent' | 'good' | 'at_risk';
  responseTrend: 'improving' | 'stable' | 'declining';
  intent: Intent;
  intentConfidence: number;
  timeline: TimelineEvent[];
  generatedAt: string;
}

// ─────────────────────────────────────────
// AUTOMATION
// ─────────────────────────────────────────
export type AutomationStatus = 'active' | 'paused' | 'draft';
export type AutomationFrequency = 'daily' | 'weekly' | 'monthly' | 'custom';
export type TriggerType = 'schedule' | 'keyword' | 'inactivity' | 'date_field';

export interface Automation {
  id: string;
  name: string;
  description: string;
  triggerType: TriggerType;
  frequency: AutomationFrequency;
  scheduleTime: string;
  scheduleDays?: string[];
  message: string;
  recipientIds: string[];
  status: AutomationStatus;
  lastRunAt: string | null;
  nextRunAt: string | null;
  executionCount: number;
  successRate: number; // e.g. 98.5%
  failureCount: number;
  createdAt: string;
}

// ─────────────────────────────────────────
// BROADCAST
// ─────────────────────────────────────────
export type BroadcastStatus = 'draft' | 'scheduled' | 'sending' | 'sent' | 'failed';
export type BroadcastFrequency = 'once' | 'hourly' | 'every_2_hours' | 'daily' | 'weekly' | 'monthly';

export interface Broadcast {
  id: string;
  name: string;
  type: 'manual' | 'scheduled';
  status: BroadcastStatus;
  message: string;
  templateId: string | null;
  recipientIds: string[];
  audienceCount: number;
  frequency: BroadcastFrequency | null;
  scheduledAt: string | null;
  sentAt: string | null;
  createdAt: string;
  delivered: number;
  read: number;
  failed: number;
  replied: number;
}

// ─────────────────────────────────────────
// TEMPLATE & BROADCAST DRAFT SCHEMA
// ─────────────────────────────────────────
export type LanguageCode = 'en' | 'hi' | 'hinglish';
export type BroadcastSource = 'manual' | 'template' | 'ai' | 'duplicate' | 'future';
export type TemplateCategory = 'General' | 'Attendance' | 'Leave' | 'Meeting' | 'HR' | 'Holiday' | 'Salary' | 'Announcement' | 'Reminder';

export interface TemplateAttachment {
  id: string;
  name: string;
  type: 'image' | 'document' | 'video' | 'audio';
  url: string;
  size?: string;
}

export interface MessageTemplate {
  id: string;
  name: string;
  category: TemplateCategory;
  language: LanguageCode | 'English' | 'Hinglish' | 'Hindi';
  description: string;
  content: string;
  variables: string[];
  attachments?: TemplateAttachment[];
  isFavorite: boolean;
  lastUsedAt?: string;
  createdAt: string;
  updatedAt?: string;
  usageCount?: number;
}

export interface BroadcastComposerDraft {
  message: string;
  language: LanguageCode;
  attachmentIds: string[];
  selectedTemplateId: string | null;
  templateVersion?: string;
  lastAiAction?: string | null;
  previousMessageBeforeAi?: string | null;
  schedule?: {
    mode: 'INTERVAL' | 'MANUAL' | 'FOLLOW_UP';
    time?: string;
  } | null;
}

export interface BroadcastComposerState {
  draft: BroadcastComposerDraft | null;
  selectedTemplateId: string | null;
  selectedTemplate?: MessageTemplate | null;
  isDirty: boolean;
  lastUpdated: string | null;
  source: BroadcastSource;
}

export interface Template {
  id: string;
  name: string;
  category: TemplateCategory;
  body: string;
  variables: string[];
  usageCount: number;
  createdAt: string;
}

// ─────────────────────────────────────────
// REPORT ROW & EXPORT HISTORY
// ─────────────────────────────────────────
export interface ReportRow {
  employeeName: string;
  phone: string;
  department: string;
  message: string;
  reply: string;
  replyTimeMinutes: number;
  automation: string;
  status: string;
  date: string;
}

export interface ExportHistoryItem {
  id: string;
  fileName: string;
  type: string;
  recordsCount: number;
  exportedAt: string;
  fileSize: string;
}

// ─────────────────────────────────────────
// DASHBOARD
// ─────────────────────────────────────────
export interface DashboardStats {
  totalEmployees: number;
  messagesToday: number;
  pendingReplies: number;
  automationsRunning: number;
  messagesTrend: number;
  pendingTrend: number;
}

export interface ActivityItem {
  id: string;
  type: 'message' | 'broadcast' | 'automation' | 'reply';
  description: string;
  employeeName: string;
  employeePhoto: string | null;
  timestamp: string;
}

export interface ChartDataPoint {
  date: string;
  messages: number;
  replies: number;
  broadcasts: number;
}

// ─────────────────────────────────────────
// TOAST NOTIFICATION SYSTEM
// ─────────────────────────────────────────
export interface ToastNotification {
  id: string;
  title: string;
  description?: string;
  type: 'success' | 'error' | 'info';
}

// ─────────────────────────────────────────
// APP
// ─────────────────────────────────────────
export type Theme = 'light' | 'dark';
export type SidebarState = 'expanded' | 'collapsed';
export type MobileViewMode = 'list' | 'chat';
