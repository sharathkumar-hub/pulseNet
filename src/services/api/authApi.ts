import { apiRequest, TOKEN_STORAGE_KEY } from './apiClient';

export interface UserProfileResponse {
  id: string;
  name: string;
  email: string;
  role: 'PATIENT' | 'DONOR' | 'PHARMACY' | 'HOSPITAL' | 'BLOOD_BANK' | 'ADMIN';
  phone: string;
  avatar?: string;
  locality?: string;
  bloodGroup?: string;
  organizationName?: string;
  licenseNo?: string;
  authProvider?: string;
  isVerified?: boolean;
}

export interface AuthResponse {
  success: boolean;
  message?: string;
  token?: string;
  user: UserProfileResponse;
}

export const authApi = {
  async register(data: {
    name: string;
    email: string;
    password?: string;
    role: string;
    phone?: string;
    locality?: string;
    bloodGroup?: string;
    organizationName?: string;
    licenseNo?: string;
  }): Promise<AuthResponse> {
    const res = await apiRequest<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    if (res.token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, res.token);
    }
    return res;
  },

  async login(credentials: {
    email: string;
    password?: string;
    role?: string;
  }): Promise<AuthResponse> {
    const res = await apiRequest<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    if (res.token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, res.token);
    }
    return res;
  },

  async getMe(): Promise<{ authenticated: boolean; user?: UserProfileResponse }> {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!token) {
      return { authenticated: false };
    }
    try {
      return await apiRequest('/auth/me');
    } catch {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      return { authenticated: false };
    }
  },

  logout(): void {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    apiRequest('/auth/logout', { method: 'POST' }).catch(() => {});
  },

  async updateProfile(data: {
    name?: string;
    phone?: string;
    locality?: string;
    bloodGroup?: string;
    organizationName?: string;
    licenseNo?: string;
  }): Promise<{ success: boolean; message?: string; user?: UserProfileResponse }> {
    return apiRequest('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  async getOAuthStatus(): Promise<{
    providers: Record<
      string,
      { configured: boolean; name: string; loginUrl: string | null; hint: string }
    >;
  }> {
    return apiRequest('/auth/oauth-status');
  },
};
