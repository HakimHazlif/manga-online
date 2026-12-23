import type {
  Category as CategoryContract,
  ManagedCategory as ManagedCategoryContract,
} from '@manga-online/contracts';

export type Category = CategoryContract<Date>;
export type ManagedCategory = ManagedCategoryContract<Date>;
