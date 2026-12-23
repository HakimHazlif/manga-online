const DropDown = ({
  children,
  position = 'top-full left-0',
  zIndex = 'z-[1002]',
  className = '',
}: {
  children: React.ReactNode;
  position?: string;
  zIndex?: string;
  className?: string;
}) => {
  return (
    <div className={`absolute ${position} ${zIndex} ${className}`}>
      {children}
    </div>
  );
};

export default DropDown;
