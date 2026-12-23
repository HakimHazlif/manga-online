import { ButtonHTMLAttributes, ReactNode } from 'react';

const CircularButton = ({
  children,
  padding = 'p-2',
  hoverStyle = 'hover:bg-surface-hover',
  ...props
}: {
  children: ReactNode;
  padding?: string;
  hoverStyle?: string;
} & ButtonHTMLAttributes<HTMLButtonElement>) => {
  return (
    <button
      className={`rounded-full ${padding} ${hoverStyle} cursor-pointer`}
      {...props}
    >
      {children}
    </button>
  );
};

export default CircularButton;
