import { apiRequest } from './apiClient';

export interface AdminOverviewStats {
  totalUsers: number;
  totalPharmacies: number;
  totalHospitals: number;
  totalBloodBanks: number;
  activeDonors: number;
  totalOrders: number;
  totalBloodOrders: number;
  totalEmergencies: number;
  activeEmergencies: number;
  totalMedicinesStock: number;
  usersByRole: Record<string, number>;
}

export interface AdminUserRecord {
  id: string;
  name: string;
  email: string;
  role: string;
  phone: string;
  locality?: string;
  bloodGroup?: string;
  organizationName?: string;
  licenseNo?: string;
  isVerified: boolean;
  authProvider?: string;
  createdAt: string;
}

export interface AdminFacilitiesPayload {
  pharmacies: { id: string; name: string; address: string; phone: string; isVerified: boolean; isOpen: boolean }[];
  hospitals: { id: string; name: string; type: string; address: string; phone: string; isVerified: boolean; emergencyAvailable: boolean; icuBedsAvailable: number }[];
  bloodBanks: { id: string; name: string; address: string; phone: string; isVerified: boolean; units: number }[];
}

export interface AuditLogRecord {
  _id: string;
  action: string;
  actorRole: string;
  actorName: string;
  targetId?: string;
  targetType?: string;
  previousState?: any;
  newState?: any;
  metadata?: any;
  ipAddress?: string;
  createdAt: string;
}

export const adminApi = {
  async getOverview(): Promise<{ success: boolean; overview: AdminOverviewStats }> {
    return apiRequest('/admin/overview');
  },

  async getUsers(role?: string, query?: string): Promise<{ success: boolean; users: AdminUserRecord[] }> {
    const params = new URLSearchParams();
    if (role && role !== 'ALL') params.append('role', role);
    if (query) params.append('query', query);
    return apiRequest(`/admin/users?${params.toString()}`);
  },

  async updateUserRoleOrStatus(
    id: string,
    data: { role?: string; isVerified?: boolean }
  ): Promise<{ success: boolean; message: string; user: any }> {
    return apiRequest(`/admin/users/${id}/role`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  async getFacilities(): Promise<{ success: boolean; facilities: AdminFacilitiesPayload }> {
    return apiRequest('/admin/facilities');
  },

  async toggleFacilityVerification(
    type: 'pharmacy' | 'hospital' | 'blood-bank',
    id: string
  ): Promise<{ success: boolean; message: string; isVerified: boolean }> {
    return apiRequest(`/admin/facilities/${type}/${id}/verify`, {
      method: 'PUT',
    });
  },

  async getAuditLogs(): Promise<{ success: boolean; logs: AuditLogRecord[] }> {
    return apiRequest('/admin/audit-logs');
  },
};

