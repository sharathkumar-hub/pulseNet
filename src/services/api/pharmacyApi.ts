import { apiRequest } from './apiClient';
import { Pharmacy, Medicine, StockStatus } from '../../types';

export const pharmacyApi = {
  async getPharmacies(): Promise<{ success: boolean; pharmacies: Pharmacy[] }> {
    return apiRequest('/pharmacies');
  },

  async getAllMedicines(query?: string, category?: string): Promise<{ success: boolean; medicines: Medicine[] }> {
    const params = new URLSearchParams();
    if (query) params.append('q', query);
    if (category) params.append('category', category);
    return apiRequest(`/pharmacies/medicines?${params.toString()}`);
  },

  async getPharmacyById(id: string): Promise<{ success: boolean; pharmacy: Pharmacy; inventory: any[] }> {
    return apiRequest(`/pharmacies/${id}`);
  },

  async updatePharmacyInventory(
    pharmacyId: string,
    data: {
      medicineName: string;
      quantity: number;
      stockStatus?: StockStatus;
      price?: number;
      genericName?: string;
      category?: string;
    }
  ): Promise<{ success: boolean; message: string; inventoryItem: any }> {
    return apiRequest(`/pharmacies/${pharmacyId}/inventory`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },
};
