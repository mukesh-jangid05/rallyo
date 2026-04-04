import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../theme/colors';
import { Spacing, Radius } from '../theme/spacing';
import { Metrics } from '../theme';
import { Text } from '../components/atoms/Text';
import { Button } from '../components/atoms/Button';
import { createMatch } from '../services/database';
import type { MatchStackParamList } from '../navigation/types';
import type { MatchType, GameLength } from '../services/types';

type Nav = NativeStackNavigationProp<MatchStackParamList>;

const GAME_LENGTHS: GameLength[] = [11, 15, 21];

export const CreateMatchScreen = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<Nav>();

  const [matchType, setMatchType] = useState<MatchType>('singles');
  const [gameLength, setGameLength] = useState<GameLength>(11);
  const [player1, setPlayer1] = useState('');
  const [player2, setPlayer2] = useState('');
  const [player3, setPlayer3] = useState('');
  const [player4, setPlayer4] = useState('');
  const [loading, setLoading] = useState(false);

  const isValid =
    player1.trim().length > 0 &&
    player2.trim().length > 0 &&
    (matchType === 'singles' ||
      (player3.trim().length > 0 && player4.trim().length > 0));

  const handleStart = async () => {
    if (!isValid) return;
    setLoading(true);
    try {
      const matchId = await createMatch({
        type: matchType,
        player1_name: player1.trim(),
        player2_name: player2.trim(),
        player3_name: matchType === 'doubles' ? player3.trim() : undefined,
        player4_name: matchType === 'doubles' ? player4.trim() : undefined,
        game_length: gameLength,
      });
      navigation.replace('Scoring', { matchId });
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={[styles.container, { paddingTop: insets.top }]}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} activeOpacity={0.7} style={styles.backBtn}>
            <Ionicons name="chevron-back" size={Metrics.scale(22)} color={Colors.onSurface} />
          </TouchableOpacity>
          <Text variant="headlineSmall" uppercase style={styles.headerTitle}>
            New Match
          </Text>
          <View style={styles.backBtn} />
        </View>

        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Match Type */}
          <View style={styles.section}>
            <Text variant="labelLarge" color={Colors.onSurfaceVariant} uppercase style={styles.sectionLabel}>
              Match Type
            </Text>
            <View style={styles.toggleRow}>
              {(['singles', 'doubles'] as MatchType[]).map((t) => (
                <TouchableOpacity
                  key={t}
                  style={[styles.togglePill, matchType === t && styles.toggleActive]}
                  onPress={() => setMatchType(t)}
                  activeOpacity={0.8}
                >
                  <Text
                    variant="labelLarge"
                    color={matchType === t ? Colors.onPrimary : Colors.onSurfaceVariant}
                    uppercase
                  >
                    {t}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Game Length */}
          <View style={styles.section}>
            <Text variant="labelLarge" color={Colors.onSurfaceVariant} uppercase style={styles.sectionLabel}>
              Game Length
            </Text>
            <View style={styles.pillRow}>
              {GAME_LENGTHS.map((len) => (
                <TouchableOpacity
                  key={len}
                  style={[styles.lengthPill, gameLength === len && styles.lengthActive]}
                  onPress={() => setGameLength(len)}
                  activeOpacity={0.8}
                >
                  <Text
                    variant="headlineSmall"
                    color={gameLength === len ? Colors.onPrimary : Colors.onSurface}
                  >
                    {len}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Players */}
          <View style={styles.section}>
            <Text variant="labelLarge" color={Colors.onSurfaceVariant} uppercase style={styles.sectionLabel}>
              Players
            </Text>

            {matchType === 'singles' ? (
              <View style={styles.playersBlock}>
                <PlayerField
                  label={null}
                  placeholder="Player 1 Name"
                  value={player1}
                  onChange={setPlayer1}
                />
                <View style={styles.vsBadge}>
                  <Text variant="labelLarge" color={Colors.onSurfaceVariant}>VS</Text>
                </View>
                <PlayerField
                  label={null}
                  placeholder="Player 2 Name"
                  value={player2}
                  onChange={setPlayer2}
                />
              </View>
            ) : (
              <View style={styles.playersBlock}>
                <Text variant="labelMedium" color={Colors.primary} uppercase style={styles.teamLabel}>
                  Team 1
                </Text>
                <PlayerField placeholder="Player 1 Name" value={player1} onChange={setPlayer1} />
                <PlayerField placeholder="Player 2 Name" value={player3} onChange={setPlayer3} />
                <View style={styles.vsBadge}>
                  <Text variant="labelLarge" color={Colors.onSurfaceVariant}>VS</Text>
                </View>
                <Text variant="labelMedium" color={Colors.tertiary} uppercase style={styles.teamLabel}>
                  Team 2
                </Text>
                <PlayerField placeholder="Player 3 Name" value={player2} onChange={setPlayer2} />
                <PlayerField placeholder="Player 4 Name" value={player4} onChange={setPlayer4} />
              </View>
            )}
          </View>

          {/* Start Button */}
          <TouchableOpacity
            onPress={handleStart}
            disabled={!isValid || loading}
            activeOpacity={0.85}
            style={[styles.startBtn, (!isValid || loading) && styles.startBtnDisabled]}
          >
            <LinearGradient
              colors={[Colors.primary, Colors.primaryContainer]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.startBtnInner}
            >
              <Text variant="labelLarge" color={Colors.onPrimary} uppercase>
                {loading ? 'Starting...' : 'Start Game'}
              </Text>
              <Ionicons name="play" size={Metrics.scale(16)} color={Colors.onPrimary} />
            </LinearGradient>
          </TouchableOpacity>
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
};

interface PlayerFieldProps {
  label?: string | null;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
}

function PlayerField({ label, placeholder, value, onChange }: PlayerFieldProps) {
  return (
    <View style={fieldStyles.wrap}>
      {label && (
        <Text variant="labelSmall" color={Colors.onSurfaceVariant} uppercase style={fieldStyles.label}>
          {label}
        </Text>
      )}
      <TextInput
        style={fieldStyles.input}
        placeholder={placeholder}
        placeholderTextColor={Colors.onSurfaceVariant}
        value={value}
        onChangeText={onChange}
        autoCorrect={false}
        autoCapitalize="words"
      />
    </View>
  );
}

const fieldStyles = StyleSheet.create({
  wrap: { gap: Spacing.xs },
  label: { marginBottom: Metrics.scale(2) },
  input: {
    backgroundColor: Colors.surfaceContainerHigh,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.base,
    paddingVertical: Metrics.verticalScale(14),
    color: Colors.onSurface,
    fontSize: Metrics.fontScale(15),
    fontWeight: '400',
  },
});

const styles = StyleSheet.create({
  root: { flex: 1 },
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
  },
  backBtn: {
    width: Metrics.scale(36),
    height: Metrics.scale(36),
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    letterSpacing: 1.5,
  },
  scroll: {
    paddingHorizontal: Spacing.base,
    paddingBottom: Spacing.xl3,
    gap: Spacing.xl,
  },
  section: {
    gap: Spacing.md,
  },
  sectionLabel: {
    letterSpacing: 1,
  },
  toggleRow: {
    flexDirection: 'row',
    backgroundColor: Colors.surfaceContainer,
    borderRadius: Radius.full,
    padding: Metrics.scale(4),
    gap: Metrics.scale(4),
  },
  togglePill: {
    flex: 1,
    paddingVertical: Metrics.verticalScale(11),
    borderRadius: Radius.full,
    alignItems: 'center',
  },
  toggleActive: {
    backgroundColor: Colors.primary,
  },
  pillRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  lengthPill: {
    flex: 1,
    paddingVertical: Metrics.verticalScale(14),
    backgroundColor: Colors.surfaceContainer,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lengthActive: {
    backgroundColor: Colors.primaryDim,
  },
  playersBlock: {
    gap: Spacing.md,
  },
  teamLabel: {
    marginTop: Spacing.xs,
  },
  vsBadge: {
    alignItems: 'center',
    paddingVertical: Spacing.xs,
  },
  startBtn: {
    borderRadius: Radius.lg,
    overflow: 'hidden',
    marginTop: Spacing.md,
  },
  startBtnInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingVertical: Metrics.verticalScale(16),
  },
  startBtnDisabled: {
    opacity: 0.5,
  },
});
