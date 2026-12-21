import express from 'express'
import { categoryController } from './category.module'
import { CreateCategoryDto } from './dto/create-category.dto'
import { permissionController } from '../permission/permission.module'
import { UpdateCategoryDto } from './dto/update-category.dto'
import { validateFilterDto } from '../../middlewares/queries/validateFilterDto.middleware'
import { validRequiredParams } from '../../middlewares/requests/validateRequestParams'
import { validateBodyDto } from '../../middlewares/requests/validateBodyDto.middleware'
import { authController } from '../user/auth/auth.module'
import { FindCategoryParams } from './dto/find-category.params'
import {
  applyPagination,
  applySortingParams
} from '../../middlewares/queries/applyPaginationAndSorting.middleware'
import { mangaController } from '../manga/manga.module'
import { FindMangaByCategoryId } from './dto/catergoryParam.dto'
import { mangaSortingParams } from '../manga/dto/sortMangaParams.dto'
import { categorySotringParams } from './dto/sortCategory.params'
import { CategoryMangaParams } from './dto/category-manga.params'
import { FindCategoryMangaParams } from './dto/find-category-manga.params'
import { transformCategoryMangaFilter } from './utils/transformCategoryMangaFilter'
import { validateOptionalSearch } from '../../middlewares/queries/validateOptionalSearch'

const router = express.Router()

router
  .route('/')
  .get(
    validateFilterDto(FindCategoryParams),
    applyPagination,
    applySortingParams(categorySotringParams),
    categoryController.findAll
  )
  .post(
    authController.authProtect,
    permissionController.restrictTo('add_category'),
    validateBodyDto(CreateCategoryDto),
    categoryController.create
  )

// The dashboard list: every category with the number of manga bound to it
router.get(
  '/manage',
  authController.authProtect,
  permissionController.restrictTo('manage_categories'),
  validateFilterDto(FindCategoryParams),
  applyPagination,
  applySortingParams(categorySotringParams),
  categoryController.findAllForManagement
)

router.get(
  '/:id/manga',
  validRequiredParams(FindMangaByCategoryId),
  applyPagination,
  applySortingParams(mangaSortingParams),
  mangaController.getByCategoryId
)

router.use(authController.authProtect)

// Category–manga associations. `manage_category_list` allows only binding and
// unbinding: it never allows editing or deleting the category itself.
router.get(
  '/:id/manage',
  permissionController.restrictTo('manage_category_list'),
  validRequiredParams(),
  categoryController.findOneForManagement
)

router.get(
  '/:id/manage/manga',
  permissionController.restrictTo('manage_category_list'),
  validRequiredParams(),
  validateFilterDto(FindCategoryMangaParams, transformCategoryMangaFilter),
  validateOptionalSearch,
  applyPagination,
  applySortingParams(mangaSortingParams),
  categoryController.scopeMangaToCategory,
  mangaController.findManaged
)

router
  .route('/:id/manga')
  .delete(
    permissionController.restrictTo('manage_category_list'),
    validRequiredParams(),
    categoryController.unbindAllManga
  )

router
  .route('/:id/manga/:mangaId')
  .post(
    permissionController.restrictTo('manage_category_list'),
    validRequiredParams(CategoryMangaParams),
    categoryController.bindManga
  )
  .delete(
    permissionController.restrictTo('manage_category_list'),
    validRequiredParams(CategoryMangaParams),
    categoryController.unbindManga
  )

router
  .route('/:id')
  .patch(
    permissionController.restrictTo('edit_category'),
    validRequiredParams(),
    validateBodyDto(UpdateCategoryDto, { allowEmptyObject: true }),
    categoryController.update
  )
  .delete(
    permissionController.restrictTo('delete_category'),
    validRequiredParams(),
    categoryController.delete
  )

export default router
