import Thread from './Thread';

const CommentThread = ({
  depth,
  isLast,
}: {
  depth: number;
  isLast: boolean;
}) => {
  return (
    <>
      {depth > 0 && (
        <>
          {/* this line hides the excess tail of the main line. consider it as a child swallows his parent's tail */}
          {isLast && <Thread.ExcessorThread />}

          {/* the horizontal line for children avatars */}
          <Thread.HorizontalThread />
        </>
      )}
    </>
  );
};

export default CommentThread;
