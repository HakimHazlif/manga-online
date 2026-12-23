import React, { ButtonHTMLAttributes, ReactNode } from 'react';

const CommentableButton = ({
  children,
  padding = 'px-3 py-1',
  buttonRef,
  ...props
}: {
  children: ReactNode;
  padding?: string;
  buttonRef?: React.Ref<HTMLButtonElement>;
} & ButtonHTMLAttributes<HTMLButtonElement>) => {
  return (
    <button
      {...props}
      className={`flex items-center gap-2 text-color-2 cursor-pointer ${padding} rounded-full hover:bg-surface-hover transition-colors duration-200 sm:text-2xl text-xl`}
      ref={buttonRef}
    >
      {children}
    </button>
  );
};

export default CommentableButton;
