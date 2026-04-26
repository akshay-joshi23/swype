import React, { useEffect } from 'react';
import { Dimensions, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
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

import Icon from '../components/Icon';
import ProcessingStep from '../components/ProcessingStep';
import GestureHint from '../components/GestureHint';

const NAV_TIMING = { duration: NAV_DURATION, easing: Easing.bezier(0.2, 0.85, 0.25, 1) };

function ShimmerBar({ accent }: { accent: string }) {
  const pos = useSharedValue(-1);

  useEffect(() => {
    pos.value = withRepeat(withTiming(1, { duration: 1600, easing: Easing.linear }), -1, false);
  }, []);

  const shimStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: pos.value * 300 }],
  }));

  return (
    <View style={styles.shimmerTrack}>
      <Animated.View style={[styles.shimmerInner, shimStyle]}>
        <LinearGradient
          colors={['transparent', accent, 'transparent']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.shimmerGrad}
        />
      </Animated.View>
    </View>
  );
}

export default function ProcessingScreen() {
  const insets = useSafeAreaInsets();
  const { query, progress, steps, navigateDown, dragX, dragY, axisLock } = useNavigator();

  const pan = Gesture.Pan()
    .onBegin(() => {
      'worklet';
      axisLock.value = null;
      dragX.value = 0;
      dragY.value = 0;
    })
    .onUpdate((e) => {
      'worklet';
      if (!axisLock.value) {
        const ax = Math.abs(e.translationX);
        const ay = Math.abs(e.translationY);
        if (ax > AXIS_LOCK_PX || ay > AXIS_LOCK_PX) {
          axisLock.value = ay > ax ? 'y' : 'x';
        }
      }
      // Processing: swipe down only (cancel → home). No horizontal.
      if (axisLock.value === 'y' && e.translationY > 0) {
        dragY.value = rubber(e.translationY);
      }
    })
    .onEnd((e) => {
      'worklet';
      dragX.value = withTiming(0, NAV_TIMING);
      dragY.value = withTiming(0, NAV_TIMING);
      axisLock.value = null;
      const dy = e.translationY;
      const vy = e.velocityY;
      if (dy > SWIPE_THRESHOLD || (dy > 0 && vy > SWIPE_VELOCITY)) runOnJS(navigateDown)();
    });

  const sourcesRead = Math.floor(progress * 0.47);

  return (
    <GestureDetector gesture={pan}>
      <View style={[styles.screen, { backgroundColor: BG_STAGE }]}>
        {/* Query echo */}
        <View style={[styles.querySection, { paddingTop: insets.top + 12 }]}>
          <Text style={styles.youAsked}>YOU ASKED</Text>
          <Text style={styles.query}>{query || 'best ramen near me right now'}</Text>
        </View>

        {/* Processing card */}
        <View style={styles.cardSection}>
          <View style={styles.card}>
            {/* Shimmer accent line */}
            <ShimmerBar accent={ACCENT} />

            {/* Header */}
            <View style={styles.cardHeader}>
              <LinearGradient
                colors={[ACCENT, ACCENT + '88']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.sparkleCircle}
              >
                <Icon name="sparkle" size={14} color="#fff" />
              </LinearGradient>
              <View>
                <Text style={styles.thinking}>Thinking…</Text>
                <Text style={styles.sources}>reading {sourcesRead} sources</Text>
              </View>
            </View>

            {/* Steps */}
            <View style={styles.steps}>
              {steps.map((s, i) => (
                <ProcessingStep key={i} label={s.label} state={s.state} accent={ACCENT} />
              ))}
            </View>

            {/* Progress bar */}
            <View style={styles.progressTrack}>
              <Animated.View
                style={[
                  styles.progressFill,
                  { width: `${progress}%` as any, backgroundColor: ACCENT },
                ]}
              />
            </View>
          </View>

          <Text style={styles.subhint}>curating a shortlist…</Text>
        </View>

        {/* Bottom hint */}
        <View style={[styles.bottomHint, { bottom: insets.bottom + 4 }]}>
          <GestureHint direction="up" label="ready in a moment" accent={ACCENT} />
        </View>
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  querySection: {
    paddingHorizontal: 24,
    paddingBottom: 0,
  },
  youAsked: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.4)',
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    fontWeight: '600',
    marginBottom: 10,
  },
  query: {
    fontSize: 22,
    fontWeight: '500',
    letterSpacing: -0.22,
    color: '#fff',
    lineHeight: 30,
  },
  cardSection: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  card: {
    backgroundColor: 'rgba(255,255,255,0.025)',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    padding: 22,
    overflow: 'hidden',
  },
  shimmerTrack: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 2,
    overflow: 'hidden',
  },
  shimmerInner: {
    width: 300,
    height: 2,
  },
  shimmerGrad: {
    flex: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 18,
  },
  sparkleCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thinking: {
    fontSize: 14,
    fontWeight: '500',
    color: '#fff',
  },
  sources: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.45)',
    marginTop: 1,
  },
  steps: {
    gap: 12,
  },
  progressTrack: {
    marginTop: 22,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.05)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
    shadowColor: ACCENT,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 8,
  },
  subhint: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.35)',
    letterSpacing: 0.6,
    textAlign: 'center',
    marginTop: 16,
  },
  bottomHint: {
    position: 'absolute',
    alignSelf: 'center',
  },
});
