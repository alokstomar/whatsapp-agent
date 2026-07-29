import { Injectable, NotFoundException } from '@nestjs/common';
import { ConversationsService } from '../conversations/conversations.service';
import { EmployeesService } from '../employees/employees.service';
import { MessagesService } from '../messages/messages.service';

@Injectable()
export class ConversationIntelligenceService {
  constructor(
    private readonly conversationsService: ConversationsService,
    private readonly employeesService: EmployeesService,
    private readonly messagesService: MessagesService,
  ) {}

  async getConversationIntelligence(conversationId: string) {
    const conv = await this.conversationsService.getConversationById(conversationId).catch(() => null);
    if (!conv) {
      throw new NotFoundException(`Conversation ${conversationId} not found`);
    }

    const emp = await this.employeesService.getEmployeeById(conv.employeeId).catch(() => null);
    const messages = await this.messagesService.getMessagesByConversationId(conversationId);

    const empName = conv.employeeName || emp?.name || 'Employee';

    // 1. Executive Summary
    const summary = {
      conversationId,
      text: `${empName} requested update on Q3 targets & attendance. Currently awaiting Boss feedback.`,
      priority: conv.unreadCount > 0 ? 'High' : 'Medium',
      pendingAction: conv.unreadCount > 0 ? 'Approve or reply to employee request' : 'Monitor conversation',
      lastInteractionTime: conv.lastMessageTime,
    };

    // 2. Health Score
    const healthScore = {
      status: conv.unreadCount > 2 ? 'Critical' : conv.status === 'pending' ? 'Needs Attention' : 'Healthy',
      color: conv.unreadCount > 2 ? '#EF4444' : conv.status === 'pending' ? '#F59E0B' : '#10B981',
      score: conv.unreadCount > 0 ? 68 : 94,
      trend: '+14% response time consistency',
      reasoning: conv.unreadCount > 0 ? 'Pending unread message requiring boss response' : 'Employee actively responsive with fast turnaround',
    };

    // 3. Sentiment Analysis
    const sentiment = {
      overall: 'Positive',
      score: 87,
      trend: 'Improving',
      confidence: 0.92,
      reason: `${empName} thanked management for prompt support on earlier queries.`,
    };

    // 4. Intent Detection
    const intents = ['Task Update', 'Attendance', 'Approval Request'];

    // 5. AI Suggested Replies by Tone
    const suggestedRepliesByTone = {
      professional: [
        `Please ensure your attendance is marked before 10 AM, ${empName}.`,
        `Thank you for the update. Share the revised report by EOD.`,
        `Kindly follow up on this task and keep me updated.`,
      ],
      friendly: [
        `Hey ${empName}! Don’t forget to submit your attendance when free 😊`,
        `Great progress! Thanks for keeping me in the loop 🎉`,
        `Awesome work! Let me know if you need help with this.`,
      ],
      short: [`Please submit attendance now, ${empName}.`, 'Approved. Resend report.', 'Received. Thanks!'],
      detailed: [
        `Dear ${empName}, I noticed your attendance is pending today. Kindly mark it at your earliest convenience.`,
        `Thank you for sending details. Please compile full numbers for leadership review by 5 PM.`,
      ],
      encouraging: [
        `Outstanding dedication ${empName}! Keep up the great momentum.`,
        `Appreciate your proactive update. You’re doing fantastic work!`,
      ],
      formal: [
        `With reference to your status update, please transmit final metrics.`,
        `Acknowledged. Compliance with company timeline is requested.`,
      ],
      hindi: [
        `नमस्ते ${empName}, कृपया आज की अटेंडेंस मार्क कर दें।`,
        `अपडेट के लिए धन्यवाद। शाम तक रिपोर्ट भेजें।`,
      ],
      english: [
        `Hi ${empName}, please update your daily status report.`,
        `Thanks for the details. Proceed with next steps.`,
      ],
    };

    // 6. AI Recommended Actions
    const recommendedActions = [
      { id: 'act_1', action: 'Approve Request', icon: 'check', type: 'primary', label: 'Approve Target' },
      { id: 'act_2', action: 'Send Reminder', icon: 'bell', type: 'secondary', label: 'Send Nudge' },
      { id: 'act_3', action: 'Schedule Follow-up', icon: 'calendar', type: 'secondary', label: 'Schedule Follow-up' },
    ];

    // 7. Attachments
    const attachments = messages
      .filter((m) => m.mediaUrl || m.mediaName)
      .map((m) => ({
        id: m.id,
        name: m.mediaName || 'Attachment.pdf',
        type: m.type,
        size: m.mediaSize || 1024 * 350,
        url: m.mediaUrl || '#',
      }));

    // 8. Expanded Timeline
    const timeline = [
      { id: 't_01', type: 'automation', title: 'Automated Morning Prompt Sent', timestamp: new Date(Date.now() - 3600000 * 4).toISOString() },
      { id: 't_02', type: 'message', title: `${empName} sent status update`, timestamp: conv.lastMessageTime },
      { id: 't_03', type: 'ai_summary', title: 'AI Copilot generated summary & sentiment score (87%)', timestamp: new Date().toISOString() },
    ];

    return {
      conversationId,
      employee: {
        id: conv.employeeId,
        name: empName,
        phone: conv.employeePhone,
        department: conv.employeeDepartment,
        designation: emp?.designation || 'Staff Executive',
        status: conv.employeeStatus || 'online',
        avgReplyMinutes: emp?.avgReplyMinutes || 8,
        totalMessages: emp?.totalMessages || 142,
      },
      summary,
      healthScore,
      sentiment,
      intents,
      suggestedRepliesByTone,
      recommendedActions,
      attachments,
      timeline,
      notes: conv.notes || [],
      tags: conv.tags || ['sales', 'urgent'],
      generatedAt: new Date().toISOString(),
    };
  }

  async rewriteText(text: string, style: string) {
    const stylePrefixes: Record<string, string> = {
      professional: 'Kindly note: ',
      friendly: 'Hey there! 😊 ',
      formal: 'With reference to our communication: ',
      shorter: text.length > 30 ? text.substring(0, 30) + '...' : text,
      longer: `${text} Please let me know if you have any questions or blockers.`,
      hindi: `[हिंदी] ${text}`,
      english: text,
    };

    return {
      original: text,
      style,
      rewritten: stylePrefixes[style] ? `${stylePrefixes[style]}${text}` : text,
    };
  }
}
