import { HTMLAttributes, ReactNode } from 'react';

const Page = ({
  children,
  className = 'px-2 sm:px-4 md:px-6 lg:px-10 xl:px-20 text-color-1 py-10',
  ...props
}: {
  children: ReactNode;
  className?: string;
} & HTMLAttributes<HTMLElement>) => {
  return (
    <main className={`${className}`} {...props}>
      {children}
    </main>
  );
};

export default Page;
