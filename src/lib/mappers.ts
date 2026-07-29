import type { Employee, Conversation, Message, Automation, Broadcast, AIAnalysis, DashboardStats, ActivityItem, ChartDataPoint, AITone } from '@/types';

import rawEmployees from '@/mock/employees.json';
import rawConversations from '@/mock/conversations.json';
import rawMessages from '@/mock/messages.json';
import rawAutomations from '@/mock/automations.json';
import rawBroadcasts from '@/mock/broadcasts.json';
import rawAI from '@/mock/ai.json';
import rawAnalytics from '@/mock/analytics.json';

// ─────────────────────────────────────────
// EMPLOYEES
// ─────────────────────────────────────────
export function getAllEmployees(): Employee[] {
  return rawEmployees as Employee[];
}

export function getEmployeeById(id: string): Employee | undefined {
  return (rawEmployees as Employee[]).find((e) => e.id === id);
}

// ─────────────────────────────────────────
// CONVERSATIONS
// ─────────────────────────────────────────
export function getAllConversations(): Conversation[] {
  return rawConversations as Conversation[];
}

export function getConversationById(id: string): Conversation | undefined {
  return (rawConversations as Conversation[]).find((c) => c.id === id);
}

// ─────────────────────────────────────────
// MESSAGES
// ─────────────────────────────────────────
type MessagesMap = Record<string, Message[]>;

export function getMessagesByConversationId(conversationId: string): Message[] {
  const map = rawMessages as MessagesMap;
  return map[conversationId] ?? generateFallbackMessages(conversationId);
}

function generateFallbackMessages(conversationId: string): Message[] {
  const conv = getAllConversations().find((c) => c.id === conversationId);
  if (!conv) return [];
  return [
    {
      id: `${conversationId}_fallback_01`,
      conversationId,
      from: 'bot',
      type: 'text',
      text: `Good morning ${conv.employeeName}! 👋 Wishing you a productive day. Please share your updates.`,
      timestamp: new Date(Date.now() - 3600000 * 4).toISOString(),
      status: 'read',
    },
    {
      id: `${conversationId}_fallback_02`,
      conversationId,
      from: 'employee',
      type: 'text',
      text: conv.lastMessage,
      timestamp: conv.lastMessageTime,
      status: 'delivered',
    },
  ];
}

// ─────────────────────────────────────────
// AI ANALYSIS
// ─────────────────────────────────────────
type AIMap = Record<string, any>;

export function getAIAnalysisByConversationId(conversationId: string): AIAnalysis {
  const map = rawAI as AIMap;
  const raw = map[conversationId];

  const conv = getConversationById(conversationId);
  const empName = conv?.employeeName || 'Employee';

  const defaultRepliesByTone: Record<AITone, string[]> = {
    professional: [
      `Please ensure your attendance is marked before 10 AM, ${empName}.`,
      `Thank you for the update. Please share the revised report by EOD.`,
      `Kindly follow up on this task and keep me updated.`,
    ],
    friendly: [
      `Hey ${empName}! Don't forget to submit your attendance when free 😊`,
      `Great progress! Thanks for keeping me in the loop 🎉`,
      `Awesome work! Let me know if you need any help with this.`,
    ],
    strict: [
      `Attendance submission is overdue. Submit immediately.`,
      `This task needs to be completed without further delay.`,
      `Ensure full compliance with company policy going forward.`,
    ],
    hindi: [
      `नमस्ते ${empName}, कृपया आज की अटेंडेंस मार्क कर दें।`,
      `अपडेट के लिए धन्यवाद। शाम तक रिपोर्ट भेजें।`,
      `काम बढ़िया चल रहा है, समय पर पूरा करें।`,
    ],
    english: [
      `Hi ${empName}, please update your daily status report.`,
      `Thanks for the details. Proceed with the next steps.`,
      `Acknowledged. Call me if there are any blockers.`,
    ],
    shorter: [
      `Please submit attendance now.`,
      `Approved. Resend report.`,
      `Received. Thanks!`,
    ],
    longer: [
      `Dear ${empName}, I noticed your attendance is pending today. Kindly mark it at your earliest convenience to avoid missing cutoff.`,
      `Thank you for sending the updated details. Please compile the full numbers and reshare by 5 PM for leadership review.`,
      `Acknowledged. Great work handling this situation promptly. Keep up the good momentum!`,
    ],
  };

  if (raw) {
    return {
      conversationId,
      summary: raw.summary || `Conversation with ${empName} regarding daily work status and tasks.`,
      suggestedRepliesByTone: raw.suggestedRepliesByTone || defaultRepliesByTone,
      suggestedReplies: raw.suggestedReplies || defaultRepliesByTone.professional,
      sentiment: raw.sentiment || 'neutral',
      sentimentScore: raw.sentimentScore ?? 0.7,
      urgency: raw.urgency || (raw.sentiment === 'negative' ? 'high' : 'medium'),
      replyProbability: raw.replyProbability ?? 0.88,
      conversationHealth: raw.conversationHealth || (raw.sentiment === 'negative' ? 'at_risk' : 'excellent'),
      responseTrend: raw.responseTrend || 'stable',
      intent: raw.intent || 'attendance',
      intentConfidence: raw.intentConfidence ?? 0.85,
      timeline: raw.timeline || [],
      generatedAt: raw.generatedAt || new Date().toISOString(),
    };
  }

  return {
    conversationId,
    summary: `${empName} has been active in communication today. Pending attendance confirmation and task status update.`,
    suggestedRepliesByTone: defaultRepliesByTone,
    suggestedReplies: defaultRepliesByTone.professional,
    sentiment: 'neutral',
    sentimentScore: 0.65,
    urgency: 'medium',
    replyProbability: 0.82,
    conversationHealth: 'good',
    responseTrend: 'stable',
    intent: 'attendance',
    intentConfidence: 0.78,
    timeline: [
      { id: `tl_${conversationId}_1`, type: 'automation_triggered', description: 'Morning greeting sent automatically', timestamp: new Date(Date.now() - 3600000 * 3).toISOString() },
      { id: `tl_${conversationId}_2`, type: 'employee_replied', description: `${empName} replied to status query`, timestamp: new Date(Date.now() - 3600000 * 1).toISOString() },
    ],
    generatedAt: new Date().toISOString(),
  };
}

// ─────────────────────────────────────────
// AUTOMATIONS
// ─────────────────────────────────────────
export function getAllAutomations(): Automation[] {
  return (rawAutomations as any[]).map((a) => ({
    ...a,
    successRate: a.successRate ?? (a.executionCount > 0 ? 98.4 : 100),
    failureCount: a.failureCount ?? (a.executionCount > 0 ? Math.floor(a.executionCount * 0.016) : 0),
  }));
}

export function getAutomationById(id: string): Automation | undefined {
  return getAllAutomations().find((a) => a.id === id);
}

// ─────────────────────────────────────────
// BROADCASTS
// ─────────────────────────────────────────
export function getAllBroadcasts(): Broadcast[] {
  return rawBroadcasts as Broadcast[];
}

// ─────────────────────────────────────────
// ANALYTICS / DASHBOARD
// ─────────────────────────────────────────
type AnalyticsData = {
  stats: DashboardStats;
  chartData: ChartDataPoint[];
  recentActivity: ActivityItem[];
};

export function getDashboardStats(): DashboardStats {
  return (rawAnalytics as AnalyticsData).stats;
}

export function getChartData(): ChartDataPoint[] {
  return (rawAnalytics as AnalyticsData).chartData;
}

export function getRecentActivity(): ActivityItem[] {
  return (rawAnalytics as AnalyticsData).recentActivity;
}
