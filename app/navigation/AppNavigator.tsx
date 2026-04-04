import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { NavigationContainer } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../theme/colors';
import { Metrics } from '../theme/index';
import { Spacing } from '../theme/spacing';
import { Typography } from '../theme/typography';
import { Text } from '../components/atoms/Text';

import { HomeScreen } from '../screens/HomeScreen';
import { CreateMatchScreen } from '../screens/CreateMatchScreen';
import { ScoringScreen } from '../screens/ScoringScreen';
import { HistoryScreen } from '../screens/HistoryScreen';
import { ScorecardScreen } from '../screens/ScorecardScreen';

import type {
  MatchStackParamList,
  HistoryStackParamList,
  RootTabParamList,
} from './types';

const MatchStack = createNativeStackNavigator<MatchStackParamList>();
const HistoryStack = createNativeStackNavigator<HistoryStackParamList>();
const Tab = createBottomTabNavigator<RootTabParamList>();

function MatchNavigator() {
  return (
    <MatchStack.Navigator screenOptions={{ headerShown: false }}>
      <MatchStack.Screen name="Home" component={HomeScreen} />
      <MatchStack.Screen name="CreateMatch" component={CreateMatchScreen} />
      <MatchStack.Screen name="Scoring" component={ScoringScreen} />
    </MatchStack.Navigator>
  );
}

function HistoryNavigator() {
  return (
    <HistoryStack.Navigator screenOptions={{ headerShown: false }}>
      <HistoryStack.Screen name="HistoryList" component={HistoryScreen} />
      <HistoryStack.Screen name="Scorecard" component={ScorecardScreen} />
    </HistoryStack.Navigator>
  );
}

function CustomTabBar({ state, descriptors, navigation }: any) {
  const insets = useSafeAreaInsets();
  const tabs = [
    { key: 'MatchTab', icon: 'tennisball', label: 'MATCH' },
    { key: 'HistoryTab', icon: 'time', label: 'HISTORY' },
  ];

  return (
    <View
      style={[
        styles.tabBar,
        { paddingBottom: Math.max(insets.bottom, Spacing.sm) },
      ]}
    >
      {state.routes.map((route: any, index: number) => {
        const isFocused = state.index === index;
        const tab = tabs[index];

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        return (
          <TouchableOpacity
            key={route.key}
            style={styles.tabItem}
            onPress={onPress}
            activeOpacity={0.7}
          >
            <Ionicons
              name={tab.icon as any}
              size={Metrics.scale(22)}
              color={isFocused ? Colors.primary : Colors.onSurfaceVariant}
            />
            <Text
              variant="labelSmall"
              style={[
                styles.tabLabel,
                { color: isFocused ? Colors.primary : Colors.onSurfaceVariant },
              ]}
            >
              {tab.label}
            </Text>
            {isFocused && <View style={styles.activeDot} />}
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

export function AppNavigator() {
  return (
    <NavigationContainer>
      <Tab.Navigator
        tabBar={(props) => <CustomTabBar {...props} />}
        screenOptions={{ headerShown: false }}
      >
        <Tab.Screen name="MatchTab" component={MatchNavigator} />
        <Tab.Screen name="HistoryTab" component={HistoryNavigator} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: 'row',
    backgroundColor: Colors.surfaceContainer,
    paddingTop: Spacing.sm,
    paddingHorizontal: Spacing.xl2,
    borderTopWidth: 0,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xs,
    gap: Metrics.scale(3),
  },
  tabLabel: {
    textTransform: 'uppercase',
  },
  activeDot: {
    width: Metrics.scale(4),
    height: Metrics.scale(4),
    borderRadius: Metrics.scale(2),
    backgroundColor: Colors.primary,
    marginTop: Metrics.scale(2),
  },
});
