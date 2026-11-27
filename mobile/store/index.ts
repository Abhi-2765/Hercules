import { configureStore } from '@reduxjs/toolkit';
import { useDispatch, useSelector } from 'react-redux';
import sessionReducer from './sessionSlice';
import plansReducer from './plansSlice';
import historyReducer from './historySlice';
import exercisesReducer from './exercisesSlice';
import profileReducer from './profileSlice';
import { persistenceMiddleware } from './persistence';

export const store = configureStore({
  reducer: {
    session: sessionReducer,
    plans: plansReducer,
    history: historyReducer,
    exercises: exercisesReducer,
    profile: profileReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().prepend(persistenceMiddleware.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
