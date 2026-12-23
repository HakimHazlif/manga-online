import React, { forwardRef, ReactNode } from 'react';

interface SurfaceProps {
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
  role?: string;
}

const Surface = forwardRef<HTMLDivElement, SurfaceProps>(
  (
    {
      children,
      width = 'max-w-2xl min-w-md w-full',
      height = '',
      padding = '', // 'p-4' or 'px-2 py-4',
      margin = '', // 'm-4' or 'mx-2 my-4'
      background = 'bg-surface-1',
      border = '', // 'border border-2 border-black'
      radius = 'rounded-xl',
      shadow = 'shadow-md',
      className = 'text-color-1',
      role = 'div',
    },
    ref,
  ) => {
    return (
      <div
        className={`${width} ${height} ${background} ${radius} ${shadow} ${padding} ${margin} ${border} ${className}`}
        role={role}
        ref={ref}
      >
        {children}
      </div>
    );
  },
);

Surface.displayName = 'Surface';

export default Surface;
