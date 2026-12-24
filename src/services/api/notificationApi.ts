import { apiRequest } from './apiClient';

export interface AppNotification {
  id: string;
  userId?: string;
  targetRole?: string;
  title: string;
  message: string;
  type: 'EMERGENCY' | 'BLOOD' | 'MEDICINE' | 'SYSTEM';
  read: boolean;
  actionUrl?: string;
  createdAt: string;
}

export const notificationApi = {
  async getNotifications(): Promise<{
    success: boolean;
    notifications: AppNotification[];
    unreadCount: number;
  }> {
    return apiRequest('/notifications');
  },

  async markAsRead(id: string): Promise<{ success: boolean; message: string }> {
    return apiRequest(`/notifications/${id}/read`, {
      method: 'PUT',
    });
  },

  async markAllAsRead(): Promise<{ success: boolean; message: string }> {
    return apiRequest('/notifications/mark-all-read', {
      method: 'PUT',
    });
  },
};

