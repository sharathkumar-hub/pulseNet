import { apiRequest } from './apiClient';

export interface IdentityStatusResponse {
  configured: boolean;
  message: string;
}

export interface VerifyIdentityResponse {
  configured: boolean;
  verified: boolean;
  message: string;
  provider?: string;
  txnId?: string;
}

export const identityApi = {
  async getStatus(): Promise<IdentityStatusResponse> {
    try {
      return await apiRequest('/identity/status');
    } catch {
      return {
        configured: false,
        message: 'Identity verification service is not configured.',
      };
    }
  },

  async verify(data: {
    documentType: string;
    documentNumber: string;
    consentGiven: boolean;
  }): Promise<VerifyIdentityResponse> {
    return apiRequest('/identity/verify', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
};
