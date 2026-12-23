import { forwardRef, ReactNode } from 'react';
import Surface from '../containers/Surface';

interface DropdownProps {
  children: ReactNode;
  width?: string;
  height?: string;
  padding?: string;
  margin?: string;
  background?: string;
  border?: string;
  radius?: string;
  shadow?: string;
  className?: string;
  position?: string;
  zIndex?: string;
}

const Dropdown = forwardRef<HTMLDivElement, DropdownProps>(
  (
    {
      children,
      width = '',
      height = '',
      padding = 'px-4 py-5',
      margin = '',
      background = 'bg-surface-2',
      border = '',
      radius = 'rounded-xl',
      shadow = 'shadow-md',
      className = 'text-color-1 absolute',
      position = 'top-full left-0',
      zIndex = 'z-[1000]',
    },
    ref,
  ) => {
    return (
      <Surface
        width={width}
        height={height}
        padding={padding}
        margin={margin}
        background={background}
        border={border}
        radius={radius}
        shadow={shadow}
        className={`${className} ${position} ${zIndex}`}
        ref={ref}
      >
        {children}
      </Surface>
    );
  },
);

Dropdown.displayName = 'Dropdown';

export default Dropdown;
