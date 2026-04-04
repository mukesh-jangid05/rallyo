import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Animated,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { Colors } from '../theme/colors';
import { Spacing, Radius } from '../theme/spacing';
import { Metrics } from '../theme';
import { Text } from '../components/atoms/Text';
import { Badge } from '../components/atoms/Badge';
import { getMatchById } from '../services/database';
import { addPoint, sideOut, undoLastPoint } from '../services/matchService';
import { Match } from '../services/types';
import type { MatchStackParamList } from '../navigation/types';

type Nav = NativeStackNavigationProp<MatchStackParamList>;
type RouteType = RouteProp<MatchStackParamList, 'Scoring'>;

const MAX_UNDOS = 3;

export const ScoringScreen = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<Nav>();
  const route = useRoute<RouteType>();
  const { matchId } = route.params;

  const [match, setMatch] = useState<Match | null>(null);
  const [gameOver, setGameOver] = useState(false);
  const [winner, setWinner] = useState<string | undefined>();
  const [selectedTeam, setSelectedTeam] = useState<1 | 2>(1);

  const score1Anim = useRef(new Animated.Value(1)).current;
  const score2Anim = useRef(new Animated.Value(1)).current;
  const momentumAnim = useRef(new Animated.Value(0.5)).current;

  const loadMatch = useCallback(async () => {
    const m = await getMatchById(matchId);
    if (m) {
      setMatch(m);
      if (m.status === 'completed') {
        setGameOver(true);
        setWinner(m.winner);
      }
      // Auto-select the serving team
      setSelectedTeam((m.serving_team ?? 1) as 1 | 2);
      // Update momentum
      const total = m.team1_score + m.team2_score;
      const ratio = total === 0 ? 0.5 : m.team1_score / total;
      Animated.timing(momentumAnim, {
        toValue: ratio, duration: 300, useNativeDriver: false,
      }).start();
    }
  }, [matchId, momentumAnim]);

  useEffect(() => {
    loadMatch();
  }, [loadMatch]);

  const animateScore = (anim: Animated.Value) => {
    Animated.sequence([
      Animated.timing(anim, { toValue: 1.25, duration: 100, useNativeDriver: true }),
      Animated.timing(anim, { toValue: 1.0, duration: 120, useNativeDriver: true }),
    ]).start();
  };

  const handleAddPoint = async () => {
    if (!match || gameOver) return;
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    animateScore(selectedTeam === 1 ? score1Anim : score2Anim);

    const state = await addPoint(match, selectedTeam);

    const updated = await getMatchById(matchId);
    setMatch(updated);

    // Update momentum
    const total = state.team1Score + state.team2Score;
    const ratio = total === 0 ? 0.5 : state.team1Score / total;
    Animated.timing(momentumAnim, {
      toValue: ratio, duration: 300, useNativeDriver: false,
    }).start();

    if (state.gameOver) {
      setGameOver(true);
      setWinner(state.winner);
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  };

  const handleSubtractPoint = async () => {
    // Subtract is effectively an undo of the last point
    if (!match || gameOver) return;
    await handleUndo();
  };

  const handleSideOut = async () => {
    if (!match || gameOver) return;
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await sideOut(match);
    const updated = await getMatchById(matchId);
    setMatch(updated);
    if (updated) {
      setSelectedTeam((updated.serving_team ?? 1) as 1 | 2);
    }
  };

  const handleUndo = async () => {
    if (!match || (match.undo_count ?? 0) >= MAX_UNDOS) return;
    const state = await undoLastPoint(match);
    if (!state) return;
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const updated = await getMatchById(matchId);
    setMatch(updated);
    setGameOver(false);
    setWinner(undefined);
  };

  const handleEnd = () => {
    navigation.navigate('Home');
  };

  if (!match) return null;

  const isTeam1Serving = (match.serving_team ?? 1) === 1;
  const undosLeft = MAX_UNDOS - (match.undo_count ?? 0);
  const serverLabel = match.current_server ?? match.player1_name;

  const team1Label = match.player1_name;
  const team2Label = match.player2_name;

  return (
    <View
      style={[
        styles.container,
        { paddingTop: insets.top, paddingBottom: insets.bottom + Spacing.sm },
      ]}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleEnd} activeOpacity={0.7} style={styles.headerBtn}>
          <Ionicons name="chevron-back" size={Metrics.scale(22)} color={Colors.primary} />
        </TouchableOpacity>
        <View style={styles.matchInfo}>
          <Text variant="labelLarge" color={Colors.onSurface} uppercase>
            Game 1 · To {match.game_length}
          </Text>
        </View>
        <TouchableOpacity style={styles.headerBtn} activeOpacity={0.7}>
          <Ionicons name="settings-outline" size={Metrics.scale(20)} color={Colors.primary} />
        </TouchableOpacity>
      </View>

      {/* Game Over Banner */}
      {gameOver && (
        <View style={styles.gameOverBanner}>
          <Text variant="headlineMedium" color={Colors.primary}>
            🏆 {winner} Wins!
          </Text>
          <TouchableOpacity onPress={handleEnd} activeOpacity={0.8} style={styles.endBtn}>
            <Text variant="labelLarge" color={Colors.onPrimary} uppercase>View Scorecard</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Serving Label */}
      <View style={styles.servingSection}>
        <Text variant="labelMedium" color={Colors.onSurfaceVariant} uppercase>
          Serving
        </Text>
        <Badge label={`${serverLabel} · SERVER`} variant="server" />
      </View>

      {/* Scoreboard — two tall panels */}
      <View style={styles.scoreboard}>
        {/* Team 1 Panel */}
        <TouchableOpacity
          style={[
            styles.teamPanel,
            isTeam1Serving && styles.teamPanelActive,
            selectedTeam === 1 && styles.teamPanelSelected,
          ]}
          onPress={() => setSelectedTeam(1)}
          activeOpacity={0.75}
          disabled={gameOver}
        >
          {isTeam1Serving && <View style={styles.activeTopBar} />}
          <Text
            variant="labelLarge"
            color={Colors.onSurfaceVariant}
            style={styles.playerName}
            numberOfLines={1}
            uppercase
          >
            {team1Label}
          </Text>
          <Animated.View style={{ transform: [{ scale: score1Anim }] }}>
            <Text variant="displayLarge" color={Colors.primary} style={styles.scoreNum}>
              {match.team1_score}
            </Text>
          </Animated.View>
        </TouchableOpacity>

        {/* Team 2 Panel */}
        <TouchableOpacity
          style={[
            styles.teamPanel,
            !isTeam1Serving && styles.teamPanelActive,
            selectedTeam === 2 && styles.teamPanelSelected,
          ]}
          onPress={() => setSelectedTeam(2)}
          activeOpacity={0.75}
          disabled={gameOver}
        >
          {!isTeam1Serving && <View style={styles.activeTopBar} />}
          <Text
            variant="labelLarge"
            color={Colors.onSurfaceVariant}
            style={styles.playerName}
            numberOfLines={1}
            uppercase
          >
            {team2Label}
          </Text>
          <Animated.View style={{ transform: [{ scale: score2Anim }] }}>
            <Text variant="displayLarge" color={Colors.onSurface} style={styles.scoreNum}>
              {match.team2_score}
            </Text>
          </Animated.View>
        </TouchableOpacity>
      </View>

      {/* Control Buttons Row: [ − ] [ + (large) ] [ ⇄ ] */}
      <View style={styles.controlRow}>
        <TouchableOpacity
          style={styles.controlBtn}
          onPress={handleSubtractPoint}
          disabled={gameOver || undosLeft === 0}
          activeOpacity={0.8}
        >
          <Ionicons name="remove" size={Metrics.scale(24)} color={Colors.onSurface} />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.addBtnWrap}
          onPress={handleAddPoint}
          disabled={gameOver}
          activeOpacity={0.85}
        >
          <LinearGradient
            colors={[Colors.primary, Colors.primaryContainer]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.addBtnGradient}
          >
            <Ionicons name="add" size={Metrics.scale(36)} color={Colors.onPrimary} />
          </LinearGradient>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.controlBtn}
          onPress={handleSideOut}
          disabled={gameOver}
          activeOpacity={0.8}
        >
          <Ionicons name="swap-horizontal" size={Metrics.scale(24)} color={Colors.onSurface} />
        </TouchableOpacity>
      </View>

      {/* Momentum Bar */}
      <View style={styles.momentumWrap}>
        <View style={styles.momentumLabels}>
          <Text variant="labelSmall" color={Colors.onSurfaceVariant} uppercase>Momentum</Text>
          <Text variant="labelSmall" color={Colors.onSurfaceVariant} uppercase>
            {Math.round(
              (match.team1_score + match.team2_score === 0
                ? 50
                : (Math.max(match.team1_score, match.team2_score) /
                    (match.team1_score + match.team2_score)) *
                  100)
            )}% Intensity
          </Text>
        </View>
        <View style={styles.momentumTrack}>
          <Animated.View
            style={[
              styles.momentumFill,
              {
                width: momentumAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['0%', '100%'],
                }),
              },
            ]}
          />
        </View>
      </View>

      {/* Undo Last Point */}
      <TouchableOpacity
        style={[styles.undoBtn, undosLeft === 0 && styles.undoBtnDisabled]}
        onPress={handleUndo}
        disabled={undosLeft === 0 || gameOver}
        activeOpacity={0.7}
      >
        <Ionicons
          name="arrow-undo"
          size={Metrics.scale(16)}
          color={undosLeft > 0 ? Colors.onSurfaceVariant : Colors.outlineVariant}
        />
        <Text
          variant="labelMedium"
          color={undosLeft > 0 ? Colors.onSurfaceVariant : Colors.outlineVariant}
          uppercase
        >
          Undo Last Point
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingHorizontal: Spacing.base,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.md,
  },
  headerBtn: {
    width: Metrics.scale(36),
    height: Metrics.scale(36),
    alignItems: 'center',
    justifyContent: 'center',
  },
  matchInfo: {
    alignItems: 'center',
  },
  gameOverBanner: {
    backgroundColor: Colors.surfaceContainer,
    borderRadius: Radius.xl,
    padding: Spacing.base,
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  endBtn: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.lg,
    paddingVertical: Metrics.verticalScale(10),
    paddingHorizontal: Spacing.xl,
  },
  servingSection: {
    alignItems: 'center',
    gap: Spacing.xs,
    marginBottom: Spacing.base,
  },
  scoreboard: {
    flexDirection: 'row',
    flex: 1,
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  teamPanel: {
    flex: 1,
    backgroundColor: Colors.surfaceContainer,
    borderRadius: Radius.xl,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.lg,
    paddingVertical: Spacing.xl,
    overflow: 'hidden',
    position: 'relative',
  },
  teamPanelActive: {
    borderWidth: Metrics.scale(2),
    borderColor: Colors.primaryBorder,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.2,
    shadowRadius: Metrics.scale(16),
    elevation: 6,
  },
  teamPanelSelected: {
    // Visual cue that this panel is the target for the + button
  },
  activeTopBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: Metrics.scale(4),
    backgroundColor: Colors.primary,
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
  },
  playerName: {
    textAlign: 'center',
    letterSpacing: 1,
  },
  scoreNum: {
    textAlign: 'center',
  },
  controlRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  controlBtn: {
    width: Metrics.scale(56),
    height: Metrics.scale(56),
    borderRadius: Radius.lg,
    backgroundColor: Colors.surfaceContainerHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtnWrap: {
    width: Metrics.scale(72),
    height: Metrics.scale(72),
    borderRadius: Radius.lg,
    overflow: 'hidden',
  },
  addBtnGradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.lg,
  },
  momentumWrap: {
    gap: Spacing.xs,
    marginBottom: Spacing.base,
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
    backgroundColor: Colors.primary,
  },
  undoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.surfaceContainer,
    borderRadius: Radius.lg,
    paddingVertical: Metrics.verticalScale(14),
  },
  undoBtnDisabled: {
    opacity: 0.4,
  },
});
