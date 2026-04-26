import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Dimensions, StyleSheet } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { STEPS_INITIAL } from '../data';
import { LAYER, Step } from '../types';
import { NAV_DURATION, RUBBER_LIMIT } from '../constants/tokens';
import { NavigatorContext } from './NavigatorContext';

import HomeScreen from '../screens/HomeScreen';
import ProcessingScreen from '../screens/ProcessingScreen';
import ResultsScreen from '../screens/ResultsScreen';
import DeepDiveScreen from '../screens/DeepDiveScreen';
import SessionsScreen from '../screens/SessionsScreen';

const { width: SW, height: SH } = Dimensions.get('window');

const TIMING = {
  duration: NAV_DURATION,
  easing: Easing.bezier(0.2, 0.85, 0.25, 1),
};

export function rubber(v: number): number {
  'worklet';
  const sign = Math.sign(v);
  const a = Math.abs(v);
  return sign * (a < RUBBER_LIMIT ? a : RUBBER_LIMIT + Math.sqrt(a - RUBBER_LIMIT) * 8);
}

export default function GestureNavigator() {
  // ── React state ──────────────────────────────────────────
  const [layer, setLayer] = useState(LAYER.home);
  const [showSessions, setShowSessions] = useState(false);
  const [query, setQuery] = useState('');
  const [resultIndex, setResultIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [steps, setSteps] = useState<Step[]>(STEPS_INITIAL);

  // ── Animation shared values ───────────────────────────────
  const layerSV = useSharedValue(LAYER.home);
  const sessionSV = useSharedValue(0); // 0=home, 1=sessions visible

  // Written by screen gestures, read here for live drag feedback
  const dragX = useSharedValue(0);
  const dragY = useSharedValue(0);
  const axisLock = useSharedValue<'x' | 'y' | null>(null);

  // Shared values mirroring React state for worklet-only reads
  const onHomeOrSessionsSV = useSharedValue(true); // true when dragX should affect horizontal track

  useEffect(() => {
    onHomeOrSessionsSV.value = layer === LAYER.home || showSessions;
  }, [layer, showSessions]);

  // ── Processing auto-advance ───────────────────────────────
  const proceedRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (layer !== LAYER.processing) return;
    setProgress(0);
    setSteps(s => s.map((x, i) => ({ ...x, state: i === 0 ? 'active' : 'pending' })));

    const stepDur = 700;
    const total = stepDur * 4;
    const tick = 30;
    let elapsed = 0;

    const id = setInterval(() => {
      elapsed += tick;
      const pct = Math.min(100, (elapsed / total) * 100);
      setProgress(pct);
      const stepIdx = Math.min(3, Math.floor(elapsed / stepDur));
      setSteps(prev =>
        prev.map((x, i) => ({
          ...x,
          state: i < stepIdx ? 'done' : i === stepIdx ? 'active' : 'pending',
        }))
      );
      if (elapsed >= total) {
        clearInterval(id);
        setSteps(prev => prev.map(x => ({ ...x, state: 'done' })));
        setProgress(100);
        setTimeout(() => {
          setLayer(LAYER.results);
          layerSV.value = withTiming(LAYER.results, TIMING);
        }, 350);
      }
    }, tick);

    proceedRef.current = id;
    return () => clearInterval(id);
  }, [layer]);

  // ── Navigation ────────────────────────────────────────────
  const navigateUp = useCallback(() => {
    if (showSessions) return;
    if (layer === LAYER.home && query.trim()) {
      setLayer(LAYER.processing);
      layerSV.value = withTiming(LAYER.processing, TIMING);
    } else if (layer === LAYER.results) {
      setLayer(LAYER.deep);
      layerSV.value = withTiming(LAYER.deep, TIMING);
    }
    // processing: no-op (auto-advance)
    // deep: no-op
  }, [layer, showSessions, query]);

  const navigateDown = useCallback(() => {
    if (showSessions) return;
    if (layer === LAYER.processing) {
      if (proceedRef.current) clearInterval(proceedRef.current);
      setSteps(STEPS_INITIAL);
      setProgress(0);
      setLayer(LAYER.home);
      layerSV.value = withTiming(LAYER.home, TIMING);
    } else if (layer === LAYER.results) {
      setLayer(LAYER.home);
      layerSV.value = withTiming(LAYER.home, TIMING);
    } else if (layer === LAYER.deep) {
      setLayer(LAYER.results);
      layerSV.value = withTiming(LAYER.results, TIMING);
    }
  }, [layer, showSessions]);

  const navigateLeft = useCallback(() => {
    if (showSessions) {
      setShowSessions(false);
      sessionSV.value = withTiming(0, TIMING);
    } else if (layer === LAYER.results) {
      setResultIndex(i => Math.min(2, i + 1));
    }
  }, [showSessions, layer]);

  const navigateRight = useCallback(() => {
    if (showSessions) return;
    if (layer === LAYER.home) {
      setShowSessions(true);
      sessionSV.value = withTiming(1, TIMING);
    } else if (layer === LAYER.results) {
      setResultIndex(i => Math.max(0, i - 1));
    } else if (layer === LAYER.deep) {
      setLayer(LAYER.results);
      layerSV.value = withTiming(LAYER.results, TIMING);
    }
  }, [showSessions, layer]);

  const handleSubmit = useCallback(() => {
    if (!query.trim()) return;
    setLayer(LAYER.processing);
    layerSV.value = withTiming(LAYER.processing, TIMING);
  }, [query]);

  // ── Animated transforms ───────────────────────────────────
  // Sessions sits LEFT of the vertical stack at x = -SW.
  // Track translateX = sessionSV*SW brings sessions to x=0.
  // dragX only applied when on Home or Sessions (not Deep Dive / Processing / Results).
  const horizontalTrackStyle = useAnimatedStyle(() => ({
    transform: [{
      translateX: sessionSV.value * SW + (onHomeOrSessionsSV.value ? dragX.value : 0)
    }],
  }));

  const verticalStackStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: -layerSV.value * SH + dragY.value }],
  }));

  // ── Render ────────────────────────────────────────────────
  const ctxValue = {
    layer, showSessions, query, setQuery,
    resultIndex, progress, steps,
    navigateUp, navigateDown, navigateLeft, navigateRight,
    handleSubmit, setResultIndex,
    dragX, dragY, axisLock,
  };

  return (
    <NavigatorContext.Provider value={ctxValue}>
      {/* Horizontal track: Sessions(-SW) | VerticalStack(0) */}
      <Animated.View style={[styles.track, horizontalTrackStyle]}>
        {/* Sessions panel to the LEFT */}
        <Animated.View style={[styles.layer, styles.sessionsCol]}>
          <SessionsScreen />
        </Animated.View>

        {/* Vertical stack */}
        <Animated.View style={[styles.verticalStack, verticalStackStyle]}>
          <Animated.View style={[styles.layer, { top: 0 }]}>
            <HomeScreen />
          </Animated.View>
          <Animated.View style={[styles.layer, { top: SH }]}>
            <ProcessingScreen />
          </Animated.View>
          <Animated.View style={[styles.layer, { top: SH * 2 }]}>
            <ResultsScreen />
          </Animated.View>
          <Animated.View style={[styles.layer, { top: SH * 3 }]}>
            <DeepDiveScreen />
          </Animated.View>
        </Animated.View>
      </Animated.View>
    </NavigatorContext.Provider>
  );
}

const styles = StyleSheet.create({
  track: {
    position: 'absolute',
    // Wide enough for sessions column + vertical stack
    left: 0,
    top: 0,
    right: 0,
    bottom: 0,
  },
  verticalStack: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: SW,
    height: SH * 4,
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
