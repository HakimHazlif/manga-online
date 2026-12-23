import { ButtonHTMLAttributes, ReactNode } from 'react';

const BaseButton = ({
  children,
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  className: string;
}) => {
  return (
    <button
      className={`font-cairo transition-colors duration-300 text-nowrap rounded-md cursor-pointer flex gap-2 items-center ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

export default BaseButton;
