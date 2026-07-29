import { Module } from '@nestjs/common';
import { ReportsController } from './reports.controller';
import { ReportsService } from './reports.service';
import { ConversationsModule } from '../conversations/conversations.module';
import { EmployeesModule } from '../employees/employees.module';

@Module({
  imports: [ConversationsModule, EmployeesModule],
  controllers: [ReportsController],
  providers: [ReportsService],
  exports: [ReportsService],
})
export class ReportsModule {}
