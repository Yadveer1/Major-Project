import { beforeEach, describe, expect, it, vi } from 'vitest';

const client = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn(), patch: vi.fn() }));
vi.mock('@/api/client', () => ({ apiClient: client }));
import { eventApi } from '@/api/eventApi';
import { lostFoundApi } from '@/api/lostFoundApi';
import { serviceRequestApi } from '@/api/serviceRequestApi';
import { certificateApi } from '@/api/certificateApi';

describe('feature API contracts', () => {
  beforeEach(() => vi.resetAllMocks());

  it('sends attendance to the scan endpoint', async () => {
    client.post.mockResolvedValue({ data: { data: {} } });
    await eventApi.verifyAttendance(7, { qrToken: 'token', studentId: 3 });
    expect(client.post).toHaveBeenCalledWith('/events/7/attendance/scan', { qrToken: 'token', studentId: 3 });
  });

  it('sends the item type expected by lost and found', async () => {
    client.post.mockResolvedValue({ data: { data: { itemType: 'FOUND', reportedBy: { id: 1, name: 'A' } } } });
    const result = await lostFoundApi.reportItem({ type: 'FOUND', title: 'Keys', category: 'Other', description: 'Keys', location: 'Hall', itemDate: '2026-12-01' });
    expect(client.post.mock.calls[0][1]).toMatchObject({ itemType: 'FOUND' });
    expect(result.data.type).toBe('FOUND');
  });

  it('sends required service request fields', async () => {
    client.post.mockResolvedValue({ data: { data: { serviceType: { id: 1, name: 'Letter' }, requester: { id: 2, name: 'A', email: 'a@example.com' }, title: 'Bank letter', description: 'Needed for bank' } } });
    await serviceRequestApi.createRequest({ serviceTypeId: 1, purpose: 'Bank letter', additionalDetails: 'Needed for bank' });
    expect(client.post).toHaveBeenCalledWith('/service-requests', { serviceTypeId: 1, title: 'Bank letter', description: 'Needed for bank' });
  });

  it('maps public certificate recipient and issue date', async () => {
    client.get.mockResolvedValue({ data: { data: { recipientName: 'A', issueDate: '2026-12-01', verified: true } } });
    const result = await certificateApi.verifyCertificate('CERT-1');
    expect(result.data).toMatchObject({ studentName: 'A', issuedAt: '2026-12-01', verified: true });
  });
});
