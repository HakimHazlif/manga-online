import { prisma } from '../../adapters/prisma/prisma'
import { composer } from '../../config/ormModule'
import { PostController } from './post.controller'
import { PostService } from './post.service'

const { service: postService, controller: postController } =
  composer.createModule('Post', PostService, PostController, {
    injectIntoService: [prisma]
  })

export { postService, postController }
