const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

interface ApiErrorBody {
  detail?: string | Array<{ msg?: string }>;
}

export interface AuthUser {
  id: number;
  full_name: string;
  email: string;
  phone: string | null;
  role: 'donor' | 'ngo' | 'volunteer' | 'admin';
  is_active: boolean;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: AuthUser;
}

export function getStoredToken(): string | null {
  return localStorage.getItem('foodrescue_access_token');
}

export function getStoredUser(): AuthUser | null {
  const value = localStorage.getItem('foodrescue_user');
  return value ? JSON.parse(value) : null;
}

export function storeAuth(response: AuthResponse): void {
  localStorage.setItem('foodrescue_access_token', response.access_token);
  localStorage.setItem('foodrescue_user', JSON.stringify(response.user));
}

export function clearAuth(): void {
  localStorage.removeItem('foodrescue_access_token');
  localStorage.removeItem('foodrescue_user');
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers = new Headers(options.headers || {});
  headers.set('Accept', 'application/json');
  if (!(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, { ...options, headers });
  if (!response.ok) {
    let body: ApiErrorBody = {};
    try {
      body = await response.json();
    } catch {
      body = {};
    }
    const detail = typeof body.detail === 'string'
      ? body.detail
      : 'The server rejected the request.';
    throw new Error(detail);
  }

  if (response.status === 204) {
    return undefined as T;
  }
  return response.json() as Promise<T>;
}

export const api = {
  register: (payload: {
    full_name: string;
    email: string;
    phone?: string;
    password: string;
    role: AuthUser['role'];
  }) => request<AuthResponse>('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),

  login: (payload: { email: string; password: string }) =>
    request<AuthResponse>('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),

  me: () => request<AuthUser>('/auth/me'),

  createDonation: (payload: Record<string, unknown>) =>
    request<Record<string, unknown>>('/donations', { method: 'POST', body: JSON.stringify(payload) }),

  myDonations: () =>
    request<Array<Record<string, unknown>>>('/donations/mine'),

  createNgoProfile: (payload: Record<string, unknown>) =>
    request<Record<string, unknown>>('/profiles/ngo', { method: 'POST', body: JSON.stringify(payload) }),

  myNgoProfile: () =>
    request<Record<string, unknown>>('/profiles/ngo/me'),

  createVolunteerProfile: (payload: Record<string, unknown>) =>
    request<Record<string, unknown>>('/profiles/volunteer', { method: 'POST', body: JSON.stringify(payload) }),

  myVolunteerProfile: () =>
    request<Record<string, unknown>>('/profiles/volunteer/me'),

  createRequest: (payload: Record<string, unknown>) =>
    request<Record<string, unknown>>('/requests', { method: 'POST', body: JSON.stringify(payload) }),

  myRequests: () =>
    request<Array<Record<string, unknown>>>('/requests/mine'),

  myDeliveries: () =>
    request<Array<Record<string, unknown>>>('/deliveries/mine'),

  deliveryAction: (assignmentId: number, status: 'accepted' | 'rejected' | 'picked_up' | 'in_transit' | 'delivered' | 'failed', note?: string) =>
    request<Record<string, unknown>>(`/deliveries/${assignmentId}/action`, {
      method: 'PATCH',
      body: JSON.stringify({ status, note }),
    }),

  verifyDeliveryQr: (assignmentId: number, qrToken: string) =>
    request<Record<string, unknown>>(`/deliveries/${assignmentId}/verify-qr`, {
      method: 'POST',
      body: JSON.stringify({ qr_token: qrToken }),
    }),

  notifications: () =>
    request<Array<Record<string, unknown>>>('/notifications'),

  markNotificationRead: (notificationId: number) =>
    request<Record<string, unknown>>(`/notifications/${notificationId}/read`, { method: 'PATCH' }),

  adminAnalytics: () =>
    request<Record<string, unknown>>('/analytics/summary'),

  ngoProfiles: () =>
    request<Array<Record<string, unknown>>>('/profiles/ngo'),

  verifyNgo: (ngoProfileId: number, status: 'pending' | 'verified' | 'rejected') =>
    request<Record<string, unknown>>(`/profiles/ngo/${ngoProfileId}/verification`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  demandPrediction: () =>
    request<Record<string, unknown>>('/analytics/demand-prediction'),

  publicAnalytics: () =>
    request<Record<string, unknown>>('/analytics/public-summary'),

  shortestRoute: (payload: Record<string, unknown>) =>
    request<Record<string, unknown>>('/routing/shortest', { method: 'POST', body: JSON.stringify(payload) }),

  googleLogin: (idToken: string) =>
    request<AuthResponse>('/auth/google', { method: 'POST', body: JSON.stringify({ id_token: idToken }) }),
};
