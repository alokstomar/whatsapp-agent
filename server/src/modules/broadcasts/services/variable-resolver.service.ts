import { Injectable, Logger } from '@nestjs/common';

export interface RecipientContext {
  id: string;
  name: string;
  department: string;
  phone: string;
  manager?: string;
  company?: string;
  office?: string;
}

@Injectable()
export class VariableResolverService {
  private readonly logger = new Logger(VariableResolverService.name);

  public resolve(
    rawMessage: string,
    recipient: RecipientContext,
    customVariables: Record<string, string> = {},
  ): string {
    if (!rawMessage) return '';

    const todayStr = new Date().toISOString().split('T')[0];

    const contextMap: Record<string, string> = {
      name: recipient.name || 'Employee',
      department: recipient.department || 'Operations',
      phone: recipient.phone || '',
      manager: recipient.manager || 'Manager',
      company: recipient.company || 'Company',
      office: recipient.office || 'Office',
      today: todayStr,
      ...customVariables,
    };

    const resolved = rawMessage.replace(/\{\{([^}]+)\}\}/g, (match, key) => {
      const trimmedKey = key.trim().toLowerCase();
      if (contextMap[trimmedKey] !== undefined) {
        return contextMap[trimmedKey];
      }
      this.logger.warn(`Unresolved variable placeholder '{{${key}}}' for recipient ${recipient.phone}`);
      return contextMap['name'] || match;
    });

    return resolved;
  }
}
