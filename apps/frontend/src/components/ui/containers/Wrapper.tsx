import { ReactNode } from 'react';

const Wrapper = ({ children }: { children: ReactNode }) => {
  return (
    <div className="m-6 rounded-2xl md:p-20 sm:p-10 p-4 shadow-2xl w-full max-w-[600px] min-w-[320px] bg-surface-1 text-color-1 flex justify-center items-center gap-2 flex-col">
      {children}
    </div>
  );
};

export default Wrapper;
