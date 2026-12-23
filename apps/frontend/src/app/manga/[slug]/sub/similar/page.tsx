'use client';

import MangaCard from '@/features/manga/components/MangaCard';
import CardsSlider from '@/components/ui/containers/CardsSlider';
import { useSimilarManga } from '@/features/manga/hooks/useSimilarManga.hook';
import { Spinner } from '@radix-ui/themes';

const MangaSimilarPage = () => {
  const { similarManga, isLoading } = useSimilarManga();

  if (isLoading)
    return (
      <div className="py-20">
        <Spinner />
      </div>
    );

  return (
    <article>
      <CardsSlider title="مانجا مماثلة" emptyChildren={!!similarManga?.length}>
        {similarManga?.map((manga) => (
          <MangaCard manga={manga} key={manga.id} />
        ))}
      </CardsSlider>
    </article>
  );
};

export default MangaSimilarPage;
