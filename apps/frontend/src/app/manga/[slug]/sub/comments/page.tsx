import CommentsContextProvider from '@/context/CommentsProvider.context';
import { MangaApiService } from '@/features/manga/services/manga.api.service';
import { CommentableTypes } from '@/features/comment/enums/enums';
import { Manga } from '@/features/manga/types/manga';
import Comments from '@/features/comment/components/Comments';

const MangaCommentsPage = async ({
  params,
}: {
  params: Promise<{
    slug: string;
  }>;
}) => {
  const { slug } = await params;
  const manga: Manga = await MangaApiService.getBySlug(slug);

  return (
    <article>
      <CommentsContextProvider>
        <Comments referenceId={manga.id} type={CommentableTypes.manga} />
      </CommentsContextProvider>
    </article>
  );
};

export default MangaCommentsPage;
