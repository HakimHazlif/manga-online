const SingleUserInfo = ({
  label,
  info,
}: {
  label: string;
  info: string | number;
}) => {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-sm font-medium text-color-3">{label}</span>
      <span className="text-base text-color-1">{info ? info : '_'}</span>
    </div>
  );
};

export default SingleUserInfo;
