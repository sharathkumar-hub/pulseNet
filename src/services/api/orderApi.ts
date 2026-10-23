import { apiRequest } from './apiClient';

export interface CreateOrderPayload {
  pharmacyId: string;
  patientName: string;
  patientPhone: string;
  deliveryAddress?: string;
  orderType?: 'RESERVATION_PICKUP' | 'HOME_DELIVERY';
  paymentMethod?: 'ONLINE_RAZORPAY' | 'PAY_ON_PICKUP';
  items: Array<{
    medicineId?: string;
    inventoryId?: string;
    medicineName: string;
    quantity: number;
    price?: number;
  }>;
  prescriptionUploaded?: boolean;
}

export const orderApi = {
  async createOrder(payload: CreateOrderPayload): Promise<{
    success: boolean;
    message: string;
    order: any;
    paymentConfig?: any;
  }> {
    return apiRequest('/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async getMyOrders(phone?: string): Promise<{ success: boolean; orders: any[] }> {
    const query = phone ? `?phone=${encodeURIComponent(phone)}` : '';
    return apiRequest(`/orders${query}`);
  },

  async getPharmacyOrders(pharmacyId: string): Promise<{ success: boolean; orders: any[] }> {
    return apiRequest(`/orders/pharmacy/${pharmacyId}`);
  },

  async getOrderById(id: string): Promise<{ success: boolean; order: any }> {
    return apiRequest(`/orders/${id}`);
  },

  async updateOrderStatus(
    id: string,
    status: string,
    note?: string
  ): Promise<{ success: boolean; message: string; order: any }> {
    return apiRequest(`/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, note }),
    });
  },
};
