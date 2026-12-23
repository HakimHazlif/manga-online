import { ButtonHTMLAttributes, ReactNode } from 'react';
import BaseButton from './BaseButton';

const OutlineButton = ({
  children,
  paddings = 'py-[7px] px-3',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  paddings?: string;
}) => {
  return (
    <BaseButton
      {...props}
      className={`${props.className} ${paddings} border text-color-1 border-primary-400 hover:border-primary-300/20 hover:bg-primary-300/20`}
    >
      {children}
    </BaseButton>
  );
};

export default OutlineButton;
