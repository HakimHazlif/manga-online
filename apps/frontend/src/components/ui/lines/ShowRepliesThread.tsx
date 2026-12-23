import Thread from './Thread';

const ShowRepliesThread = () => {
  return (
    <>
      {/* horizonal line for button */}
      <Thread.HorizontalThread width="w-6" position="-right-7.5 bottom-2" />

      {/* this line hides the excess tail of the main line. consider it as a child swallows his parent's tail */}
      <Thread.ExcessorThread />
    </>
  );
};

export default ShowRepliesThread;
