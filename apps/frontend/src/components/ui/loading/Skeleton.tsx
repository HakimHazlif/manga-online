const Skeleton = ({
  width,
  height,
  rounded = 'rounded-lg',
  className = '',
}: {
  width: string;
  height: string;
  rounded?: string;
  className?: string;
}) => {
  return (
    <div
      className={`${width} ${height} ${rounded} bg-gray-400 dark:bg-slate-700 skeleton ${className}`}
    ></div>
  );
};

export default Skeleton;
