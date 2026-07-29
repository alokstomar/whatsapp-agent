import { Injectable } from '@nestjs/common';
import { ConversationsService } from '../conversations/conversations.service';
import { EmployeesService } from '../employees/employees.service';

@Injectable()
export class ReportsService {
  constructor(
    private readonly conversationsService: ConversationsService,
    private readonly employeesService: EmployeesService,
  ) {}

  async getReportData(type: string, range: string) {
    const convs = await this.conversationsService.getConversations();
    const emps = (await this.employeesService.getAllEmployees({})).data;

    const reportRows = convs.map((conv) => {
      const emp = emps.find((e) => e.id === conv.employeeId);
      return {
        employeeName: conv.employeeName,
        phone: conv.employeePhone,
        department: conv.employeeDepartment,
        message: conv.lastMessage,
        reply: conv.lastMessageFrom === 'boss' ? conv.lastMessage : '—',
        replyTimeMinutes: emp?.avgReplyMinutes ?? 12,
        automation: conv.automationEnabled ? 'Enabled' : 'Disabled',
        status: conv.status,
        date: conv.lastMessageTime.split('T')[0],
      };
    });

    return {
      type: type || 'conversations',
      range: range || '30',
      totalRecords: reportRows.length,
      rows: reportRows,
    };
  }
}
