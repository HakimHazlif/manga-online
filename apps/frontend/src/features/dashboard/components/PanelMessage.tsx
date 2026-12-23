import { LuInbox, LuRotateCw, LuTriangleAlert } from 'react-icons/lu';

const PanelMessage = ({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) => {
  const Icon = onRetry ? LuTriangleAlert : LuInbox;

  return (
    <div
      className="flex min-h-40 flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-color-6/40 p-4 text-center"
      role={onRetry ? 'alert' : undefined}
    >
      <Icon size={26} className="text-color-4" aria-hidden="true" />
      <p className="text-color-3">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="flex cursor-pointer items-center gap-2 rounded-lg bg-primary-500 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-400"
        >
          <LuRotateCw aria-hidden="true" />
          إعادة المحاولة
        </button>
      )}
    </div>
  );
};

export default PanelMessage;
