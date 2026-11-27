import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Ionicons from '@expo/vector-icons/Ionicons';
import type { TabParamList } from '../types';
import { theme } from '../theme';
import HomeScreen from '../screens/HomeScreen';
import WorkoutScreen from '../screens/WorkoutScreen';
import HistoryScreen from '../screens/HistoryScreen';
import ProfileScreen from '../screens/ProfileScreen';

const Tab = createBottomTabNavigator<TabParamList>();

type IconName = keyof typeof Ionicons.glyphMap;

const TABS: Record<keyof TabParamList, { label: string; icon: IconName }> = {
  Home: { label: 'HOME', icon: 'grid-outline' },
  Workout: { label: 'WORKOUT', icon: 'add-circle-outline' },
  History: { label: 'HISTORY', icon: 'calendar-outline' },
  Profile: { label: 'PROFILE', icon: 'person-outline' },
};

export default function BottomTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        sceneStyle: { backgroundColor: theme.colors.background },
        tabBarLabel: TABS[route.name].label,
        tabBarIcon: ({ color, size }) => (
          <Ionicons name={TABS[route.name].icon} size={size} color={color} />
        ),
        tabBarActiveTintColor: theme.colors.accent,
        tabBarInactiveTintColor: theme.colors.textSecondary,
        tabBarLabelStyle: {
          fontFamily: theme.fonts.bold,
          fontSize: 10,
          letterSpacing: 0.8,
        },
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
          borderTopWidth: 1,
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Workout" component={WorkoutScreen} />
      <Tab.Screen name="History" component={HistoryScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}