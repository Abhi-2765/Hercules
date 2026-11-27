import { ActivityIndicator, Image, StyleSheet, Text, View } from 'react-native';
import { theme } from '../theme';

export default function LoadingScreen() {
  return (
    <View style={styles.container}>
      <Image
        source={require('../assets/icon.png')}
        style={styles.logo}
        resizeMode="contain"
      />
      <Text style={styles.title}>HERCULES</Text>
      <Text style={styles.subtitle}>Loading your training data...</Text>
      <ActivityIndicator
        size="small"
        color={theme.colors.accent}
        style={styles.spinner}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.space.lg,
  },
  logo: {
    width: 88,
    height: 88,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: theme.colors.border,
    marginBottom: theme.space.md,
  },
  title: {
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.bold,
    fontSize: 22,
    letterSpacing: 3,
  },
  subtitle: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.medium,
    fontSize: 13,
    marginTop: theme.space.xs,
  },
  spinner: {
    marginTop: theme.space.lg,
  },
});
