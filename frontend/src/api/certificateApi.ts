import { apiClient } from './client';
import { ApiResponse } from '@/types/common';
import {
  CertificateResponse,
  CertificateVerificationResponse,
  IssueCertificateRequest,
} from '@/types/certificate';

type CertificateWire = CertificateResponse & { student: { id: number; name: string; email: string }; issueDate: string };
const normalizeCertificate = (cert: CertificateWire): CertificateResponse => ({ ...cert, studentId: cert.student?.id, studentName: cert.student?.name, studentEmail: cert.student?.email, issuedAt: cert.issueDate });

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
      data: list.map(cert => normalizeCertificate(cert as CertificateWire)),
    };
  },

  issueCertificate: async (payload: IssueCertificateRequest): Promise<ApiResponse<CertificateResponse>> => {
    const res = await apiClient.post<ApiResponse<CertificateResponse>>('/certificates/issue', payload);
    return { ...res.data, data: normalizeCertificate(res.data.data as CertificateWire) };
  },

  verifyCertificate: async (certificateNumber: string): Promise<ApiResponse<CertificateVerificationResponse>> => {
    // Public endpoint without authorization header
    const res = await apiClient.get<ApiResponse<CertificateVerificationResponse>>(
      `/certificates/verify/${encodeURIComponent(certificateNumber)}`
    );
    const certificate = res.data.data as CertificateVerificationResponse & { recipientName: string; issueDate: string };
    return { ...res.data, data: { ...certificate, studentName: certificate.recipientName, issuedAt: certificate.issueDate } };
  },
};
