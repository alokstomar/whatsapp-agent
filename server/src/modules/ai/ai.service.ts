import { Injectable } from '@nestjs/common';
import { ConversationsService } from '../conversations/conversations.service';

@Injectable()
export class AiService {
  constructor(private readonly conversationsService: ConversationsService) {}

  async getAnalysis(conversationId: string) {
    const conv = await this.conversationsService.getConversationById(conversationId).catch(() => null);
    const empName = conv?.employeeName || 'Employee';

    return {
      conversationId,
      summary: `Conversation with ${empName} regarding daily work status and tasks. Active communication maintained.`,
      suggestedRepliesByTone: {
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
          `Thanks for the details. Proceed with next steps.`,
          `Acknowledged. Call me if there are blockers.`,
        ],
        shorter: [`Please submit attendance now, ${empName}.`, 'Approved. Resend report.', 'Received. Thanks!'],
        longer: [
          `Dear ${empName}, I noticed your attendance is pending today. Kindly mark it at your earliest convenience.`,
          `Thank you for sending details. Please compile full numbers for leadership review by 5 PM.`,
        ],
      },
      suggestedReplies: [
        `Please ensure your attendance is marked before 10 AM, ${empName}.`,
        `Thank you for the update. Share the revised report by EOD.`,
      ],
      sentiment: 'neutral',
      sentimentScore: 0.72,
      urgency: 'medium',
      replyProbability: 0.88,
      conversationHealth: 'good',
      responseTrend: 'stable',
      intent: 'attendance',
      intentConfidence: 0.85,
      timeline: [
        { id: `tl_${conversationId}_1`, type: 'automation_triggered', description: 'Morning greeting sent automatically', timestamp: new Date(Date.now() - 3600000 * 3).toISOString() },
        { id: `tl_${conversationId}_2`, type: 'employee_replied', description: `${empName} replied to status query`, timestamp: new Date(Date.now() - 3600000 * 1).toISOString() },
      ],
      generatedAt: new Date().toISOString(),
    };
  }

  async rewriteMessage(text: string, tone: string) {
    return {
      original: text,
      tone,
      rewritten: `[${tone.toUpperCase()}] ${text}`,
    };
  }
}
