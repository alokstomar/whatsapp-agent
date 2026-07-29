import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Logger } from '@nestjs/common';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class ConversationsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(ConversationsGateway.name);

  handleConnection(client: Socket) {
    this.logger.log(`Client connected to Inbox WebSockets Gateway: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected from Inbox WebSockets Gateway: ${client.id}`);
  }

  public notifyConversationCreated(conversation: any) {
    this.server?.emit('conversation.created', conversation);
  }

  public notifyConversationUpdated(conversation: any) {
    this.server?.emit('conversation.updated', conversation);
  }

  public notifyMessageReceived(data: { conversationId: string; message: any }) {
    this.server?.emit('message.received', data);
  }

  public notifyMessageUpdated(data: { messageId: string; status: string }) {
    this.server?.emit('message.updated', data);
  }

  public notifyMessageRead(data: { conversationId: string }) {
    this.server?.emit('message.read', data);
  }

  public notifyMessageFailed(data: { messageId: string; reason: string }) {
    this.server?.emit('message.failed', data);
  }
}
