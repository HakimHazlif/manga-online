import PopularManga from '@/features/manga/components/PopularManga';
import Heading from '@/components/ui/headings/Heading';
import { MangaApiService } from '@/features/manga/services/manga.api.service';
import { Manga } from '@/features/manga/types/manga';

const Hero = async () => {
  const manga: Manga[] = await MangaApiService.getPopular();

  return (
    <section>
      <Heading.FirstLevel
        fontSize="text-xl md:text-2xl"
        className="mb-8 drop-shadow-md"
      >
        العناوين الأكثر شعبية
      </Heading.FirstLevel>
      <PopularManga manga={manga} />
    </section>
  );
};

export default Hero;
