import express from 'express'
import { comictypeController } from './comictype.module'
import {
  applyPagination,
  applySortingParams
} from '../../middlewares/queries/applyPaginationAndSorting.middleware'
import { commonSortingParams } from '../../common/sorting.params'
import { validateFilterDto } from '../../middlewares/queries/validateFilterDto.middleware'
import { FindComictypeParams } from './dtos/find-comictype.params'
import { comictypeSortingParams } from './dtos/sortComictyp.dto'
import { authController } from '../user/auth/auth.module'
import { permissionController } from '../permission/permission.module'
import { validateBodyDto } from '../../middlewares/requests/validateBodyDto.middleware'
import { validRequiredParams } from '../../middlewares/requests/validateRequestParams'
import { CreateComictypeDto } from './dtos/create-comictype.dto'
import { UpdateComictypeDto } from './dtos/update-comictype.dto'

const router = express.Router()

router
  .route('/')
  // Public list, used by forms to pick an existing type.
  .get(
    validateFilterDto(FindComictypeParams),
    applyPagination,
    applySortingParams(comictypeSortingParams),
    comictypeController.findAll
  )
  .post(
    authController.authProtect,
    permissionController.restrictTo('add_comictype'),
    validateBodyDto(CreateComictypeDto),
    comictypeController.create
  )

// Dashboard list with the number of manga of each type. Keep it before `/:id`.
router.get(
  '/manage',
  authController.authProtect,
  permissionController.restrictTo('manage_comictypes'),
  validateFilterDto(FindComictypeParams),
  applyPagination,
  applySortingParams(comictypeSortingParams),
  comictypeController.findAllForManagement
)

router.get(
  '/:id',
  applyPagination,
  applySortingParams(commonSortingParams),
  comictypeController.findComictypeAndManga
) // find all manga that belong to comic type

router
  .route('/:id')
  .patch(
    authController.authProtect,
    permissionController.restrictTo('edit_comictype'),
    validRequiredParams(),
    validateBodyDto(UpdateComictypeDto),
    comictypeController.update
  )
  .delete(
    authController.authProtect,
    permissionController.restrictTo('delete_comictype'),
    validRequiredParams(),
    comictypeController.delete
  )

export default router
