import { AuthApiService } from '@/features/auth/services/auth.api.service';
import { ThemeStatus } from '@/features/user/enums/user.enum';
import { UserApiService } from '@/features/user/services/user.api.service';
import { loggedInState } from '@/__test__/utils/createProvidersWrapper';
import { createTestStore } from '@/__test__/utils/testStore';
import { isLoggedIn, isSessionChecked } from './user.slice';

const signedInUser = loggedInState().user;

describe('user slice session check', () => {
  test('starts with an unchecked session', () => {
    const store = createTestStore();

    expect(isSessionChecked(store.getState())).toBe(false);
    expect(isLoggedIn(store.getState())).toBe(false);
  });

  test('marks the session checked when getMe fails', () => {
    const store = createTestStore();

    store.dispatch({ type: UserApiService.getMe.rejected.type });

    expect(isSessionChecked(store.getState())).toBe(true);
    expect(isLoggedIn(store.getState())).toBe(false);
  });

  test('marks the session checked when getMe succeeds', () => {
    const store = createTestStore();

    store.dispatch({
      type: UserApiService.getMe.fulfilled.type,
      payload: { user: signedInUser, theme: ThemeStatus.Dark },
    });

    expect(isSessionChecked(store.getState())).toBe(true);
    expect(isLoggedIn(store.getState())).toBe(true);
  });

  test('keeps the session checked after logout', () => {
    const store = createTestStore(loggedInState());

    store.dispatch({ type: AuthApiService.logout.fulfilled.type });

    expect(isSessionChecked(store.getState())).toBe(true);
    expect(isLoggedIn(store.getState())).toBe(false);
  });
});
