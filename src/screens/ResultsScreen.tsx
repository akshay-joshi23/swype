import React from 'react';
import { Dimensions, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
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
import { RESULTS } from '../data';
import { CARD_GAP, CARD_STRIDE, CARD_W } from '../components/ResultCard';

import Icon from '../components/Icon';
import ResultCard from '../components/ResultCard';

const NAV_TIMING = { duration: NAV_DURATION, easing: Easing.bezier(0.2, 0.85, 0.25, 1) };
const CARD_TIMING = { duration: 320, easing: Easing.bezier(0.2, 0.85, 0.25, 1) };

export default function ResultsScreen() {
  const insets = useSafeAreaInsets();
  const {
    query, resultIndex, setResultIndex,
    navigateUp, navigateDown, navigateLeft, navigateRight,
    dragX, dragY, axisLock,
  } = useNavigator();

  // Separate shared value for live carousel drag preview
  const carouselDrag = useSharedValue(0);
  const resultIndexSV = useSharedValue(resultIndex);

  // Keep animation index in sync with React state
  React.useEffect(() => {
    resultIndexSV.value = withTiming(resultIndex, CARD_TIMING);
  }, [resultIndex]);

  const carouselStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: -resultIndexSV.value * CARD_STRIDE + carouselDrag.value }],
  }));

  const navigateLeftWrapped = () => {
    navigateLeft();
  };
  const navigateRightWrapped = () => {
    navigateRight();
  };

  const pan = Gesture.Pan()
    .onBegin(() => {
      'worklet';
      axisLock.value = null;
      dragX.value = 0;
      dragY.value = 0;
      carouselDrag.value = 0;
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
      if (axisLock.value === 'y') {
        dragY.value = rubber(e.translationY);
      } else if (axisLock.value === 'x') {
        // Carousel preview (don't move layer stack horizontally)
        carouselDrag.value = rubber(e.translationX);
      }
    })
    .onEnd((e) => {
      'worklet';
      const ax = axisLock.value;
      dragY.value = withTiming(0, NAV_TIMING);
      carouselDrag.value = withTiming(0, NAV_TIMING);
      axisLock.value = null;
      const dx = e.translationX;
      const dy = e.translationY;
      const vx = e.velocityX;
      const vy = e.velocityY;
      if (ax === 'y') {
        if (dy < -SWIPE_THRESHOLD || (dy < 0 && vy < -SWIPE_VELOCITY)) runOnJS(navigateUp)();
        else if (dy > SWIPE_THRESHOLD || (dy > 0 && vy > SWIPE_VELOCITY)) runOnJS(navigateDown)();
      } else if (ax === 'x') {
        if (dx < -SWIPE_THRESHOLD || (dx < 0 && vx < -SWIPE_VELOCITY)) runOnJS(navigateLeftWrapped)();
        else if (dx > SWIPE_THRESHOLD || (dx > 0 && vx > SWIPE_VELOCITY)) runOnJS(navigateRightWrapped)();
      }
    });

  return (
    <GestureDetector gesture={pan}>
      <View style={[styles.screen, { backgroundColor: BG_STAGE }]}>
        {/* Header */}
        <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
          <View style={styles.shortlistRow}>
            <Icon name="sparkle" size={11} color={ACCENT} />
            <Text style={[styles.shortlistLabel, { color: ACCENT }]}>SHORTLIST</Text>
          </View>
          <Text style={styles.queryText}>{query || 'best ramen near me right now'}</Text>
          <Text style={styles.caption}>3 picks from 47 sources · synthesized just now</Text>
        </View>

        {/* Card carousel */}
        <View style={styles.carousel}>
          <Animated.View style={[styles.cardStrip, carouselStyle]}>
            {RESULTS.map((r, i) => (
              <ResultCard
                key={i}
                data={r}
                active={i === resultIndex}
                accent={ACCENT}
              />
            ))}
          </Animated.View>
        </View>

        {/* Pagination dots */}
        <View style={styles.dots}>
          {RESULTS.map((_, i) => (
            <TouchableOpacity
              key={i}
              onPress={() => setResultIndex(() => i)}
              style={[
                styles.dot,
                i === resultIndex
                  ? { width: 18, backgroundColor: ACCENT }
                  : { width: 6, backgroundColor: 'rgba(255,255,255,0.18)' },
              ]}
            />
          ))}
        </View>

        {/* Footer hints */}
        <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>
          <View style={styles.footerHint}>
            <Icon name="arrow-left" size={11} color="rgba(255,255,255,0.4)" />
            <Icon name="arrow-right" size={11} color="rgba(255,255,255,0.4)" />
            <Text style={styles.footerText}>browse picks</Text>
          </View>
          <View style={styles.footerHint}>
            <Text style={styles.footerText}>open</Text>
            <Icon name="arrow-up" size={11} color="rgba(255,255,255,0.4)" />
          </View>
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
    paddingBottom: 14,
  },
  shortlistRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  shortlistLabel: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1.6,
  },
  queryText: {
    fontSize: 18,
    fontWeight: '500',
    letterSpacing: -0.05,
    color: '#fff',
    lineHeight: 24,
  },
  caption: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.45)',
    marginTop: 6,
  },
  carousel: {
    flex: 1,
    overflow: 'hidden',
    justifyContent: 'center',
  },
  cardStrip: {
    flexDirection: 'row',
    gap: CARD_GAP,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 14,
  },
  dot: {
    height: 6,
    borderRadius: 3,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 0,
  },
  footerHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  footerText: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.4)',
    letterSpacing: 0.4,
  },
});
