import { StatusBar } from 'expo-status-bar';
import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Provider } from 'react-redux';

import { theme } from './theme';
import { store } from './store';
import type { RootStackParamList } from './types';
import BottomTabs from './navigation/BottomTabs';
import SearchScreen from './screens/SearchScreen';
import PlanDetailScreen from './screens/PlanDetailScreen';
import NewPlanScreen from './screens/NewPlanScreen';
import ActivePlanScreen from './screens/ActivePlanScreen';
import ActiveExerciseScreen from './screens/ActiveExerciseScreen';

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

export default function App() {
  return (
    <Provider store={store}>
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
        </Stack.Navigator>
      </NavigationContainer>
    </Provider>
  );
}