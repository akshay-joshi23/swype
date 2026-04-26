import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  runOnJS,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useNavigator } from '../navigator/NavigatorContext';
import { rubber } from '../navigator/GestureNavigator';
import {
  ACCENT,
  AXIS_LOCK_PX,
  BG_STAGE,
  NAV_DURATION,
  SWIPE_THRESHOLD,
  SWIPE_VELOCITY,
} from '../constants/tokens';
import { SESSIONS } from '../data';
import type { SessionData } from '../types';

import SessionCard from '../components/SessionCard';
import GestureHint from '../components/GestureHint';

const NAV_TIMING = { duration: NAV_DURATION, easing: Easing.bezier(0.2, 0.85, 0.25, 1) };

const FILTERS = ['all', 'active', 'saved'] as const;
type Filter = typeof FILTERS[number];

function filterSessions(sessions: SessionData[], f: Filter): SessionData[] {
  if (f === 'active') return sessions.filter(s => s.progress < 100);
  if (f === 'saved') return sessions.filter(s => s.saved);
  return sessions;
}

export default function SessionsScreen() {
  const insets = useSafeAreaInsets();
  const [filter, setFilter] = useState<Filter>('all');
  const { navigateLeft, dragX, dragY, axisLock } = useNavigator();

  // Horizontal-only pan: swipe left = back to home
  const pan = Gesture.Pan()
    .activeOffsetX([-12, 12])
    .failOffsetY([-20, 20])
    .onBegin(() => {
      'worklet';
      axisLock.value = null;
      dragX.value = 0;
      dragY.value = 0;
    })
    .onUpdate((e) => {
      'worklet';
      // Only allow leftward drag (closing sessions)
      if (e.translationX < 0) {
        dragX.value = rubber(e.translationX);
      }
    })
    .onEnd((e) => {
      'worklet';
      dragX.value = withTiming(0, NAV_TIMING);
      axisLock.value = null;
      const dx = e.translationX;
      const vx = e.velocityX;
      if (dx < -SWIPE_THRESHOLD || (dx < 0 && vx < -SWIPE_VELOCITY)) runOnJS(navigateLeft)();
    });

  const filtered = filterSessions(SESSIONS, filter);

  return (
    <GestureDetector gesture={pan}>
      <View style={[styles.screen, { backgroundColor: BG_STAGE }]}>
        {/* Header */}
        <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
          <Text style={styles.eyebrow}>YOUR DESK</Text>
          <Text style={styles.title}>Things you're figuring out</Text>
        </View>

        {/* Filter tabs */}
        <View style={styles.tabs}>
          {FILTERS.map(f => (
            <TouchableOpacity
              key={f}
              onPress={() => setFilter(f)}
              style={[
                styles.tab,
                f === filter
                  ? { backgroundColor: ACCENT + '22', borderColor: ACCENT + '55' }
                  : { backgroundColor: 'rgba(255,255,255,0.04)', borderColor: 'rgba(255,255,255,0.06)' },
              ]}
            >
              <Text
                style={[
                  styles.tabText,
                  { color: f === filter ? ACCENT : 'rgba(255,255,255,0.6)' },
                ]}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Session list */}
        <ScrollView
          style={styles.list}
          contentContainerStyle={[styles.listContent, { paddingBottom: insets.bottom + 60 }]}
          showsVerticalScrollIndicator={false}
        >
          {filtered.map((s, i) => (
            <SessionCard key={i} {...s} />
          ))}
        </ScrollView>

        {/* Gesture hint */}
        <View style={[styles.gestureHint, { bottom: insets.bottom + 6 }]}>
          <GestureHint direction="left" label="back to home" accent={ACCENT} />
        </View>
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 24,
    paddingBottom: 16,
  },
  eyebrow: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.4)',
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    fontWeight: '600',
    marginBottom: 6,
  },
  title: {
    fontSize: 26,
    fontWeight: '600',
    letterSpacing: -0.52,
    color: '#fff',
  },
  tabs: {
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 24,
    paddingBottom: 14,
  },
  tab: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  tabText: {
    fontSize: 12,
    fontWeight: '500',
    letterSpacing: 0.2,
  },
  list: {
    flex: 1,
    paddingHorizontal: 16,
  },
  listContent: {
    rowGap: 8,
  },
  gestureHint: {
    position: 'absolute',
    left: 16,
  },
});
