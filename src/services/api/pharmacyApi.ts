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

  async getMyPharmacy(): Promise<{
    success: boolean;
    pharmacy: {
      id: string;
      name: string;
      address: string;
      phone: string;
      operatingHours: string;
      isOpen: boolean;
      isVerified: boolean;
      lat: number;
      lng: number;
    };
    inventory: any[];
  }> {
    return apiRequest('/pharmacies/my-pharmacy');
  },

  async getMyOrders(): Promise<{ success: boolean; orders: any[]; pharmacyName?: string }> {
    return apiRequest('/pharmacies/my-orders');
  },

  async addMedicine(data: {
    name: string;
    genericName?: string;
    category?: string;
    dosage?: string;
    price: number;
    quantity: number;
    requiresPrescription?: boolean;
  }): Promise<{ success: boolean; message: string; item: any }> {
    return apiRequest('/pharmacies/inventory', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async updateMedicine(
    itemId: string,
    data: {
      name?: string;
      genericName?: string;
      category?: string;
      dosage?: string;
      price?: number;
      quantity?: number;
      requiresPrescription?: boolean;
    }
  ): Promise<{ success: boolean; message: string; item: any }> {
    return apiRequest(`/pharmacies/inventory/${itemId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  async deleteMedicine(itemId: string): Promise<{ success: boolean; message: string }> {
    return apiRequest(`/pharmacies/inventory/${itemId}`, {
      method: 'DELETE',
    });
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
