import { View, FlatList, StyleSheet } from 'react-native';
import Screen from '../components/layout/Screen';
import TopBar from '../components/layout/TopBar';
import SectionHeader from '../components/ui/SectionHeader';
import SecondaryBtn from '../components/ui/SecondaryBtn';
import PlanCard from '../components/workout/PlanCard';
import PlansEmptyState from '../components/workout/PlansEmptyState';
import { useAppSelector } from '../store';
import { selectPlans } from '../store/plansSlice';
import { theme } from '../theme';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { TabParamList, RootStackParamList } from '../types';

function onPresetPress(){}

type Props = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, 'Workout'>,
  NativeStackScreenProps<RootStackParamList>
>;

export default function WorkoutScreen({navigation}: Props) {
  const plans = useAppSelector(selectPlans);
  return (
    <Screen scroll={false}>
      <View style={styles.topBar}>
        <TopBar
          title="Workout"
          showBell={false}
          onSearchPress={() => {
            navigation.navigate('Search')
          }}
        />
      </View>

      <FlatList
        style={styles.list}
        contentContainerStyle={styles.listContent}
        data={plans}
        keyExtractor={(plan) => plan.id}
        ListHeaderComponent={<SectionHeader label="Existing plans" count={plans.length} />}
        ListEmptyComponent={<PlansEmptyState onPresetPress={onPresetPress}/>}
        renderItem={({ item }) => (
          <PlanCard
            plan={item}
            onPress={() => {
              navigation.navigate('PlanDetail', { planId: item.id });
            }}
          />
        )}
      />

      <View style={styles.footer}>
        <SecondaryBtn
          title="New Plan"
          icon="add"
          onPress={() => {
            navigation.navigate('NewPlan');
          }}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  topBar: {
    paddingHorizontal: theme.space.md,
    paddingVertical: theme.space.sm,
  },
  list: { flex: 1 },
  listContent: { padding: theme.space.md, gap: 12 },
  footer: {
    padding: theme.space.md,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    backgroundColor: theme.colors.background,
  },
});