/**
 * PulseNet Centralized API Client
 * Seamlessly manages REST API calls, JWT Bearer headers, and unified error responses
 */

const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  (typeof window !== 'undefined' ? '/api' : 'http://localhost:5000/api');
export const TOKEN_STORAGE_KEY = 'pulsenet_auth_jwt_token';

export interface ApiResponse<T = any> {
  success?: boolean;
  message?: string;
  data?: T;
  [key: string]: any;
}

export async function apiRequest<T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);

  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token) {
    (headers as any)['Authorization'] = `Bearer ${token}`;
  }

  const url = `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

  try {
    const res = await fetch(url, {
      ...options,
      headers,
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      const errorMessage = data?.message || `API request failed with status ${res.status}`;
      throw new Error(errorMessage);
    }

    return data as T;
  } catch (err: any) {
    // Graceful error logging
    console.warn(`[PulseNet API Error] ${options.method || 'GET'} ${endpoint}:`, err.message);
    if (err.name === 'TypeError' && err.message === 'Failed to fetch') {
      throw new Error('Unable to connect to the backend server. Please verify the backend is running on port 5000.');
    }
    throw err;
  }
}
