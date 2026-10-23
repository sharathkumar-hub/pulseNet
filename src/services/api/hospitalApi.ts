import { apiRequest } from './apiClient';
import { Hospital } from '../../types';

export const hospitalApi = {
  async getHospitals(): Promise<{ success: boolean; hospitals: Hospital[] }> {
    return apiRequest('/hospitals');
  },

  async getHospitalById(id: string): Promise<{ success: boolean; hospital: Hospital }> {
    return apiRequest(`/hospitals/${id}`);
  },
};
