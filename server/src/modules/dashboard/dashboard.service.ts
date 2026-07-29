import { Injectable } from '@nestjs/common';
import { EmployeesService } from '../employees/employees.service';
import { ConversationsService } from '../conversations/conversations.service';
import { AutomationsService } from '../automations/automations.service';
import { BroadcastsService } from '../broadcasts/services/broadcasts.service';
import { HealthService } from '../health/health.service';

@Injectable()
export class DashboardService {
  constructor(
    private readonly employeesService: EmployeesService,
    private readonly conversationsService: ConversationsService,
    private readonly automationsService: AutomationsService,
    private readonly broadcastsService: BroadcastsService,
    private readonly healthService: HealthService,
  ) {}

  async getExecutiveDashboard() {
    // Parallel data aggregation from live services
    const [employeesRes, conversations, automations, broadcasts, health] = await Promise.all([
      this.employeesService.getAllEmployees({ limit: 100 }),
      this.conversationsService.getConversations(),
      this.automationsService.getAllAutomations(),
      this.broadcastsService.getAllBroadcasts(),
      this.healthService.getSystemHealth(),
    ]);

    const employees = employeesRes.data;

    // 1. Executive Overview Stats
    const totalEmployees = employees.length;
    const activeConversations = conversations.filter((c) => c.status === 'open' || c.status === 'pending').length;
    const pendingReplies = conversations.filter((c) => c.status === 'pending').length;
    const unreadMessages = conversations.reduce((acc, c) => acc + (c.unreadCount || 0), 0);
    const runningAutomations = automations.filter((a) => a.status === 'active').length;
    const activeBroadcasts = broadcasts.filter((b) => b.status === 'sending' || b.status === 'scheduled').length;

    // 2. AI Morning Briefing — dynamic based on live data
    const pendingConversations = conversations.filter((c) => c.status === 'pending');
    const silentEmployees = conversations.filter((c) => c.unreadCount > 0);

    const morningBriefing = {
      title: 'Good Morning, Boss 👋',
      overnightSummary: totalEmployees === 0
        ? 'Add your first employee to start managing your team via WhatsApp.'
        : `${totalEmployees} employees registered. ${activeConversations} active conversations. ${pendingReplies} require your attention.`,
      keyChanges: pendingConversations.slice(0, 3).map(
        (c) => `${c.employeeName} has a pending reply in ${c.employeeDepartment}.`
      ),
      highPriorityEvents: pendingConversations.slice(0, 2).map((c, i) => ({
        id: `ev_${i + 1}`,
        type: 'pending_reply',
        message: `${c.employeeName} waiting for reply (${c.unreadCount} unread)`,
        urgency: c.unreadCount > 2 ? 'high' : 'medium',
      })),
      suggestedNextActions: [
        totalEmployees === 0 ? 'Add your first employee via the Employees section.' : `Review ${pendingReplies} pending conversations.`,
        automations.length === 0 ? 'Create an automation workflow for attendance reminders.' : `${runningAutomations} automations running.`,
        broadcasts.length === 0 ? 'Create your first broadcast campaign.' : `${broadcasts.length} broadcast campaigns created.`,
      ],
    };

    // 3. AI Proactive Recommendations — built from live data
    const aiRecommendations = [
      ...silentEmployees.slice(0, 3).map((c, i) => ({
        id: `rec_${i + 1}`,
        category: 'Pending Reply',
        title: `Reply to ${c.employeeName}`,
        description: `${c.employeeName} has ${c.unreadCount} unread message${c.unreadCount > 1 ? 's' : ''} awaiting your response.`,
        impact: c.unreadCount > 1 ? 'High' : 'Medium',
        actionLabel: 'Open Chat',
        targetId: c.id,
      })),
      ...(automations.length === 0 ? [{
        id: 'rec_setup',
        category: 'Setup',
        title: 'Create Your First Automation',
        description: 'Set up a daily attendance reminder to keep your team engaged.',
        impact: 'High',
        actionLabel: 'Create Automation',
        targetId: null,
      }] : []),
    ].slice(0, 3);

    // 4. Employees Requiring Attention — from live employee data
    const employeesRequiringAttention = employees
      .filter((e: any) => e.status === 'offline')
      .slice(0, 4)
      .map((e: any) => ({
        id: e.id,
        name: e.name,
        department: e.department,
        designation: e.designation,
        phone: e.phone,
        status: e.status,
        lastReply: e.lastSeen,
        priorityScore: 88,
        suggestedAction: 'Send Attendance Reminder',
      }));

    // 5. Conversation Health Metrics — live data
    const conversationHealth = {
      healthy: conversations.filter((c) => c.status === 'open' && c.unreadCount === 0).length,
      warning: conversations.filter((c) => c.status === 'pending').length,
      critical: conversations.filter((c) => c.unreadCount > 3).length,
      healthTrend: conversations.length === 0 ? 'No data yet' : `${activeConversations} active conversations`,
    };

    // 6. Automation Status Overview — live data
    const automationStatus = {
      running: runningAutomations,
      scheduled: automations.filter((a) => a.status === 'active' && a.nextRunAt).length,
      failed: automations.reduce((acc, a) => acc + (a.failureCount || 0), 0),
      overallSuccessRate: automations.length === 0 ? 0 :
        automations.reduce((sum, a) => sum + (a.successRate || 0), 0) / automations.length,
      workflows: automations,
    };

    // 7. Broadcast Performance Overview — live data
    const broadcastPerformance = {
      totalCampaigns: broadcasts.length,
      avgDeliveryRate: broadcasts.length === 0 ? 0 :
        broadcasts.reduce((sum, b) => sum + (b.audienceCount > 0 ? (b.delivered / b.audienceCount) * 100 : 0), 0) / broadcasts.length,
      avgReadRate: broadcasts.length === 0 ? 0 :
        broadcasts.reduce((sum, b) => sum + (b.delivered > 0 ? (b.read / b.delivered) * 100 : 0), 0) / broadcasts.length,
      avgReplyRate: 0,
      campaigns: broadcasts,
    };

    // 8. Live AI Activity Timeline — real events only
    const aiTimeline = conversations.slice(0, 4).map((c, i) => ({
      id: `t_${i + 1}`,
      time: new Date(c.lastMessageTime || Date.now()).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      title: `${c.employeeName} — ${c.lastMessage?.slice(0, 50) || 'New message'}`,
      category: 'Message',
      type: c.unreadCount > 0 ? 'warning' : 'info',
    }));

    return {
      overview: {
        totalEmployees,
        activeConversations,
        pendingReplies,
        unreadMessages,
        runningAutomations,
        activeBroadcasts,
        systemHealthStatus: health.status,
      },
      morningBriefing,
      aiRecommendations,
      employeesRequiringAttention,
      conversationHealth,
      automationStatus,
      broadcastPerformance,
      aiTimeline,
      meta: {
        generatedAt: new Date().toISOString(),
      },
    };
  }
}
