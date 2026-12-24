import { apiRequest } from './apiClient';
import { BloodDonor, BloodGroup } from '../../types';

export const donorApi = {
  async getDonors(bloodGroup?: BloodGroup | 'ALL'): Promise<{ success: boolean; donors: BloodDonor[] }> {
    const params = new URLSearchParams();
    if (bloodGroup && bloodGroup !== 'ALL') params.append('bloodGroup', bloodGroup);
    return apiRequest(`/donors?${params.toString()}`);
  },

  async getMyProfile(): Promise<{
    success: boolean;
    donor: {
      id: string;
      donorCode: string;
      bloodGroup: BloodGroup;
      serviceArea: string;
      isAvailable: boolean;
      isVerified: boolean;
      totalDonations: number;
      responseRate: string;
      availabilitySchedule?: string;
      contactNumber: string;
      lastDonationDate?: string;
    };
  }> {
    return apiRequest('/donors/me');
  },

  async updateMyProfile(data: {
    bloodGroup?: BloodGroup;
    serviceArea?: string;
    availabilitySchedule?: string;
    contactNumber?: string;
  }): Promise<{ success: boolean; message: string; donor: any }> {
    return apiRequest('/donors/me', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  async registerDonor(data: {
    bloodGroup: BloodGroup;
    serviceArea: string;
    contactNumber: string;
    latitude?: number;
    longitude?: number;
  }): Promise<{ success: boolean; message: string; donor: any }> {
    return apiRequest('/donors/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async toggleAvailability(donorId?: string): Promise<{ success: boolean; message: string; isAvailable: boolean }> {
    const path = donorId ? `/donors/${donorId}/toggle-availability` : '/donors/toggle-availability';
    return apiRequest(path, {
      method: 'PUT',
    });
  },

  async respondToRequest(
    requestId: string,
    accepted: boolean,
    note?: string
  ): Promise<{ success: boolean; message: string; request: any }> {
    return apiRequest(`/donors/requests/${requestId}/respond`, {
      method: 'POST',
      body: JSON.stringify({ accepted, note }),
    });
  },
};
