import { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import {
  useFonts,
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
} from '@expo-google-fonts/plus-jakarta-sans';

import { theme } from './theme';
import { store, useAppSelector } from './store';
import { initDatabase, loadInitialState, loadOlderHistory } from './db/database';
import { hydrateProfile } from './store/profileSlice';
import { hydratePlans } from './store/plansSlice';
import { appendHistory, hydrateHistory } from './store/historySlice';
import { hydrateCustomExercises } from './store/exercisesSlice';
import { hydrateSession } from './store/sessionSlice';
import type { RootStackParamList } from './types';
import BottomTabs from './navigation/BottomTabs';
import LoadingScreen from './screens/LoadingScreen';
import OnboardingScreen from './screens/OnboardingScreen';
import SearchScreen from './screens/SearchScreen';
import PlanDetailScreen from './screens/PlanDetailScreen';
import NewPlanScreen from './screens/NewPlanScreen';
import ActivePlanScreen from './screens/ActivePlanScreen';
import ActiveExerciseScreen from './screens/ActiveExerciseScreen';
import ExerciseDetailScreen from './screens/ExerciseDetailScreen';
import ExerciseAnalyticsScreen from './screens/ExerciseAnalyticsScreen';
import PlanHistoryScreen from './screens/PlanHistoryScreen';
import DayLogScreen from './screens/DayLogScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

const navTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: theme.colors.background,
    card: theme.colors.surface,
    border: theme.colors.border,
  },
};

function AppContent({ ready }: { ready: boolean }) {
  const onboarded = useAppSelector((state) => state.profile.onboarded);

  if (!ready) {
    return <LoadingScreen />;
  }

  if (!onboarded) {
    return <OnboardingScreen />;
  }

  return (
    <NavigationContainer theme={navTheme}>
      <StatusBar style="light" />
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
          contentStyle: { backgroundColor: theme.colors.background },
        }}
      >
        <Stack.Screen name="Tabs" component={BottomTabs} />
        <Stack.Screen name="Search" component={SearchScreen} />
        <Stack.Screen name="PlanDetail" component={PlanDetailScreen} />
        <Stack.Screen name="NewPlan" component={NewPlanScreen} />
        <Stack.Screen name="ActivePlan" component={ActivePlanScreen} />
        <Stack.Screen name="ActiveExercise" component={ActiveExerciseScreen} />
        <Stack.Screen name="ExerciseDetail" component={ExerciseDetailScreen} />
        <Stack.Screen name="ExerciseAnalytics" component={ExerciseAnalyticsScreen} />
        <Stack.Screen name="PlanHistory" component={PlanHistoryScreen} />
        <Stack.Screen name="DayLog" component={DayLogScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  const [fontsLoaded] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
  });
  const [dbReady, setDbReady] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        await initDatabase();
        const initial = await loadInitialState();
        if (!active) return;
        store.dispatch(hydrateProfile(initial.profile));
        store.dispatch(hydratePlans(initial.plans));
        store.dispatch(hydrateHistory(initial.history));
        store.dispatch(hydrateCustomExercises(initial.customExercises));
        store.dispatch(hydrateSession(initial.activeSession));

        if (
          initial.hasMoreHistory &&
          initial.history.length > 0 &&
          initial.profile?.email
        ) {
          const userEmail = initial.profile.email;
          const oldestEndedAt =
            initial.history[initial.history.length - 1].endedAt;
          setTimeout(() => {
            if (!active) return;
            loadOlderHistory(userEmail, oldestEndedAt)
              .then((older) => {
                if (active && older.length > 0) {
                  store.dispatch(appendHistory(older));
                }
              })
              .catch((err) =>
                console.error('[App] background history load failed:', err),
              );
          }, 250);
        }
      } catch (err) {
        console.error('[App] DB hydration failed:', err);
      } finally {
        if (active) setDbReady(true);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  return (
    <SafeAreaProvider>
      <Provider store={store}>
        <StatusBar style="light" />
        <AppContent ready={fontsLoaded && dbReady} />
      </Provider>
    </SafeAreaProvider>
  );
}