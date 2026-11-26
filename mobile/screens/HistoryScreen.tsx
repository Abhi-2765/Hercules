import { Text } from 'react-native';
import Screen from '../components/layout/Screen';
import { theme } from '../theme';

export default function HistoryScreen() {
  return (
    <Screen>
      <Text style={{ color: theme.colors.textPrimary }}>History</Text>
    </Screen>
  );
}