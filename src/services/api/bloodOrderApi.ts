import { apiRequest } from './apiClient';
import { BloodOrder, BloodGroup, BloodOrderStage } from '../../types';

export const bloodOrderApi = {
  async getBloodOrders(): Promise<{ success: boolean; orders: BloodOrder[] }> {
    return apiRequest('/blood-orders');
  },

  async getBloodOrderById(id: string): Promise<{ success: boolean; order: BloodOrder }> {
    return apiRequest(`/blood-orders/${id}`);
  },

  async createBloodOrder(data: {
    bloodGroup: BloodGroup;
    units: number;
    patientName: string;
    hospitalName: string;
    urgencyPriority?: string;
    originLat?: number;
    originLng?: number;
    destLat?: number;
    destLng?: number;
  }): Promise<{ success: boolean; message: string; order: BloodOrder }> {
    return apiRequest('/blood-orders', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async advanceOrderStage(
    orderId: string
  ): Promise<{ success: boolean; message: string; order: { id: string; currentStage: BloodOrderStage; distanceRemainingKm: number; activityLogs: any[] } }> {
    return apiRequest(`/blood-orders/${encodeURIComponent(orderId)}/stage`, {
      method: 'PATCH',
    });
  },
};
