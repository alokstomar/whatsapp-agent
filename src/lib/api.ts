// ============================================================
// WhatsApp Employee Automation Platform — Frontend API Client
// ============================================================

const API_BASE = '/api/v1';

export async function apiFetch<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    ...options,
  });

  const body = await res.json();
  if (!res.ok || body.success === false) {
    throw new Error(body.message || body.error?.message || 'API request failed');
  }

  return body.data as T;
}

// ─────────────────────────────────────────
// EMPLOYEES API
// ─────────────────────────────────────────
export async function getEmployeesApi(params?: { search?: string; department?: string; status?: string; page?: number; limit?: number }) {
  const query = new URLSearchParams();
  if (params?.search) query.append('search', params.search);
  if (params?.department) query.append('department', params.department);
  if (params?.status) query.append('status', params.status);
  if (params?.page) query.append('page', String(params.page));
  if (params?.limit) query.append('limit', String(params.limit));

  return apiFetch<any[]>(`/employees?${query.toString()}`);
}

export async function getEmployeeByIdApi(id: string) {
  return apiFetch<any>(`/employees/${id}`);
}

export async function createEmployeeApi(payload: {
  name: string;
  phone: string;
  email: string;
  department: string;
  designation?: string;
}) {
  return apiFetch<any>('/employees', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateEmployeeApi(
  id: string,
  payload: {
    name?: string;
    phone?: string;
    email?: string;
    department?: string;
    designation?: string;
    status?: string;
  }
) {
  return apiFetch<any>(`/employees/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function deleteEmployeesApi(ids: string[]) {
  return apiFetch<any>('/employees/bulk', {
    method: 'DELETE',
    body: JSON.stringify({ ids }),
  });
}

export async function deleteSingleEmployeeApi(id: string) {
  return apiFetch<any>(`/employees/${id}`, {
    method: 'DELETE',
  });
}

// ─────────────────────────────────────────
// CONVERSATIONS API
// ─────────────────────────────────────────
export async function getConversationsApi(filter?: string, search?: string) {
  const query = new URLSearchParams();
  if (filter) query.append('filter', filter);
  if (search) query.append('search', search);

  return apiFetch<any[]>(`/conversations?${query.toString()}`);
}

// ─────────────────────────────────────────
// MESSAGES API
// ─────────────────────────────────────────
export async function getMessagesApi(conversationId: string) {
  return apiFetch<any[]>(`/messages/${conversationId}`);
}

export async function sendMessageApi(conversationId: string, text: string) {
  return apiFetch<any>('/messages', {
    method: 'POST',
    body: JSON.stringify({ conversationId, text }),
  });
}

// ─────────────────────────────────────────
// AI ENGINE API
// ─────────────────────────────────────────
export async function getAIAnalysisApi(conversationId: string) {
  return apiFetch<any>(`/ai/analyze/${conversationId}`);
}

// ─────────────────────────────────────────
// AUTOMATIONS API
// ─────────────────────────────────────────
export async function getAutomationsApi() {
  return apiFetch<any[]>('/automations');
}

export async function toggleAutomationApi(id: string) {
  return apiFetch<any>(`/automations/${id}/toggle`, {
    method: 'PATCH',
  });
}

// ─────────────────────────────────────────
// BROADCASTS API
// ─────────────────────────────────────────
export async function getBroadcastsApi() {
  return apiFetch<any[]>('/broadcasts');
}

export async function sendBroadcastApi(payload: {
  name?: string;
  message: string;
  recipientIds: string[];
  templateId?: string;
  language?: string;
}) {
  return apiFetch<any>('/broadcasts/send', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

// ─────────────────────────────────────────
// HEALTH DIAGNOSTICS API
// ─────────────────────────────────────────
export async function getHealthApi() {
  return apiFetch<any>('/health');
}
