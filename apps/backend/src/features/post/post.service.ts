import { IBaseRepository } from '../../core/ports/BaseRepository'
import { IPost } from './post.interface'
import { BaseService } from '../../core/services/base.service'
import { postSelector } from '../../adapters/prisma/selectors/post.selector'
import { commonSelector } from '../../adapters/prisma/selectors/common.selector'
import { joinedUserSelector } from '../../adapters/prisma/selectors/user.selector'
import { SelectConfig } from '../../core/ports/RepositoryOptions'
import { PrismaClient } from '../../../prisma/generated/prisma'

export class PostService extends BaseService<IPost> {
  constructor(
    protected readonly postRepository: IBaseRepository<IPost>,
    private readonly prisma: PrismaClient
  ) {
    const selectPost: SelectConfig<IPost> = {
      ...postSelector,
      ...commonSelector,
      user: joinedUserSelector
    }
    super(postRepository, selectPost, 'posts')
  }

  /** The newest posts with their author, manga and number of comments. */
  async findRecent(take = 5) {
    const posts = await this.prisma.post.findMany({
      select: {
        ...postSelector,
        ...commonSelector,
        user: { select: joinedUserSelector },
        manga: { select: { name: true, slug: true } },
        _count: { select: { comments: true } }
      },
      orderBy: { createdAt: 'desc' },
      take
    })

    return posts.map(({ _count, ...post }) => ({
      ...post,
      commentsCount: _count.comments
    }))
  }
}
