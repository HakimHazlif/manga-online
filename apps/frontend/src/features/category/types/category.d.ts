export interface Category {
  id: string;
  name: string;
  slug: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateCategoryBody {
  name: string;
  slug: string;
}

export type UpdateCategoryBody = Partial<CreateCategoryBody>;

/** A row of the dashboard list. */
export interface ManagedCategory extends Category {
  mangaCount: number;
}
