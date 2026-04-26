import React, { useCallback, useEffect, useState } from 'react';
import { Dimensions, StyleSheet } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { NAV_DURATION, RUBBER_LIMIT } from '../constants/tokens';
import { NavigatorContext } from './NavigatorContext';
import { NavigatorContextV2, Tab } from './NavigatorContextV2';

import HomeScreen from '../screens/HomeScreen';
import SessionsScreen from '../screens/SessionsScreen';
import PageScreen from '../screens/PageScreen';

const { width: SW, height: SH } = Dimensions.get('window');

const TIMING = {
  duration: NAV_DURATION,
  easing: Easing.bezier(0.2, 0.85, 0.25, 1),
};

// Sample tabs so horizontal swiping is immediately testable on launch
const SAMPLE_TABS: Tab[] = [
  { id: '1', query: 'nytimes.com', title: 'New York Times', bgColor: '#1a1a2e', loadState: 'content' },
  { id: '2', query: 'theverge.com', title: 'The Verge', bgColor: '#1a1f2e', loadState: 'content' },
  { id: '3', query: 'github.com', title: 'GitHub', bgColor: '#0d1f12', loadState: 'content' },
];

const TAB_COLORS = ['#2d1f3d', '#1a2b3c', '#1e2d1e', '#2d251a', '#1a1a2e', '#2d1a2a'];
let colorIdx = 0;
const nextColor = () => TAB_COLORS[colorIdx++ % TAB_COLORS.length];

// Exported so screens can use it without reimporting
export function rubber(v: number): number {
  'worklet';
  const sign = Math.sign(v);
  const a = Math.abs(v);
  return sign * (a < RUBBER_LIMIT ? a : RUBBER_LIMIT + Math.sqrt(a - RUBBER_LIMIT) * 8);
}

export default function GestureNavigatorV2() {
  const [layer, setLayer] = useState(0);         // 0 = intent, 1 = page
  const [showSessions, setShowSessions] = useState(false);
  const [query, setQuery] = useState('');
  const [tabs, setTabs] = useState<Tab[]>(SAMPLE_TABS);
  const [activeTabIndex, setActiveTabIndex] = useState(0);

  // ── Shared values ──────────────────────────────────────────
  const layerSV = useSharedValue(0);
  const sessionSV = useSharedValue(0);
  const dragX = useSharedValue(0);
  const dragY = useSharedValue(0);
  const tabDragX = useSharedValue(0);
  const tabIndexSV = useSharedValue(0);
  const axisLock = useSharedValue<'x' | 'y' | null>(null);

  // Keep sessions flag available in worklets for horizontal track guard
  const onIntentSV = useSharedValue(true);
  useEffect(() => { onIntentSV.value = layer === 0 || showSessions; }, [layer, showSessions]);

  // Sync tab index animation with React state
  useEffect(() => {
    tabIndexSV.value = withTiming(activeTabIndex, TIMING);
  }, [activeTabIndex]);

  // ── Navigation ────────────────────────────────────────────
  const navigateUp = useCallback(() => {
    if (showSessions) return;
    if (layer === 0) {
      if (tabs.length > 0) {
        // Tabs already open — go straight to the Page layer
        setLayer(1);
        layerSV.value = withTiming(1, TIMING);
      } else if (query.trim()) {
        handleSubmit();
      }
      // No tabs + no query: no-op (nothing to show)
    }
  }, [layer, showSessions, tabs.length, query]);

  const navigateDown = useCallback(() => {
    if (showSessions) return;
    if (layer === 1) {
      setLayer(0);
      layerSV.value = withTiming(0, TIMING);
    }
  }, [layer, showSessions]);

  const navigateLeft = useCallback(() => {
    if (showSessions) {
      setShowSessions(false);
      sessionSV.value = withTiming(0, TIMING);
      return;
    }
    if (layer === 1) {
      setActiveTabIndex(i => Math.min(tabs.length - 1, i + 1));
    }
  }, [showSessions, layer, tabs.length]);

  const navigateRight = useCallback(() => {
    if (showSessions) return;
    if (layer === 0) {
      setShowSessions(true);
      sessionSV.value = withTiming(1, TIMING);
    } else if (layer === 1) {
      setActiveTabIndex(i => Math.max(0, i - 1));
    }
  }, [showSessions, layer]);

  const handleSubmit = useCallback(() => {
    if (!query.trim()) return;
    const newTab: Tab = {
      id: Date.now().toString(),
      query,
      title: query,
      bgColor: nextColor(),
      loadState: 'loading',
    };
    const newIndex = tabs.length;
    setTabs(prev => [...prev, newTab]);
    setActiveTabIndex(newIndex);
    setLayer(1);
    layerSV.value = withTiming(1, TIMING);
    setQuery('');
    // Simulate page load resolving after 1.4s
    setTimeout(() => {
      setTabs(prev =>
        prev.map(t => t.id === newTab.id ? { ...t, loadState: 'content' } : t)
      );
    }, 1400);
  }, [query, tabs.length]);

  // ── Animated styles ───────────────────────────────────────
  // Horizontal track: Sessions (-SW) | Intent+Page (0)
  const horizontalTrackStyle = useAnimatedStyle(() => ({
    transform: [{
      translateX: sessionSV.value * SW + (onIntentSV.value ? dragX.value : 0),
    }],
  }));

  // Vertical stack: Intent (y=0) | Page (y=SH)
  const verticalStackStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: -layerSV.value * SH + dragY.value }],
  }));

  const v2Value = {
    layer, showSessions, query, setQuery,
    tabs, activeTabIndex,
    navigateUp, navigateDown, navigateLeft, navigateRight,
    handleSubmit,
    setActiveTabIndex,
    dragX, dragY, tabDragX, tabIndexSV, axisLock,
  };

  // Also provide the V1-compatible context so HomeScreen + SessionsScreen
  // (shared screens) can call useNavigator() without knowing which version they're in.
  const v1CompatValue = {
    layer, showSessions, query, setQuery,
    resultIndex: 0,
    progress: 0,
    steps: [],
    navigateUp, navigateDown, navigateLeft, navigateRight,
    handleSubmit,
    setResultIndex: () => {},
    dragX, dragY, axisLock,
  };

  return (
    <NavigatorContext.Provider value={v1CompatValue}>
    <NavigatorContextV2.Provider value={v2Value}>
      {/* Horizontal track: Sessions(-SW) | Vertical Stack(0) */}
      <Animated.View style={[styles.track, horizontalTrackStyle]}>
        {/* Sessions to the left */}
        <Animated.View style={[styles.layer, styles.sessionsCol]}>
          <SessionsScreen />
        </Animated.View>

        {/* Vertical stack: Intent + Page */}
        <Animated.View style={[styles.verticalStack, verticalStackStyle]}>
          {/* Intent layer */}
          <Animated.View style={[styles.layer, { top: 0 }]}>
            <HomeScreen />
          </Animated.View>

          {/* Page layer — contains horizontal tab track */}
          <Animated.View style={[styles.layer, { top: SH }]}>
            <PageScreen />
          </Animated.View>
        </Animated.View>
      </Animated.View>
    </NavigatorContextV2.Provider>
    </NavigatorContext.Provider>
  );
}

const styles = StyleSheet.create({
  track: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
  },
  verticalStack: {
    position: 'absolute',
    left: 0, top: 0,
    width: SW,
    height: SH * 2,
  },
  sessionsCol: {
    left: -SW,
  },
  layer: {
    position: 'absolute',
    width: SW,
    height: SH,
    overflow: 'hidden',
  },
});
