import { apiRequest } from './apiClient';
import { EmergencyResourceItem } from '../../types';

export interface NearbyResourcesResponse {
  success: boolean;
  userCoordinates: { latitude: number; longitude: number };
  radiusKm: number;
  summary: {
    totalNearby: number;
    hospitalsCount: number;
    bloodBanksCount: number;
    pharmaciesCount: number;
    donorsCount: number;
    closestHelpDistanceKm?: number;
    closestHelpFormatted: string;
  };
  items: EmergencyResourceItem[];
}

export interface CreateEmergencyRequestData {
  type: 'BLOOD' | 'MEDICINE' | 'GENERAL';
  patientName: string;
  hospitalName: string;
  bloodGroup?: string;
  unitsNeeded?: number;
  medicineName?: string;
  urgency: 'CRITICAL' | 'HIGH' | 'MEDIUM';
  contactPhone: string;
  latitude: number;
  longitude: number;
  locationName: string;
}

export const emergencyApi = {
  async getNearbyResources(params: {
    latitude: number;
    longitude: number;
    radius?: number;
    type?: 'ALL' | 'MEDICINE' | 'BLOOD';
    bloodGroup?: string;
    medicine?: string;
  }): Promise<NearbyResourcesResponse> {
    const query = new URLSearchParams({
      latitude: params.latitude.toString(),
      longitude: params.longitude.toString(),
      radius: (params.radius || 5).toString(),
      type: params.type || 'ALL',
      bloodGroup: params.bloodGroup || '',
      medicine: params.medicine || '',
    });

    return apiRequest<NearbyResourcesResponse>(`/emergency/nearby?${query.toString()}`);
  },

  async createEmergencyRequest(data: CreateEmergencyRequestData): Promise<any> {
    return apiRequest('/emergency', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async getMyEmergencyRequests(): Promise<{ success: boolean; requests: any[] }> {
    return apiRequest('/emergency/my-requests');
  },
};
