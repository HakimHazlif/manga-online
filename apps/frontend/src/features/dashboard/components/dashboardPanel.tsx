import Skeleton from '@/components/ui/loading/Skeleton';
import { ReactNode } from 'react';
import { IconType } from 'react-icons';
import PanelMessage from './PanelMessage';

type DashboardPanelProps = {
  title: string;
  description?: string;
  Icon: IconType;
  isLoading: boolean;
  isError: boolean;
  isEmpty: boolean;
  onRetry: () => void;
  className?: string;
  action?: ReactNode;
  /** Always shown above the body, even while it loads or fails (e.g. filters). */
  toolbar?: ReactNode;
  children: ReactNode;
};

const DashboardPanel = ({
  title,
  description,
  Icon,
  isLoading,
  isError,
  isEmpty,
  onRetry,
  className = '',
  action,
  toolbar,
  children,
}: DashboardPanelProps) => {
  const renderBody = () => {
    if (isLoading)
      return (
        <div className="space-y-3" role="status" aria-label="جار التحميل">
          {[0, 1, 2, 3].map((row) => (
            <Skeleton
              key={row}
              width="w-full"
              height="h-11"
              className="opacity-40 motion-reduce:animate-none"
            />
          ))}
        </div>
      );

    if (isError)
      return <PanelMessage message="تعذر تحميل البيانات" onRetry={onRetry} />;

    if (isEmpty) return <PanelMessage message="لا توجد بيانات بعد" />;

    return children;
  };

  return (
    <section
      className={`min-w-0 rounded-2xl border border-color-6/20 bg-surface-1 p-4 shadow-md sm:p-5 ${className}`}
    >
      <header className="mb-4 flex flex-wrap items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-500/15 text-primary-600 dark:text-primary-200">
          <Icon size={20} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 className="text-lg font-bold">{title}</h2>
          {description && <p className="text-sm text-color-4">{description}</p>}
        </div>
        {action && <div className="ms-auto">{action}</div>}
      </header>

      {toolbar}

      {renderBody()}
    </section>
  );
};

export default DashboardPanel;
