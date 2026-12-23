import { ButtonHTMLAttributes, ReactNode } from 'react';
import BaseButton from './BaseButton';

const SolidButton = ({
  children,
  paddings = 'py-2 px-3',
  color = 'text-white',
  background = 'bg-primary-500 hover:bg-primary-400',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  paddings?: string;
  color?: string;
  background?: string;
}) => {
  return (
    <BaseButton
      {...props}
      className={`${props.className} ${paddings} ${background} ${color}`}
    >
      {children}
    </BaseButton>
  );
};

export default SolidButton;
