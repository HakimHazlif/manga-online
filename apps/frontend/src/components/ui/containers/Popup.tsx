import { ReactNode } from 'react';
import Surface from './Surface';

const Popup = ({
  children,
  width = 'max-w-[500px] min-w-[350px] w-full',
  padding = 'py-8 sm:px-16 xs:px-8 px-4',
  background = 'bg-surface-1',
  radius = 'rounded-xl',
  className = '',
}: {
  children: ReactNode;
  width?: string;
  padding?: string;
  background?: string;
  radius?: string;
  className?: string;
}) => {
  return (
    <Surface
      className={`text-color-1 ${className}`}
      width={width}
      padding={padding}
      background={background}
      radius={radius}
    >
      {children}
    </Surface>
  );
};

export default Popup;
