import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { AuthModule } from './modules/auth/auth.module';
import { EmployeesModule } from './modules/employees/employees.module';
import { ConversationsModule } from './modules/conversations/conversations.module';
import { MessagesModule } from './modules/messages/messages.module';
import { QueuesModule } from './modules/queues/queues.module';
import { WhatsappModule } from './modules/whatsapp/whatsapp.module';
import { BroadcastsModule } from './modules/broadcasts/broadcasts.module';
import { AutomationsModule } from './modules/automations/automations.module';
import { AiModule } from './modules/ai/ai.module';
import { ReportsModule } from './modules/reports/reports.module';
import { FeatureFlagsModule } from './modules/feature-flags/feature-flags.module';
import { HealthModule } from './modules/health/health.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { ConversationIntelligenceModule } from './modules/conversation-intelligence/conversation-intelligence.module';
import { TeamsModule } from './modules/teams/teams.module';
import { PrismaModule } from './prisma/prisma.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    EventEmitterModule.forRoot(),
    PrismaModule,
    AuthModule,
    ConversationsModule,
    MessagesModule,
    QueuesModule,
    WhatsappModule,
    BroadcastsModule,
    AutomationsModule,
    AiModule,
    ReportsModule,
    FeatureFlagsModule,
    HealthModule,
    DashboardModule,
    ConversationIntelligenceModule,
    TeamsModule,
  ],
})
export class AppModule {}
