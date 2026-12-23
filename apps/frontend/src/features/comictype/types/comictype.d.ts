import type {
  Comictype as ComictypeContract,
  ManagedComictype as ManagedComictypeContract,
} from '@manga-online/contracts';

export type Comictype = ComictypeContract<Date>;
export type ManagedComictype = ManagedComictypeContract<Date>;
export type { ComictypeBody } from '@manga-online/contracts';
