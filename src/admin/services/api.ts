import { API_BASE } from '../../shared/constants';

async function request<T>(path: string, opts: RequestInit = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
    ...opts,
  });
  if (!res.ok) throw new Error(await res.text());
  return (await res.json()) as T;
}

export const adminApi = {
  health: () => request<{ ok: boolean }>(`/health`),
  login: (email: string, password: string) => request<{ token: string; refresh: string; role: string }>(`/auth/login`, { method: 'POST', body: JSON.stringify({ email, password }) }),
  payoutsRunWeekly: (token: string) => request<{ ok: boolean }>(`/payouts/run-weekly`, { method: 'POST', headers: { Authorization: `Bearer ${token}` } }),
};
