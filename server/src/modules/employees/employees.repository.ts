import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

export interface EmployeeEntity {
  id: string;
  name: string;
  phone: string;
  email: string;
  department: string;
  designation: string;
  profilePhoto: string | null;
  status: 'online' | 'offline' | 'away' | 'busy';
  lastSeen: string;
  joiningDate: string;
  totalMessages: number;
  avgReplyMinutes: number;
  messagesThisMonth: number;
  conversationsTotal: number;
  version: number;
}

@Injectable()
export class EmployeesRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(): Promise<EmployeeEntity[]> {
    const records = await this.prisma.employee.findMany({
      where: { deletedAt: null },
      orderBy: { createdAt: 'desc' },
    });

    return records.map((e) => this.mapToEntity(e));
  }

  async findById(id: string): Promise<EmployeeEntity | undefined> {
    const record = await this.prisma.employee.findFirst({
      where: { id, deletedAt: null },
    });
    return record ? this.mapToEntity(record) : undefined;
  }

  async create(data: {
    name: string;
    phone: string;
    email: string;
    department: string;
    designation?: string;
  }): Promise<EmployeeEntity> {
    const created = await this.prisma.employee.create({
      data: {
        name: data.name,
        phone: data.phone,
        email: data.email,
        department: data.department || 'Operations',
        designation: data.designation || 'Staff Member',
        status: 'online',
        joiningDate: new Date(),
      },
    });

    return this.mapToEntity(created);
  }

  async update(id: string, updates: Partial<EmployeeEntity>): Promise<EmployeeEntity | undefined> {
    const updated = await this.prisma.employee.update({
      where: { id },
      data: {
        name: updates.name,
        phone: updates.phone,
        email: updates.email,
        department: updates.department,
        designation: updates.designation,
        status: updates.status,
      },
    });
    return this.mapToEntity(updated);
  }

  async deleteMany(ids: string[]): Promise<{ count: number }> {
    const result = await this.prisma.employee.deleteMany({
      where: { id: { in: ids } },
    });
    return { count: result.count };
  }

  private mapToEntity(e: any): EmployeeEntity {
    return {
      id: e.id,
      name: e.name,
      phone: e.phone,
      email: e.email,
      department: e.department,
      designation: e.designation,
      profilePhoto: e.profilePhoto || null,
      status: (e.status as any) || 'online',
      lastSeen: e.lastSeen ? new Date(e.lastSeen).toISOString() : new Date().toISOString(),
      joiningDate: e.joiningDate ? new Date(e.joiningDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
      totalMessages: e.totalMessages ?? 0,
      avgReplyMinutes: e.avgReplyMinutes ?? 10,
      messagesThisMonth: e.messagesThisMonth ?? 0,
      conversationsTotal: 0,
      version: e.version ?? 1,
    };
  }
}
