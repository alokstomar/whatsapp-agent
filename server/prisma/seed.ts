import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const rawEmployees = require('../src/mock/employees.json');
const rawConversations = require('../src/mock/conversations.json');
const rawMessages = require('../src/mock/messages.json');
const rawAutomations = require('../src/mock/automations.json');
const rawBroadcasts = require('../src/mock/broadcasts.json');

async function main() {
  console.log('🌱 Starting Prisma Database Seed...');

  // 1. Boss User
  const passwordHash = await bcrypt.hash('password123', 10);
  await prisma.user.upsert({
    where: { email: 'admin@company.com' },
    update: {},
    create: {
      email: 'admin@company.com',
      passwordHash,
      name: 'The Boss',
      role: 'BOSS',
    },
  });
  console.log('✅ Boss account created: admin@company.com');

  // 2. Feature Flags
  const flags = [
    { key: 'AI_ENGINE_ENABLED', enabled: true, description: 'OpenAI Copilot capability' },
    { key: 'AUTOMATIONS_ENABLED', enabled: true, description: 'BullMQ automated workflows' },
    { key: 'BROADCASTS_ENABLED', enabled: true, description: 'Mass WhatsApp campaign engine' },
    { key: 'EXCEL_REPORTS_ENABLED', enabled: true, description: 'ExcelJS reporting engine' },
    { key: 'AUDIT_LOGGING_ENABLED', enabled: true, description: 'Enterprise security audit trail' },
  ];

  for (const flag of flags) {
    await prisma.featureFlag.upsert({
      where: { key: flag.key },
      update: { enabled: flag.enabled },
      create: flag,
    });
  }
  console.log('✅ Feature flags seeded.');

  // 3. Employees (Starts Empty for Production Database)
  console.log('✅ Employee table initialized (0 mock records).');

  // 4. Conversations
  for (const conv of rawConversations) {
    await prisma.conversation.upsert({
      where: { id: conv.id },
      update: {},
      create: {
        id: conv.id,
        employeeId: conv.employeeId,
        status: conv.status,
        lastMessage: conv.lastMessage,
        lastMessageTime: new Date(conv.lastMessageTime),
        lastMessageFrom: conv.lastMessageFrom,
        unreadCount: conv.unreadCount,
        aiStatus: conv.aiStatus,
        automationEnabled: conv.automationEnabled,
        isPinned: conv.isPinned,
        tags: JSON.stringify(conv.tags || []),
        createdAt: new Date(conv.createdAt),
        updatedAt: new Date(conv.updatedAt),
      },
    });
  }
  console.log(`✅ ${rawConversations.length} conversations seeded.`);

  // 5. Messages
  for (const [convId, msgs] of Object.entries(rawMessages as Record<string, any[]>)) {
    for (const msg of msgs) {
      await prisma.message.upsert({
        where: { id: msg.id },
        update: {},
        create: {
          id: msg.id,
          conversationId: convId,
          from: msg.from,
          type: msg.type,
          text: msg.text,
          mediaName: msg.mediaName,
          mediaSize: msg.mediaSize,
          status: msg.status,
          createdAt: new Date(msg.timestamp),
          updatedAt: new Date(msg.timestamp),
        },
      });
    }
  }
  console.log('✅ Messages seeded.');

  // 6. Automations
  for (const auto of rawAutomations) {
    await prisma.automation.upsert({
      where: { id: auto.id },
      update: {},
      create: {
        id: auto.id,
        name: auto.name,
        description: auto.description,
        triggerType: auto.triggerType,
        frequency: auto.frequency,
        scheduleTime: auto.scheduleTime,
        scheduleDays: JSON.stringify(auto.scheduleDays || []),
        message: auto.message,
        recipientIds: JSON.stringify(auto.recipientIds || []),
        status: auto.status,
        lastRunAt: auto.lastRunAt ? new Date(auto.lastRunAt) : null,
        nextRunAt: auto.nextRunAt ? new Date(auto.nextRunAt) : null,
        executionCount: auto.executionCount,
        successRate: 98.4,
        failureCount: 1,
      },
    });
  }
  console.log(`✅ ${rawAutomations.length} automations seeded.`);

  // 7. Broadcasts
  for (const bc of rawBroadcasts) {
    await prisma.broadcast.upsert({
      where: { id: bc.id },
      update: {},
      create: {
        id: bc.id,
        name: bc.name,
        type: bc.type,
        status: bc.status,
        message: bc.message,
        recipientIds: JSON.stringify(bc.recipientIds || []),
        audienceCount: bc.audienceCount,
        delivered: bc.delivered,
        read: bc.read,
        failed: bc.failed,
        replied: bc.replied,
        sentAt: bc.sentAt ? new Date(bc.sentAt) : null,
        scheduledAt: bc.scheduledAt ? new Date(bc.scheduledAt) : null,
      },
    });
  }
  console.log(`✅ ${rawBroadcasts.length} broadcasts seeded.`);

  console.log('🎉 Prisma Seed Complete!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
