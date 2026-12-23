import { configureStore } from '@reduxjs/toolkit';
import userReducer from '@/store/slices/user.slice';

export const makeStore = () => {
  return configureStore({
    reducer: {
      user: userReducer,
    },
    middleware: (getDefaulMiddleware) =>
      getDefaulMiddleware({
        serializableCheck: {
          ignoredActions: ['auth/initiateGoogle/fulfilled'],
        },
      }),
  });
};

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];
