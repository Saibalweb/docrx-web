import { configureStore } from '@reduxjs/toolkit';
import prescriptionReducer from './prescriptionSlice';

export const store = configureStore({
  reducer: {
    prescription: prescriptionReducer,
    // Add other reducers here as your app grows
  },
});

// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;