import React, { useCallback, useState } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../theme/colors';
import { Spacing, Radius } from '../theme/spacing';
import { Metrics } from '../theme';
import { Text } from '../components/atoms/Text';
import { Badge } from '../components/atoms/Badge';
import { getAllMatches } from '../services/database';
import { Match } from '../services/types';
import type { HistoryStackParamList } from '../navigation/types';

type Nav = NativeStackNavigationProp<HistoryStackParamList>;

type FilterType = 'ALL' | 'SINGLES' | 'DOUBLES';

function formatDate(iso: string): string {
  const d = new Date(iso);
  const today = new Date();
  const isToday = d.toDateString() === today.toDateString();
  if (isToday) {
    return `Today, ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  }
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  if (d.toDateString() === yesterday.toDateString()) {
    return `Yesterday, ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  }
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' }) +
    ` · ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
}

export const HistoryScreen = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<Nav>();
  const [matches, setMatches] = useState<Match[]>([]);
  const [filter, setFilter] = useState<FilterType>('ALL');
  const [refreshing, setRefreshing] = useState(false);

  const loadMatches = useCallback(async () => {
    const all = await getAllMatches();
    setMatches(all.filter((m) => m.status === 'completed'));
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadMatches();
    }, [loadMatches])
  );

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadMatches();
    setRefreshing(false);
  };

  const filtered = matches.filter((m) => {
    if (filter === 'ALL') return true;
    return m.type.toUpperCase() === filter;
  });

  const renderItem = ({ item }: { item: Match }) => {
    const isTeam1Winner = item.winner === item.player1_name;
    const winnerLabel = item.winner
      ? `• ${item.winner.toUpperCase()} WON`
      : '• COMPLETED';

    return (
      <TouchableOpacity
        style={styles.matchCard}
        onPress={() => navigation.navigate('Scorecard', { matchId: item.id })}
        activeOpacity={0.8}
      >
        <View style={styles.cardTop}>
          <Badge label={item.type.toUpperCase()} variant="matchType" />
          <Text variant="bodySmall" color={Colors.onSurfaceVariant}>
            {formatDate(item.created_at)}
          </Text>
        </View>

        <View style={styles.cardRow}>
          <Text variant="headlineSmall" style={styles.playerText} numberOfLines={1}>
            {item.player1_name}
          </Text>
          <View style={styles.scoreBlock}>
            <Text
              variant="headlineMedium"
              color={isTeam1Winner ? Colors.primary : Colors.onSurface}
              style={styles.scoreNum}
            >
              {item.team1_score}
            </Text>
            <Text variant="bodyMedium" color={Colors.onSurfaceVariant} style={styles.scoreSep}>
              {' '}
            </Text>
            <Text
              variant="headlineMedium"
              color={!isTeam1Winner ? Colors.primary : Colors.onSurface}
              style={styles.scoreNum}
            >
              {item.team2_score}
            </Text>
          </View>
          <Text variant="headlineSmall" style={[styles.playerText, styles.playerRight]} numberOfLines={1}>
            {item.player2_name}
          </Text>
        </View>

        <View style={styles.cardBottom}>
          <Badge label={winnerLabel} variant="winner" />
          <Ionicons name="chevron-forward" size={Metrics.scale(18)} color={Colors.onSurfaceVariant} />
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerBtn} activeOpacity={0.7}>
          <Ionicons name="menu" size={Metrics.scale(22)} color={Colors.primary} />
        </TouchableOpacity>
        <Text variant="headlineSmall" uppercase style={styles.headerTitle}>History</Text>
        <TouchableOpacity style={styles.headerBtn} activeOpacity={0.7}>
          <Ionicons name="settings-outline" size={Metrics.scale(20)} color={Colors.primary} />
        </TouchableOpacity>
      </View>

      {/* Filters */}
      <View style={styles.filters}>
        {(['ALL', 'SINGLES', 'DOUBLES'] as FilterType[]).map((f) => (
          <TouchableOpacity
            key={f}
            onPress={() => setFilter(f)}
            activeOpacity={0.8}
          >
            <Badge label={f} variant="filter" active={filter === f} />
          </TouchableOpacity>
        ))}
      </View>

      {/* List */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={Colors.primary}
          />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="time-outline" size={Metrics.scale(48)} color={Colors.outlineVariant} />
            <Text variant="bodyMedium" color={Colors.onSurfaceVariant} style={styles.emptyText}>
              No matches yet.{'\n'}Start a new match from the Match tab!
            </Text>
          </View>
        }
      />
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
    paddingTop: Spacing.base,
    paddingBottom: Spacing.md,
  },
  headerBtn: {
    width: Metrics.scale(36),
    height: Metrics.scale(36),
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    letterSpacing: 1.5,
  },
  filters: {
    flexDirection: 'row',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.base,
    paddingBottom: Spacing.base,
  },
  list: {
    paddingHorizontal: Spacing.base,
    paddingBottom: Spacing.xl3,
    gap: Spacing.md,
  },
  matchCard: {
    backgroundColor: Colors.surfaceContainer,
    borderRadius: Radius.xl,
    padding: Spacing.base,
    gap: Spacing.md,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  playerText: {
    flex: 1,
  },
  playerRight: {
    textAlign: 'right',
  },
  scoreBlock: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
  },
  scoreNum: {
    minWidth: Metrics.scale(28),
    textAlign: 'center',
  },
  scoreSep: {
    marginHorizontal: Spacing.xs,
  },
  cardBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    paddingTop: Spacing.xl3,
    gap: Spacing.base,
  },
  emptyText: {
    textAlign: 'center',
    lineHeight: Metrics.fontScale(22),
  },
});
