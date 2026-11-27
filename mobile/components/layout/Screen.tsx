import type { ReactNode } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { theme } from '../../theme';

type Props = {
  children: ReactNode;
  header?: ReactNode;
  scroll?: boolean; // optional
};

export default function Screen({ children, header, scroll = true }: Props) {
  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      {header}
      {scroll ? (
        <ScrollView contentContainerStyle={styles.content}>{children}</ScrollView>
      ) : (
        children
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: theme.colors.background },
  content: { padding: theme.space.md, gap: theme.space.lg },
});