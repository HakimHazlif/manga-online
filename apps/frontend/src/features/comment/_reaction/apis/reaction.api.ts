import { API_BASE } from '@/config/api';
import { EndpointRequest } from '@/types/endpointRequest';
import { Reactions } from '../../types/comment';

export const REACTION_ROUTE = `${API_BASE}/reactions`;

export type ReactionApis = {
  add: EndpointRequest<string, { reactionType: Reactions }>;
  update: EndpointRequest<string, { reactionType: Reactions }>;
  delete: EndpointRequest<string>;
};

const formatByCommentId = (commentId: string) =>
  `${REACTION_ROUTE}/comment/${commentId}`;

export const REACTION_APIS: ReactionApis = {
  add: {
    url: formatByCommentId,
    options: ({ reactionType }: { reactionType: Reactions }) => ({
      method: 'POST',
      credentials: 'include',
      body: JSON.stringify({ reactionType }),
    }),
  },
  update: {
    url: formatByCommentId,
    options: ({ reactionType }: { reactionType: Reactions }) => ({
      method: 'PATCH',
      credentials: 'include',
      body: JSON.stringify({ reactionType }),
    }),
  },
  delete: {
    url: formatByCommentId,
    options: {
      method: 'DELETE',
      credentials: 'include',
    },
  },
};
