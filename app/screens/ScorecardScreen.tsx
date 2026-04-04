import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Share,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../theme/colors';
import { Spacing, Radius } from '../theme/spacing';
import { Metrics } from '../theme';
import { Text } from '../components/atoms/Text';
import { Badge } from '../components/atoms/Badge';
import { getMatchById, getScoreEvents } from '../services/database';
import { Match, ScoreEvent } from '../services/types';
import type { HistoryStackParamList } from '../navigation/types';

type Nav = NativeStackNavigationProp<HistoryStackParamList>;
type RouteType = RouteProp<HistoryStackParamList, 'Scorecard'>;

function formatDateTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }) + ' · ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function formatDuration(created: string, updated: string): string {
  const ms = new Date(updated).getTime() - new Date(created).getTime();
  const totalSecs = Math.floor(ms / 1000);
  const mins = Math.floor(totalSecs / 60);
  const secs = totalSecs % 60;
  if (mins === 0) return `${secs}s`;
  return `${mins}m ${secs}s`;
}

export const ScorecardScreen = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<Nav>();
  const route = useRoute<RouteType>();
  const { matchId } = route.params;

  const [match, setMatch] = useState<Match | null>(null);
  const [events, setEvents] = useState<ScoreEvent[]>([]);

  const load = useCallback(async () => {
    const [m, evts] = await Promise.all([
      getMatchById(matchId),
      getScoreEvents(matchId),
    ]);
    setMatch(m);
    setEvents(evts);
  }, [matchId]);

  useEffect(() => {
    load();
  }, [load]);

  const handleShare = async () => {
    if (!match) return;
    const msg = `Rallyo Match Result\n${match.player1_name} ${match.team1_score} — ${match.team2_score} ${match.player2_name}\nWinner: ${match.winner ?? 'N/A'}\n📍 ${formatDateTime(match.created_at)}`;
    await Share.share({ message: msg });
  };

  if (!match) return null;

  const isTeam1Winner = match.winner === match.player1_name;
  const total = match.team1_score + match.team2_score;
  const momentumRatio = total === 0 ? 0.5 : match.team1_score / total;

  // Filter only point events for the log
  const pointEvents = events.filter((e) => e.event_type === 'point');

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} activeOpacity={0.7} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={Metrics.scale(20)} color={Colors.primary} />
          <Text variant="labelLarge" color={Colors.primary} uppercase>Scorecard</Text>
        </TouchableOpacity>
        <Text variant="labelLarge" color={Colors.onSurfaceVariant} style={styles.logo}>RALLYO</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Summary Card */}
        <View style={styles.summaryCard}>
          {/* Match meta */}
          <View style={styles.matchMeta}>
            <Text variant="labelSmall" color={Colors.onSurfaceVariant} uppercase>
              {match.type === 'doubles' ? 'Doubles Match' : 'Singles Match'}
            </Text>
            <Text variant="bodySmall" color={Colors.onSurfaceVariant}>
              {formatDateTime(match.created_at)}
            </Text>
          </View>

          {/* Score hero */}
          <View style={styles.scoreHero}>
            <View style={styles.heroSide}>
              <Text variant="headlineMedium" numberOfLines={1}>{match.player1_name.toUpperCase()}</Text>
              <Text
                variant="displayMedium"
                color={isTeam1Winner ? Colors.primary : Colors.onSurface}
                style={styles.heroScore}
              >
                {match.team1_score}
              </Text>
            </View>

            <Text variant="bodyLarge" color={Colors.onSurfaceVariant} style={styles.vsText}>VS</Text>

            <View style={[styles.heroSide, styles.heroRight]}>
              <Text variant="headlineMedium" numberOfLines={1} style={styles.rightName}>
                {match.player2_name.toUpperCase()}
              </Text>
              <Text
                variant="displayMedium"
                color={!isTeam1Winner ? Colors.primary : Colors.onSurface}
                style={styles.heroScore}
              >
                {match.team2_score}
              </Text>
            </View>
          </View>

          {/* Winner badge */}
          {match.winner && (
            <View style={styles.winnerRow}>
              <Badge label={`🏆 ${match.winner} Won`} variant="winner" />
              <Text variant="bodySmall" color={Colors.onSurfaceVariant}>
                Duration: {formatDuration(match.created_at, match.updated_at)}
              </Text>
            </View>
          )}

          {/* Momentum bar */}
          <View style={styles.momentumSection}>
            <View style={styles.momentumLabels}>
              <Text variant="labelSmall" color={Colors.primary}>{match.player1_name}</Text>
              <Text variant="labelSmall" color={Colors.onSurfaceVariant} uppercase>Momentum</Text>
              <Text variant="labelSmall" color={Colors.tertiary}>{match.player2_name}</Text>
            </View>
            <View style={styles.momentumTrack}>
              <LinearGradient
                colors={[Colors.error, Colors.primary]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={[styles.momentumFill, { width: `${momentumRatio * 100}%` }]}
              />
            </View>
          </View>
        </View>

        {/* Point Log */}
        <View style={styles.logSection}>
          <Text variant="labelLarge" color={Colors.onSurfaceVariant} uppercase style={styles.logTitle}>
            Point Log
          </Text>

          {pointEvents.length === 0 ? (
            <Text variant="bodyMedium" color={Colors.onSurfaceVariant} style={styles.emptyLog}>
              No points recorded.
            </Text>
          ) : (
            pointEvents.map((evt, idx) => {
              // Detect server change by comparing adjacent events
              const prevEvt = pointEvents[idx - 1];
              const serverChanged =
                idx > 0 && prevEvt && evt.server !== prevEvt.server;

              const isTeam1Point = evt.scoring_team === 1;

              return (
                <React.Fragment key={evt.id}>
                  {serverChanged && (
                    <View style={styles.sideOutRow}>
                      <View style={styles.sideOutLine} />
                      <Text variant="labelSmall" color={Colors.outlineVariant} uppercase style={styles.sideOutLabel}>
                        Service Change
                      </Text>
                      <View style={styles.sideOutLine} />
                    </View>
                  )}

                  <View style={styles.logRow}>
                    {/* Index */}
                    <Text variant="labelSmall" color={Colors.outlineVariant} style={styles.logIndex}>
                      {idx + 1}
                    </Text>

                    {/* Server name */}
                    <Text variant="bodySmall" color={Colors.onSurfaceVariant} style={styles.logServer}>
                      {evt.server ?? '—'} serving
                    </Text>

                    {/* Divider point */}
                    <Ionicons
                      name="ellipse"
                      size={Metrics.scale(5)}
                      color={Colors.outlineVariant}
                    />

                    {/* Score delta */}
                    <View style={styles.logScoreDelta}>
                      <Text
                        variant="labelMedium"
                        color={isTeam1Point ? Colors.primary : Colors.onSurface}
                      >
                        {isTeam1Point ? `+1 → ` : ''}
                        {evt.team1_score}
                      </Text>
                      <Text variant="labelSmall" color={Colors.outlineVariant}>{' – '}</Text>
                      <Text
                        variant="labelMedium"
                        color={!isTeam1Point ? Colors.primary : Colors.onSurface}
                      >
                        {evt.team2_score}
                        {!isTeam1Point ? ` ← +1` : ''}
                      </Text>
                    </View>
                  </View>
                </React.Fragment>
              );
            })
          )}
        </View>

        {/* Share Button */}
        <TouchableOpacity onPress={handleShare} style={styles.shareBtn} activeOpacity={0.8}>
          <Ionicons name="share-outline" size={Metrics.scale(17)} color={Colors.primary} />
          <Text variant="labelLarge" color={Colors.primary} uppercase>Share Result</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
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
    flexDirection: 'row',
    alignItems: 'center',
    gap: Metrics.scale(4),
  },
  logo: {
    letterSpacing: 2,
  },
  scroll: {
    paddingHorizontal: Spacing.base,
    paddingBottom: Spacing.xl3,
    gap: Spacing.xl,
  },
  summaryCard: {
    backgroundColor: Colors.surfaceContainer,
    borderRadius: Radius.xl,
    padding: Spacing.base,
    gap: Spacing.base,
  },
  matchMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  scoreHero: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.sm,
  },
  heroSide: {
    flex: 1,
    gap: Spacing.xs,
  },
  heroRight: {
    alignItems: 'flex-end',
  },
  rightName: {
    textAlign: 'right',
  },
  heroScore: {
    lineHeight: Metrics.fontScale(60),
  },
  vsText: {
    textAlign: 'center',
    paddingHorizontal: Spacing.md,
  },
  winnerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  momentumSection: {
    gap: Spacing.xs,
    marginTop: Spacing.xs,
  },
  momentumLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  momentumTrack: {
    height: Metrics.scale(5),
    backgroundColor: Colors.surfaceContainerHigh,
    borderRadius: Radius.full,
    overflow: 'hidden',
  },
  momentumFill: {
    height: '100%',
    borderRadius: Radius.full,
  },
  logSection: {
    gap: Spacing.md,
  },
  logTitle: {
    letterSpacing: 1.5,
    marginBottom: Spacing.xs,
  },
  emptyLog: {
    textAlign: 'center',
    paddingVertical: Spacing.xl,
  },
  sideOutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginVertical: Spacing.xs,
  },
  sideOutLine: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.outlineVariant,
    opacity: 0.4,
  },
  sideOutLabel: {
    letterSpacing: 1,
  },
  logRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Metrics.verticalScale(7),
    backgroundColor: Colors.surfaceContainerLow,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
  },
  logIndex: {
    width: Metrics.scale(18),
    textAlign: 'right',
  },
  logServer: {
    flex: 1,
  },
  logScoreDelta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  shareBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.primaryBorder,
    borderRadius: Radius.lg,
    paddingVertical: Metrics.verticalScale(14),
  },
});
