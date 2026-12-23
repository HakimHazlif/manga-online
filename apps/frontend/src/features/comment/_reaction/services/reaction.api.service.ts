import { Responser } from '@/lib/api/fetcher';
import { ReactionResponse, Reactions } from '../../types/comment';
import { REACTION_APIS } from '../apis/reaction.api';

export class ReactionApiService {
  static async add({
    commentId,
    reactionType,
  }: {
    commentId: string;
    reactionType: Reactions;
  }) {
    const fetcher = new Responser();
    return await fetcher.fetchOne<ReactionResponse>(
      REACTION_APIS.add.url(commentId),
      {
        options: REACTION_APIS.add.options({ reactionType }),
      },
    );
  }
  static async update({
    commentId,
    reactionType,
  }: {
    commentId: string;
    reactionType: Reactions;
  }) {
    const fetcher = new Responser();
    return await fetcher.fetchOne<ReactionResponse>(
      REACTION_APIS.update.url(commentId),
      {
        options: REACTION_APIS.update.options({ reactionType }),
      },
    );
  }
  static async delete({ commentId }: { commentId: string }) {
    const fetcher = new Responser();
    return await fetcher.fetchOne<ReactionResponse>(
      REACTION_APIS.delete.url(commentId),
      {
        options: REACTION_APIS.delete.options,
      },
    );
  }
}
