import { composer, ormModule } from '../../config/ormModule'
import { mangaBookmarkRepository } from '../bookmark/manga/mangaBookmark.module'
import { categoryRepository } from '../category/category.module'
import { mangaFavoriteRepository } from '../favorite/manga/mangaFavorite.module'
import { ratingRepository, ratingService } from '../rating/rating.module'
import { permissionService } from '../permission/permission.module'
import { MangaController } from './manga.controller'
import { MangaService } from './manga.service'
import { viewCounter } from '../../config/cache'

const {
  repository: mangaRepository,
  service: mangaService,
  controller: mangaController
} = composer.createModule('Manga', MangaService, MangaController, {
  injectIntoController: [ratingService, permissionService],
  injectIntoService: [
    categoryRepository,
    ratingRepository,
    mangaBookmarkRepository,
    mangaFavoriteRepository,
    viewCounter,
    ormModule
  ]
})

export { mangaService, mangaController, mangaRepository }
