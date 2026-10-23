import { apiRequest } from './apiClient';
import { BloodBankFacility, BloodGroup } from '../../types';

export const bloodBankApi = {
  async getBloodBanks(): Promise<{ success: boolean; bloodBanks: BloodBankFacility[] }> {
    return apiRequest('/blood-banks');
  },

  async getBloodBankById(id: string): Promise<{ success: boolean; bloodBank: BloodBankFacility }> {
    return apiRequest(`/blood-banks/${id}`);
  },

  async updateBloodInventory(
    id: string,
    bloodGroup: BloodGroup,
    units: number
  ): Promise<{ success: boolean; message: string }> {
    return apiRequest(`/blood-banks/${id}/inventory`, {
      method: 'PUT',
      body: JSON.stringify({ bloodGroup, units }),
    });
  },
};
