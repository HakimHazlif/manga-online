export interface Comictype {
  id: string;
  label: string;
  createdAt: Date;
  updatedAt: Date;
}

/** A row of the dashboard list. */
export interface ManagedComictype extends Comictype {
  mangaCount: number;
}

export interface ComictypeBody {
  label: string;
}
