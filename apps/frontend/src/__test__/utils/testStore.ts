import { configureStore } from '@reduxjs/toolkit';
import userReducer, { InitialState } from '@/store/slices/user.slice';
import { initialState as defaultInitialState } from '@/store/slices/user.slice';

export function createTestStore(initialState: Partial<InitialState> = {}) {
  return configureStore({
    reducer: { user: userReducer },
    preloadedState: {
      user: {
        ...defaultInitialState,
        ...initialState,
      },
    },
  });
}
