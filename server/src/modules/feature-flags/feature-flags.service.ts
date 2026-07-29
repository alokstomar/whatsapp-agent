import { Injectable } from '@nestjs/common';

@Injectable()
export class FeatureFlagsService {
  private flags: Record<string, boolean> = {
    AI_ENGINE_ENABLED: true,
    AUTOMATIONS_ENABLED: true,
    BROADCASTS_ENABLED: true,
    EXCEL_REPORTS_ENABLED: true,
    AUDIT_LOGGING_ENABLED: true,
  };

  async getFlags() {
    return this.flags;
  }

  async toggleFlag(key: string) {
    if (key in this.flags) {
      this.flags[key] = !this.flags[key];
    }
    return { key, enabled: this.flags[key] };
  }
}
