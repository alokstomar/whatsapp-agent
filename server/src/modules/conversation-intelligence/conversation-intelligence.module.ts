import { Module } from '@nestjs/common';
import { ConversationIntelligenceController } from './conversation-intelligence.controller';
import { ConversationIntelligenceService } from './conversation-intelligence.service';
import { ConversationsModule } from '../conversations/conversations.module';
import { EmployeesModule } from '../employees/employees.module';
import { MessagesModule } from '../messages/messages.module';

@Module({
  imports: [ConversationsModule, EmployeesModule, MessagesModule],
  controllers: [ConversationIntelligenceController],
  providers: [ConversationIntelligenceService],
  exports: [ConversationIntelligenceService],
})
export class ConversationIntelligenceModule {}
