import { configureStore } from '@reduxjs/toolkit';
import { useDispatch, useSelector } from 'react-redux';
import sessionReducer from './sessionSlice';
import plansReducer from './plansSlice';
import historyReducer from './historySlice';
import exercisesReducer from './exercisesSlice';

export const store = configureStore({
  reducer: {
    session: sessionReducer,
    plans: plansReducer,
    history: historyReducer,
    exercises: exercisesReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
