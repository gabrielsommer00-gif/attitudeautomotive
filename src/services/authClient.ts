import type { AdminSession } from '../types/domain';

export interface AuthStatusResponse {
  requiresInitialSetup: boolean;
  envPasscodeConfigured: boolean;
  claimedEmailHint: string | null;
  authenticated: boolean;
  operatorEmail: string | null;
}

export async function fetchAuthStatus(token: string | null): Promise<AuthStatusResponse> {
  const headers: Record<string, string> = {};
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const response = await fetch('/api/auth/status', { headers });
  if (!response.ok) {
    throw new Error('Falha ao verificar status de autenticação.');
  }
  return (await response.json()) as AuthStatusResponse;
}

export async function setupInitialAdmin(
  email: string,
  password: string
): Promise<AdminSession> {
  const response = await fetch('/api/auth/setup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = (await response.json()) as Partial<AdminSession> & { error?: string };
  if (!response.ok || !data.token || !data.operatorEmail) {
    throw new Error(data.error || 'Não foi possível concluir a configuração inicial.');
  }
  return {
    authenticated: true,
    operatorEmail: data.operatorEmail,
    role: 'admin',
    token: data.token,
    expiresAt: data.expiresAt || '',
  };
}

export async function loginAdmin(email: string, password: string): Promise<AdminSession> {
  const response = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = (await response.json()) as Partial<AdminSession> & { error?: string };
  if (!response.ok || !data.token || !data.operatorEmail) {
    throw new Error(data.error || 'Falha na autenticação.');
  }
  return {
    authenticated: true,
    operatorEmail: data.operatorEmail,
    role: 'admin',
    token: data.token,
    expiresAt: data.expiresAt || '',
  };
}

export async function verifyAdminSession(token: string): Promise<boolean> {
  if (!token) return false;
  try {
    const response = await fetch('/api/admin/session-check', {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.ok;
  } catch {
    return false;
  }
}

export async function changeAdminPassword(
  token: string,
  currentPassword: string,
  newPassword: string
): Promise<void> {
  const response = await fetch('/api/auth/change-password', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ currentPassword, newPassword }),
  });
  const data = (await response.json()) as { ok?: boolean; error?: string };
  if (!response.ok) {
    throw new Error(data.error || 'Erro ao atualizar a senha.');
  }
}
