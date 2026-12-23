const MangaDetails = ({ summary }: { summary: string }) => {
  return (
    <article className="text-color-1 leading-relaxed">
      <h3 className="text-xl font-bold mb-4">القصة</h3>
      <p className="text-color-3">{summary}</p>
    </article>
  );
};
export default MangaDetails;
