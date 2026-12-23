import { MangaApiService } from '@/features/manga/services/manga.api.service';

export const dynamic = 'force-dynamic';

export async function generateStaticParams() {
  const manga = await MangaApiService.getPopular();

  return manga.map((m) => ({ slug: m.slug }));
}

const MangaPage = () => null;

export default MangaPage;
