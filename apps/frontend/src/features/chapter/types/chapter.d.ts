import { Manga } from '@/features/manga/types/manga';

export interface PageTypes {
  id: string;
  image: string;
  slug: number;
  external: number;
  chapterId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Chapter {
  id: string;
  slug: string;
  name: string;
  number: string;
  volume: number | null;
  views: number;
  mangaId: string;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
  prevSlug?: string | null;
  nextSlug?: string | null;
  pages?: PageTypes[];
  manga?: Manga;
}
