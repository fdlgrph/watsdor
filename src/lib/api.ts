export const API_BASE = '/api';

export function getAuthToken(): string | null {
  return localStorage.getItem('watsdor_token');
}

export function setAuthToken(token: string) {
  localStorage.setItem('watsdor_token', token);
}

export function removeAuthToken() {
  localStorage.removeItem('watsdor_token');
}

export async function apiFetch(endpoint: string, options: RequestInit = {}) {
  const token = getAuthToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {})
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers
  });

  const data = await response.json();
  if (!response.ok && response.status === 401 && endpoint !== '/auth/login') {
    removeAuthToken();
  }

  return data;
}
