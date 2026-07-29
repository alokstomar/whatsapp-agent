import { Module } from '@nestjs/common';
import { WhatsappModule } from '../whatsapp/whatsapp.module';
import { QueuesModule } from '../queues/queues.module';
import { EmployeesModule } from '../employees/employees.module';
import { ConversationsModule } from '../conversations/conversations.module';
import { MessagesModule } from '../messages/messages.module';
import { BroadcastsController } from './controllers/broadcasts.controller';
import { BroadcastsService } from './services/broadcasts.service';
import { VariableResolverService } from './services/variable-resolver.service';
import { BroadcastMessageBuilderService } from './services/broadcast-message-builder.service';

@Module({
  imports: [WhatsappModule, QueuesModule, EmployeesModule, ConversationsModule, MessagesModule],
  controllers: [BroadcastsController],
  providers: [
    BroadcastsService,
    VariableResolverService,
    BroadcastMessageBuilderService,
  ],
  exports: [BroadcastsService, VariableResolverService, BroadcastMessageBuilderService],
})
export class BroadcastsModule {}
