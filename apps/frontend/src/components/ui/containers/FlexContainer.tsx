import { forwardRef, HTMLAttributes, ReactNode } from 'react';

interface FlexContainerProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  role?: string;
  direction?: string;
  gap?: string;
  alignItems?: string;
  jusifyContent?: string;
  flexWrap?: string;
  className?: string;
}

const FlexContainer = forwardRef<HTMLDivElement, FlexContainerProps>(
  (
    {
      children,
      role = 'div',
      direction = 'flex-row',
      gap = 'gap-2',
      alignItems = 'items-center',
      jusifyContent = 'justify-center',
      flexWrap = 'flex-nowrap',
      className = '',
      ...props
    },
    ref,
  ) => {
    return (
      <div
        role={role}
        className={`flex ${direction} ${gap} ${alignItems} ${jusifyContent} ${flexWrap} ${className}`}
        ref={ref}
        {...props}
      >
        {children}
      </div>
    );
  },
);

FlexContainer.displayName = 'FlexContainer';

export default FlexContainer;
