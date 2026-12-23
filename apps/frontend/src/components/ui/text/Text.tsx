import { ReactNode } from 'react';

const Text = ({
  children,
  className = '',
  color = 'text-color-4',
  fontSize = 'text-sm md:text-base lg:text-lg',
  lineHeight = 'leading-relaxed',
  letterSpacing = '',
}: {
  children: ReactNode;
  className?: string;
  color?: string;
  fontSize?: string;
  lineHeight?: string;
  letterSpacing?: string;
}) => {
  return (
    <p
      className={`${color} ${fontSize} 
         ${lineHeight} ${letterSpacing} ${className}`}
    >
      {children}
    </p>
  );
};

export default Text;
