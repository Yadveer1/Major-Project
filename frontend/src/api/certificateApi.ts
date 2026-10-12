import { apiClient } from './client';
import { ApiResponse } from '@/types/common';
import {
  CertificateResponse,
  CertificateVerificationResponse,
  IssueCertificateRequest,
} from '@/types/certificate';

export const certificateApi = {
  getMyCertificates: async (): Promise<ApiResponse<CertificateResponse[]>> => {
    const res = await apiClient.get<ApiResponse<any>>('/certificates/my');
    const raw = res.data?.data;
    const list: CertificateResponse[] = Array.isArray(raw)
      ? raw
      : Array.isArray(raw?.content)
      ? raw.content
      : [];
    return {
      ...res.data,
      data: list,
    };
  },

  issueCertificate: async (payload: IssueCertificateRequest): Promise<ApiResponse<CertificateResponse>> => {
    const res = await apiClient.post<ApiResponse<CertificateResponse>>('/certificates/issue', payload);
    return res.data;
  },

  verifyCertificate: async (certificateNumber: string): Promise<ApiResponse<CertificateVerificationResponse>> => {
    // Public endpoint without authorization header
    const res = await apiClient.get<ApiResponse<CertificateVerificationResponse>>(
      `/certificates/verify/${encodeURIComponent(certificateNumber)}`
    );
    return res.data;
  },
};
