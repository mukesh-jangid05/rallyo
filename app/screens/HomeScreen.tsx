import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../theme/colors';
import { Spacing, Radius } from '../theme/spacing';
import { Metrics } from '../theme';
import { Text } from '../components/atoms/Text';
import { Button } from '../components/atoms/Button';
import { Badge } from '../components/atoms/Badge';
import { getActiveMatch, getAllMatches, abandonMatch } from '../services/database';
import { Match } from '../services/types';
import type { MatchStackParamList } from '../navigation/types';

type Nav = NativeStackNavigationProp<MatchStackParamList>;

export const HomeScreen = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<Nav>();
  const [activeMatch, setActiveMatch] = useState<Match | null>(null);
  const [totalMatches, setTotalMatches] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    const [active, all] = await Promise.all([getActiveMatch(), getAllMatches()]);
    setActiveMatch(active);
    setTotalMatches(all.filter((m) => m.status === 'completed').length);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, [loadData]);

  const handleResume = () => {
    if (activeMatch) {
      navigation.navigate('Scoring', { matchId: activeMatch.id });
    }
  };

  const handleAbandon = () => {
    Alert.alert(
      'Abandon Match?',
      'This match will be marked as complete and cannot be resumed.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Abandon',
          style: 'destructive',
          onPress: async () => {
            if (activeMatch) {
              await abandonMatch(activeMatch.id);
              setActiveMatch(null);
            }
          },
        },
      ]
    );
  };

  const handleNewMatch = () => {
    navigation.navigate('CreateMatch');
  };

  const team1Name = activeMatch?.player1_name ?? 'Player 1';
  const team2Name = activeMatch?.player2_name ?? 'Player 2';

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={Colors.primary}
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.logoRow}>
            <Ionicons name="tennisball" size={Metrics.scale(22)} color={Colors.primary} />
            <View style={styles.logoTextWrap}>
              <Text variant="headlineMedium" color={Colors.primary} style={styles.logoText}>
                RALLYO
              </Text>
              <Text variant="labelSmall" color={Colors.onSurfaceVariant}>
                PICKLEBALL SCORER
              </Text>
            </View>
          </View>
        </View>

        {/* Welcome */}
        <View style={styles.welcomeBlock}>
          <Text variant="labelMedium" color={Colors.onSurfaceVariant} uppercase>
            Welcome Back, Champ
          </Text>
          <Text variant="headlineLarge" style={styles.welcomeTitle}>
            Ready for the{'\n'}next{' '}
            <Text variant="headlineLarge" color={Colors.primary}>
              Rally?
            </Text>
          </Text>
        </View>

        {/* Active Match Card */}
        {activeMatch && (
          <View style={styles.activeMatchCard}>
            <View style={styles.activeMatchHeader}>
              <Badge label="MATCH IN PROGRESS" variant="status" active />
              <Text variant="labelSmall" color={Colors.onSurfaceVariant}>
                {activeMatch.type === 'doubles' ? 'Doubles' : 'Singles'} · To {activeMatch.game_length}
              </Text>
            </View>

            {/* Score display */}
            <View style={styles.scoreRow}>
              <View style={styles.playerSide}>
                <View style={styles.avatar}>
                  <Text variant="headlineSmall" color={Colors.primary}>
                    {team1Name.charAt(0).toUpperCase()}
                  </Text>
                </View>
                <Text variant="headlineSmall">{team1Name}</Text>
              </View>

              <View style={styles.scoreCenter}>
                <Text variant="displayLarge" color={Colors.primary}>
                  {activeMatch.team1_score}
                </Text>
                <Text variant="headlineMedium" color={Colors.outlineVariant} style={styles.dash}>
                  —
                </Text>
                <Text variant="displayLarge" color={Colors.onSurface}>
                  {activeMatch.team2_score}
                </Text>
              </View>

              <View style={[styles.playerSide, styles.playerRight]}>
                <View style={styles.avatar}>
                  <Text variant="headlineSmall" color={Colors.onSurfaceVariant}>
                    {team2Name.charAt(0).toUpperCase()}
                  </Text>
                </View>
                <Text variant="headlineSmall">{team2Name}</Text>
              </View>
            </View>

            <Button label="Resume Match" onPress={handleResume} fullWidth style={styles.resumeBtn} />
            <TouchableOpacity onPress={handleAbandon} style={styles.abandonWrap} activeOpacity={0.7}>
              <Text variant="labelMedium" color={Colors.abandon} uppercase style={styles.abandonText}>
                Abandon Match
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Start New Match */}
        <TouchableOpacity onPress={handleNewMatch} activeOpacity={0.85} style={styles.newMatchBtn}>
          <LinearGradient
            colors={[Colors.primary, Colors.primaryContainer]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.newMatchGradient}
          >
            <Ionicons name="add-circle-outline" size={Metrics.scale(20)} color={Colors.onPrimary} />
            <Text variant="labelLarge" color={Colors.onPrimary} uppercase style={styles.newMatchText}>
              Start New Match
            </Text>
          </LinearGradient>
        </TouchableOpacity>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <View style={styles.statHeader}>
              <Ionicons name="trophy-outline" size={Metrics.scale(14)} color={Colors.primary} />
              <Text variant="labelSmall" color={Colors.onSurfaceVariant} uppercase style={styles.statLabel}>
                Matches Played
              </Text>
            </View>
            <Text variant="headlineMedium">{totalMatches}</Text>
          </View>

          <View style={styles.statCard}>
            <View style={styles.statHeader}>
              <Ionicons name="tennisball-outline" size={Metrics.scale(14)} color={Colors.tertiary} />
              <Text variant="labelSmall" color={Colors.onSurfaceVariant} uppercase style={styles.statLabel}>
                Status
              </Text>
            </View>
            <Text variant="headlineMedium" color={activeMatch ? Colors.primary : Colors.onSurfaceVariant}>
              {activeMatch ? 'Active' : 'Ready'}
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scroll: {
    paddingHorizontal: Spacing.base,
    paddingBottom: Spacing.xl3,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.base,
    marginTop: Spacing.sm,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  logoTextWrap: {
    gap: Metrics.scale(1),
  },
  logoText: {
    letterSpacing: 2,
  },
  welcomeBlock: {
    marginTop: Spacing.lg,
    marginBottom: Spacing.xl,
    gap: Spacing.xs,
  },
  welcomeTitle: {
    lineHeight: Metrics.fontScale(36),
  },
  activeMatchCard: {
    backgroundColor: Colors.surfaceContainer,
    borderRadius: Radius.xl,
    padding: Spacing.base,
    marginBottom: Spacing.base,
    gap: Spacing.md,
  },
  activeMatchHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.md,
  },
  playerSide: {
    alignItems: 'center',
    gap: Spacing.xs,
    flex: 1,
  },
  playerRight: {
    alignItems: 'flex-end',
  },
  avatar: {
    width: Metrics.scale(44),
    height: Metrics.scale(44),
    borderRadius: Metrics.scale(22),
    backgroundColor: Colors.surfaceContainerHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  dash: {
    lineHeight: Metrics.fontScale(72),
  },
  resumeBtn: {
    marginTop: Spacing.xs,
  },
  abandonWrap: {
    alignItems: 'center',
    paddingVertical: Spacing.xs,
  },
  abandonText: {
    textAlign: 'center',
  },
  newMatchBtn: {
    marginBottom: Spacing.xl,
    borderRadius: Radius.lg,
    overflow: 'hidden',
  },
  newMatchGradient: {
    height: Metrics.verticalScale(56),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    borderRadius: Radius.lg,
  },
  newMatchText: {
    letterSpacing: 1,
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.surfaceContainer,
    borderRadius: Radius.xl,
    padding: Spacing.base,
    gap: Spacing.xs,
  },
  statHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  statLabel: {
    flex: 1,
  },
});
