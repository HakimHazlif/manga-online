export type MangaRating = {
  ratingScore: number;
  ratingsCount: number;
};

export type MangaStatics = {
  rating: MangaRating;
  bookmarksCount: number;
  favoritesCount: number;
  views: number | null;
};
