import { Text, StyleSheet } from 'react-native';
import Screen from '../components/layout/Screen';
import TopBar from '../components/layout/TopBar';
import { theme } from '../theme';

export default function ProfileScreen() {
  return (
    <Screen header={<TopBar title="Profile" showBell={false} />}>
      <Text style={styles.text}>Profile</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  text: {
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.medium,
    fontSize: 16,
  },
});