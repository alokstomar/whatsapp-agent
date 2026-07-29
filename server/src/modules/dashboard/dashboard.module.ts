import { Module } from '@nestjs/common';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';
import { EmployeesModule } from '../employees/employees.module';
import { ConversationsModule } from '../conversations/conversations.module';
import { AutomationsModule } from '../automations/automations.module';
import { BroadcastsModule } from '../broadcasts/broadcasts.module';
import { HealthModule } from '../health/health.module';

@Module({
  imports: [
    EmployeesModule,
    ConversationsModule,
    AutomationsModule,
    BroadcastsModule,
    HealthModule,
  ],
  controllers: [DashboardController],
  providers: [DashboardService],
  exports: [DashboardService],
})
export class DashboardModule {}
