import { FindPostParams } from './dto/find-post.params'
import { PostService } from './post.service'
import { IPost } from './post.interface'
import { BaseController } from '../../core/controllers/base.controller'
import catchAsync from '../../utils/catchAsync'
import { OkResponse } from '../../utils/response/OkResponse'

export class PostController extends BaseController<IPost, PostService> {
  constructor(PostService: PostService) {
    super(PostService)
  }

  findRecent = catchAsync(async (req, res, next) => {
    const posts = await this.service.findRecent()

    new OkResponse(res, posts).send()
  })
}
