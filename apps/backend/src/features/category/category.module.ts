import { composer } from '../../config/ormModule'
import { CategoryController } from './category.controller'
import { CategoryService } from './category.service'
import { ICategoryManga } from './categoryManga.interface'
import { IManga } from '../manga/manga.interface'

const categoryMangaRepository =
  composer.getRepository<ICategoryManga>('CategoryManga')

// Resolved from the composer: manga.module imports this module
const mangaRepository = composer.getRepository<IManga>('Manga')

const {
  service: categoryService,
  controller: categoryController,
  repository: categoryRepository
} = composer.createModule('Category', CategoryService, CategoryController, {
  injectIntoService: [categoryMangaRepository, mangaRepository]
})

export { categoryService, categoryController, categoryRepository }
