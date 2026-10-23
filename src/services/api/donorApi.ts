import { apiRequest } from './apiClient';
import { BloodDonor, BloodGroup } from '../../types';

export const donorApi = {
  async getDonors(bloodGroup?: BloodGroup | 'ALL'): Promise<{ success: boolean; donors: BloodDonor[] }> {
    const params = new URLSearchParams();
    if (bloodGroup && bloodGroup !== 'ALL') params.append('bloodGroup', bloodGroup);
    return apiRequest(`/donors?${params.toString()}`);
  },

  async registerDonor(data: {
    bloodGroup: BloodGroup;
    serviceArea: string;
    contactNumber: string;
    latitude?: number;
    longitude?: number;
  }): Promise<{ success: boolean; message: string; donor: any }> {
    return apiRequest('/donors', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async toggleAvailability(donorId: string): Promise<{ success: boolean; message: string; isAvailable: boolean }> {
    return apiRequest(`/donors/${donorId}/availability`, {
      method: 'PUT',
    });
  },
};
