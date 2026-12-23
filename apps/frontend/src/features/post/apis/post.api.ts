import { API_BASE } from '@/config/api';
import { EndpointRequest } from '@/types/endpointRequest';

export const POST_ROUTE = `${API_BASE}/posts`;

export const POST_API = {
  getRecent: {
    url: `${POST_ROUTE}/recent`,
    options: { method: 'GET', credentials: 'include' },
  } satisfies EndpointRequest,
};
