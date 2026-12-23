'use client';

import Surface from '@/components/ui/containers/Surface';
import Heading from '@/components/ui/headings/Heading';
import { useAppDispatch, useAppSelector } from '@/hooks/globalState.hook';
import { UserApiService } from '@/features/user/services/user.api.service';
import { isLoggedIn, theme } from '@/store/slices/user.slice';
import { Theme } from '@manga-online/contracts';

const ThemeSettings = () => {
  const dispatch = useAppDispatch();

  const userTheme = useAppSelector(theme);
  const isLogged = useAppSelector(isLoggedIn);

  function handleChangeToDark() {
    if (isLogged)
      if (userTheme === Theme.light)
        dispatch(
          UserApiService.updateUserData({
            theme: Theme.dark,
          }),
        );
  }

  function handleChangeToLight() {
    if (isLogged)
      if (userTheme === Theme.dark)
        dispatch(
          UserApiService.updateUserData({
            theme: Theme.light,
          }),
        );
  }

  return (
    <Surface role="section" width="max-w-full" padding="p-8">
      <Heading.SecondLevel fontSize="text-xl" className="mb-4 m-0">
        المظهر
      </Heading.SecondLevel>

      <div className="flex gap-4 flex-wrap">
        <button
          type="button"
          className={`flex items-center gap-3 text-color-1 px-6 py-4 rounded-lg border-2 cursor-pointer transition-all ${
            userTheme === Theme.light
              ? 'border-primary-500 bg-primary-600/40'
              : 'bg-surface-2'
          }`}
          onClick={handleChangeToLight}
        >
          <span className="text-2xl">☀️</span>
          <span className="font-medium">فاتح</span>
        </button>
        <button
          type="button"
          className={`flex items-center gap-3 px-6 py-4 rounded-lg border-2 cursor-pointer transition-all ${
            userTheme === Theme.dark
              ? 'border-primary-500 bg-primary-600/40'
              : 'bg-surface-2'
          }`}
          onClick={handleChangeToDark}
        >
          <span className="text-2xl">🌙</span>
          <span className="font-medium">داكن</span>
        </button>
      </div>
    </Surface>
  );
};

export default ThemeSettings;
