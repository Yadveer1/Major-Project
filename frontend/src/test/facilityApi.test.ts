import { beforeEach, describe, expect, it, vi } from 'vitest';

const get = vi.hoisted(() => vi.fn());
vi.mock('@/api/client', () => ({ apiClient: { get } }));
import { bookingApi, facilityApi } from '@/api/facilityApi';

describe('facility and booking API', () => {
  beforeEach(() => vi.resetAllMocks());

  it('extracts facilities from the backend page', async () => {
    get.mockResolvedValue({ data: { data: { content: [{ id: 1, name: 'Hall' }] } } });
    expect((await facilityApi.listFacilities()).data).toEqual([{ id: 1, name: 'Hall' }]);
  });

  it('loads the current user bookings through the search endpoint', async () => {
    get.mockResolvedValue({ data: { data: { content: [{ id: 4 }] } } });
    expect((await bookingApi.listMyBookings()).data).toEqual([{ id: 4 }]);
    expect(get).toHaveBeenCalledWith('/bookings', { params: expect.objectContaining({ page: 0 }) });
  });
});
