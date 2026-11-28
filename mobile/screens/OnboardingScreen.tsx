import { useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import {
  findUserByEmail,
  loginExistingUser,
  registerNewUser,
  type InitialDbState,
} from '../db/database';
import { useAppDispatch } from '../store';
import { hydrateCustomExercises } from '../store/exercisesSlice';
import { hydrateHistory } from '../store/historySlice';
import { hydratePlans } from '../store/plansSlice';
import { hydrateProfile, type WeightUnit } from '../store/profileSlice';
import { hydrateSession } from '../store/sessionSlice';
import { theme } from '../theme';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function OnboardingScreen() {
  const dispatch = useAppDispatch();

  const [step, setStep] = useState<1 | 2>(1);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);

  const [unit, setUnit] = useState<WeightUnit>('kg');
  const [restSec, setRestSec] = useState('90');
  const [heightCm, setHeightCm] = useState('175');
  const [weightVal, setWeightVal] = useState('');
  const [busy, setBusy] = useState(false);

  function hydrateAll(state: InitialDbState) {
    dispatch(hydratePlans(state.plans));
    dispatch(hydrateHistory(state.history));
    dispatch(hydrateCustomExercises(state.customExercises));
    dispatch(hydrateSession(state.activeSession));
    dispatch(hydrateProfile(state.profile));
  }

  async function handleNextStep() {
    if (busy) return;
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName) {
      setError('Please enter your name.');
      return;
    }
    if (!EMAIL_RE.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    setError(null);
    setBusy(true);
    try {
      const existing = await findUserByEmail(trimmedEmail);
      if (existing) {
        const restored = await loginExistingUser(trimmedEmail, trimmedName);
        hydrateAll(restored);
        return;
      }
      setStep(2);
    } catch {
      setError('Could not check existing account. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  async function handleFinish(useDefaults = false) {
    if (busy) return;
    setBusy(true);
    try {
      const created = await registerNewUser({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        unit: useDefaults ? 'kg' : unit,
        restSec: useDefaults ? '90' : restSec.trim() || '90',
        heightCm: useDefaults ? '175' : heightCm.trim() || '175',
        weightVal: useDefaults ? '' : weightVal.trim(),
      });
      hydrateAll(created);
    } finally {
      setBusy(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.topRow}>
            <View style={styles.stepPill}>
              <Text style={styles.stepPillText}>STEP {step} OF 2</Text>
            </View>
          </View>

          {step === 1 ? (
            <View style={styles.body}>
              <Image
                source={require('../assets/icon.png')}
                style={styles.logo}
                resizeMode="contain"
              />
              <Text style={styles.title}>Welcome to Hercules</Text>
              <Text style={styles.subtitle}>
                Let&apos;s set up your profile. Your workouts and plans are
                saved locally on your device.
              </Text>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>YOUR NAME</Text>
                <TextInput
                  value={name}
                  onChangeText={(t) => {
                    setName(t);
                    if (error) setError(null);
                  }}
                  placeholder="e.g. Abhiram"
                  placeholderTextColor={theme.colors.textSecondary}
                  autoCapitalize="words"
                  returnKeyType="next"
                  style={styles.input}
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>EMAIL ADDRESS</Text>
                <TextInput
                  value={email}
                  onChangeText={(t) => {
                    setEmail(t);
                    if (error) setError(null);
                  }}
                  placeholder="you@example.com"
                  placeholderTextColor={theme.colors.textSecondary}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  returnKeyType="done"
                  onSubmitEditing={handleNextStep}
                  style={styles.input}
                />
              </View>

              {error && <Text style={styles.errorText}>{error}</Text>}

              <Pressable
                onPress={handleNextStep}
                style={({ pressed }) => [
                  styles.primaryBtn,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.primaryBtnText}>Continue</Text>
                <Ionicons
                  name="arrow-forward"
                  size={18}
                  color={theme.colors.textOnAccent}
                />
              </Pressable>
            </View>
          ) : (
            <View style={styles.body}>
              <Pressable
                onPress={() => setStep(1)}
                style={({ pressed }) => [
                  styles.backBtn,
                  pressed && styles.pressed,
                ]}
              >
                <Ionicons
                  name="chevron-back"
                  size={18}
                  color={theme.colors.textSecondary}
                />
                <Text style={styles.backText}>Back</Text>
              </Pressable>

              <Text style={styles.title}>Training Preferences</Text>
              <Text style={styles.subtitle}>
                Customize your defaults. You can change these anytime in
                Profile.
              </Text>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>WEIGHT UNIT</Text>
                <View style={styles.unitRow}>
                  {(['kg', 'lb'] as const).map((u) => (
                    <Pressable
                      key={u}
                      onPress={() => setUnit(u)}
                      style={[
                        styles.unitOption,
                        unit === u && styles.unitOptionActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.unitOptionText,
                          unit === u && styles.unitOptionTextActive,
                        ]}
                      >
                        {u.toUpperCase()}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>DEFAULT REST TIMER (SECONDS)</Text>
                <TextInput
                  value={restSec}
                  onChangeText={setRestSec}
                  placeholder="90"
                  placeholderTextColor={theme.colors.textSecondary}
                  keyboardType="number-pad"
                  style={styles.input}
                />
              </View>

              <View style={styles.rowFields}>
                <View style={[styles.fieldGroup, styles.flex]}>
                  <Text style={styles.label}>HEIGHT (CM)</Text>
                  <TextInput
                    value={heightCm}
                    onChangeText={setHeightCm}
                    placeholder="175"
                    placeholderTextColor={theme.colors.textSecondary}
                    keyboardType="numeric"
                    style={styles.input}
                  />
                </View>

                <View style={[styles.fieldGroup, styles.flex]}>
                  <Text style={styles.label}>
                    BODY WEIGHT ({unit.toUpperCase()})
                  </Text>
                  <TextInput
                    value={weightVal}
                    onChangeText={setWeightVal}
                    placeholder="Optional"
                    placeholderTextColor={theme.colors.textSecondary}
                    keyboardType="numeric"
                    style={styles.input}
                  />
                </View>
              </View>

              <Pressable
                onPress={() => handleFinish(false)}
                style={({ pressed }) => [
                  styles.primaryBtn,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.primaryBtnText}>Get Started</Text>
              </Pressable>

              <Pressable
                onPress={() => handleFinish(true)}
                style={({ pressed }) => [
                  styles.skipBtn,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.skipBtnText}>Skip &amp; use defaults</Text>
              </Pressable>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  flex: {
    flex: 1,
  },
  scroll: {
    flexGrow: 1,
    padding: theme.space.lg,
    justifyContent: 'center',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginBottom: theme.space.lg,
  },
  stepPill: {
    backgroundColor: theme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  stepPillText: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.semiBold,
    fontSize: 11,
    letterSpacing: 1,
  },
  body: {
    gap: theme.space.md,
  },
  logo: {
    width: 68,
    height: 68,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: theme.colors.border,
    marginBottom: theme.space.xs,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
    marginBottom: theme.space.xs,
  },
  backText: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.medium,
    fontSize: 14,
  },
  title: {
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.bold,
    fontSize: 28,
  },
  subtitle: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.regular,
    fontSize: 14,
    lineHeight: 20,
    marginBottom: theme.space.sm,
  },
  fieldGroup: {
    gap: theme.space.xs,
  },
  rowFields: {
    flexDirection: 'row',
    gap: theme.space.md,
  },
  label: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.semiBold,
    fontSize: 11,
    letterSpacing: 1,
  },
  input: {
    minHeight: theme.minTapHeight,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.card,
    paddingHorizontal: theme.space.md,
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.medium,
    fontSize: 15,
  },
  unitRow: {
    flexDirection: 'row',
    gap: theme.space.sm,
  },
  unitOption: {
    flex: 1,
    minHeight: theme.minTapHeight,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unitOptionActive: {
    backgroundColor: theme.colors.surfaceActive,
    borderColor: theme.colors.accent,
  },
  unitOptionText: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.bold,
    fontSize: 15,
  },
  unitOptionTextActive: {
    color: theme.colors.accent,
  },
  errorText: {
    color: theme.colors.danger,
    fontFamily: theme.fonts.medium,
    fontSize: 13,
  },
  primaryBtn: {
    minHeight: theme.minTapHeight,
    backgroundColor: theme.colors.accent,
    borderRadius: theme.radius.card,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.space.sm,
    marginTop: theme.space.sm,
  },
  primaryBtnText: {
    color: theme.colors.textOnAccent,
    fontFamily: theme.fonts.bold,
    fontSize: 16,
  },
  skipBtn: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  skipBtnText: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.medium,
    fontSize: 14,
  },
  pressed: {
    opacity: 0.75,
  },
});
