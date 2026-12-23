import { API_BASE } from '@/config/api';
import { EndpointRequest } from '@/types/endpointRequest';

export const DASHBOARD_ROUTE = `${API_BASE}/dashboard`;

export const DASHBOARD_API = {
  getStats: {
    url: `${DASHBOARD_ROUTE}/stats`,
    options: { method: 'GET', credentials: 'include' },
  } satisfies EndpointRequest,

  getGrowth: {
    url: (months: number) => `${DASHBOARD_ROUTE}/growth?months=${months}`,
    options: { method: 'GET', credentials: 'include' },
  } satisfies EndpointRequest<number>,

  getRecentComments: {
    url: `${DASHBOARD_ROUTE}/recent-comments`,
    options: { method: 'GET', credentials: 'include' },
  } satisfies EndpointRequest,
};
