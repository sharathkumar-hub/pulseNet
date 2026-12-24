import { apiRequest } from './apiClient';
import { BloodBankFacility, BloodGroup } from '../../types';

export const bloodBankApi = {
  async getBloodBanks(): Promise<{ success: boolean; bloodBanks: BloodBankFacility[] }> {
    return apiRequest('/blood-banks');
  },

  async getBloodBankById(id: string): Promise<{ success: boolean; bloodBank: BloodBankFacility }> {
    return apiRequest(`/blood-banks/${id}`);
  },

  async getMyFacility(): Promise<{
    success: boolean;
    bloodBank: {
      id: string;
      name: string;
      address: string;
      phone: string;
      operatingHours: string;
      isVerified: boolean;
      lat: number;
      lng: number;
    };
    bloodInventory: { bloodGroup: BloodGroup; units: number; lastUpdated: string }[];
  }> {
    return apiRequest('/blood-banks/my-facility');
  },

  async getRequests(): Promise<{ success: boolean; orders: any[]; emergencies: any[] }> {
    return apiRequest('/blood-banks/requests');
  },

  async updateBloodInventory(
    id: string,
    bloodGroup: BloodGroup,
    units: number
  ): Promise<{ success: boolean; message: string; bloodInventory: any[] }> {
    return apiRequest(`/blood-banks/${id}/inventory`, {
      method: 'PUT',
      body: JSON.stringify({ bloodGroup, units }),
    });
  },

  async deleteOrZeroBloodGroup(
    id: string,
    bloodGroup: BloodGroup
  ): Promise<{ success: boolean; message: string; bloodInventory: any[] }> {
    return apiRequest(`/blood-banks/${id}/inventory/${bloodGroup}`, {
      method: 'DELETE',
    });
  },
};
