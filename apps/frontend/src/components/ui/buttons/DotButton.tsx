const DotButton = ({
  handleClick,
  currentIndex,
  arrayIndex,
}: {
  handleClick: () => void;
  currentIndex: number;
  arrayIndex: number;
}) => {
  return (
    <button
      onClick={handleClick}
      className={`w-3 h-3 rounded-full transition-all duration-300 shadow-lg cursor-pointer ${arrayIndex === currentIndex ? 'bg-primary-400 w-5' : 'bg-slate-400 dark:bg-slate-700 hover:bg-primary-300 hover:bg-opacity-80 hover:scale-125'}`}
      data-testid="dot-button"
    />
  );
};

export default DotButton;
