import { Text } from 'react-native';
import Screen from '../components/layout/Screen';
import { theme } from '../theme';

export default function ProfileScreen() {
  return (
    <Screen>
      <Text style={{ color: theme.colors.textPrimary }}>Profile</Text>
    </Screen>
  );
}