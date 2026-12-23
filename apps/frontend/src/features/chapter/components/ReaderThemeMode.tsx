import ThemeToggle from '@/components/ui/buttons/ThemeToggle';

const ReaderThemeMode = () => {
  return (
    <div>
      <p className="px-2 py-1">الوضع</p>
      <div className="flex justify-center items-center">
        <ThemeToggle.Labeled />
      </div>
    </div>
  );
};

export default ReaderThemeMode;
