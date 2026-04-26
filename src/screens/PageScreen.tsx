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

import { useNavigatorV2 } from '../navigator/NavigatorContextV2';
import { rubber } from '../navigator/GestureNavigatorV2';
import {
  ACCENT,
  AXIS_LOCK_PX,
  BG_STAGE,
  NAV_DURATION,
  SWIPE_THRESHOLD,
  SWIPE_VELOCITY,
} from '../constants/tokens';
import type { Tab } from '../navigator/NavigatorContextV2';

import Icon from '../components/Icon';
import GestureHint from '../components/GestureHint';

const { width: SW } = Dimensions.get('window');

const NAV_TIMING = { duration: NAV_DURATION, easing: Easing.bezier(0.2, 0.85, 0.25, 1) };

// ── Individual tab content ─────────────────────────────────
function LoadingTab({ tab }: { tab: Tab }) {
  const spin = useSharedValue(0);

  useEffect(() => {
    spin.value = withRepeat(withTiming(360, { duration: 900, easing: Easing.linear }), -1, false);
  }, []);

  const spinStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${spin.value}deg` }],
  }));

  return (
    <View style={[styles.tabContent, { backgroundColor: tab.bgColor }]}>
      <View style={styles.loadingCenter}>
        <Animated.View style={[styles.spinner, { borderColor: ACCENT }, spinStyle]} />
        <Text style={styles.loadingQuery}>{tab.query}</Text>
        <Text style={styles.loadingLabel}>Loading…</Text>
      </View>
    </View>
  );
}

function ContentTab({ tab, accent }: { tab: Tab; accent: string }) {
  return (
    <LinearGradient
      colors={[tab.bgColor, BG_STAGE]}
      start={{ x: 0.3, y: 0 }}
      end={{ x: 0.7, y: 1 }}
      style={styles.tabContent}
    >
      {/* Subtle stripe overlay */}
      <View style={styles.stripeOverlay} />

      <View style={styles.contentCenter}>
        <Text style={styles.contentTitle}>{tab.title}</Text>
        <Text style={styles.contentUrl}>{tab.query}</Text>

        {/* Simulated page body */}
        <View style={styles.bodyPlaceholder}>
          <View style={[styles.bodyLine, { width: '85%' }]} />
          <View style={[styles.bodyLine, { width: '70%' }]} />
          <View style={[styles.bodyLine, { width: '90%' }]} />
          <View style={[styles.bodyLine, { width: '60%', marginTop: 8 }]} />
          <View style={[styles.bodyLine, { width: '78%' }]} />
          <View style={[styles.bodyLine, { width: '55%' }]} />
        </View>

        <View style={styles.pageBadge}>
          <Icon name="globe" size={12} color="rgba(255,255,255,0.5)" />
          <Text style={styles.pageBadgeText}>Page loaded · WebView</Text>
        </View>
      </View>
    </LinearGradient>
  );
}

// ── Page Screen ────────────────────────────────────────────
export default function PageScreen() {
  const insets = useSafeAreaInsets();
  const {
    tabs, activeTabIndex,
    navigateDown, navigateLeft, navigateRight,
    dragY, tabDragX, tabIndexSV, axisLock,
  } = useNavigatorV2();

  const tabStripStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: -tabIndexSV.value * SW + tabDragX.value }],
  }));

  const pan = Gesture.Pan()
    .onBegin(() => {
      'worklet';
      axisLock.value = null;
      dragY.value = 0;
      tabDragX.value = 0;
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
        // Only allow swipe-down (back to intent)
        if (e.translationY > 0) dragY.value = rubber(e.translationY);
      } else if (axisLock.value === 'x') {
        tabDragX.value = rubber(e.translationX);
      }
    })
    .onEnd((e) => {
      'worklet';
      const ax = axisLock.value;
      dragY.value = withTiming(0, NAV_TIMING);
      tabDragX.value = withTiming(0, NAV_TIMING);
      axisLock.value = null;
      const dx = e.translationX;
      const dy = e.translationY;
      const vx = e.velocityX;
      const vy = e.velocityY;
      if (ax === 'y') {
        if (dy > SWIPE_THRESHOLD || (dy > 0 && vy > SWIPE_VELOCITY)) runOnJS(navigateDown)();
      } else if (ax === 'x') {
        if (dx < -SWIPE_THRESHOLD || (dx < 0 && vx < -SWIPE_VELOCITY)) runOnJS(navigateLeft)();
        else if (dx > SWIPE_THRESHOLD || (dx > 0 && vx > SWIPE_VELOCITY)) runOnJS(navigateRight)();
      }
    });

  if (tabs.length === 0) {
    return (
      <View style={[styles.empty, { backgroundColor: BG_STAGE }]}>
        <Text style={styles.emptyText}>No pages open</Text>
        <Text style={styles.emptyHint}>swipe down to search</Text>
      </View>
    );
  }

  const activeTab = tabs[activeTabIndex] ?? tabs[0];
  const hasNextTab = activeTabIndex < tabs.length - 1;
  const hasPrevTab = activeTabIndex > 0;

  return (
    <GestureDetector gesture={pan}>
      <View style={styles.screen}>
        {/* Tab dot indicator */}
        {tabs.length > 1 && (
          <View style={[styles.tabDots, { top: insets.top + 10 }]}>
            {tabs.map((_, i) => (
              <View
                key={i}
                style={[
                  styles.tabDot,
                  i === activeTabIndex
                    ? { width: 16, backgroundColor: ACCENT }
                    : { width: 5, backgroundColor: 'rgba(255,255,255,0.2)' },
                ]}
              />
            ))}
          </View>
        )}

        {/* Horizontal tab strip */}
        <Animated.View style={[styles.tabStrip, tabStripStyle]}>
          {tabs.map((tab, i) => (
            <View key={tab.id} style={styles.tabSlot}>
              {tab.loadState === 'loading' ? (
                <LoadingTab tab={tab} />
              ) : (
                <ContentTab tab={tab} accent={ACCENT} />
              )}
            </View>
          ))}
        </Animated.View>

        {/* Navigation hints */}
        <View style={[styles.downHint, { bottom: insets.bottom + 10 }]}>
          <GestureHint direction="down" label="new search" accent={ACCENT} />
        </View>

        {hasNextTab && (
          <View style={[styles.rightEdgeHint, { top: '50%' as any }]}>
            <GestureHint direction="left" accent={ACCENT} />
          </View>
        )}
        {hasPrevTab && (
          <View style={[styles.leftEdgeHint, { top: '50%' as any }]}>
            <GestureHint direction="right" accent={ACCENT} />
          </View>
        )}

        {/* Tab counter */}
        <View style={[styles.tabCounter, { top: insets.top + 6 }]}>
          <Text style={styles.tabCounterText}>{activeTabIndex + 1} / {tabs.length}</Text>
        </View>
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: BG_STAGE,
    overflow: 'hidden',
  },
  tabStrip: {
    position: 'absolute',
    top: 0,
    left: 0,
    height: '100%',
    flexDirection: 'row',
    width: SW * 20, // enough for many tabs
  },
  tabSlot: {
    width: SW,
    height: '100%',
  },
  tabContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stripeOverlay: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    opacity: 0.03,
    backgroundColor: '#fff',
  },

  // Loading state
  loadingCenter: {
    alignItems: 'center',
    gap: 16,
  },
  spinner: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderTopColor: 'transparent',
  },
  loadingQuery: {
    fontSize: 18,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.7)',
    letterSpacing: -0.2,
  },
  loadingLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.35)',
    letterSpacing: 0.5,
  },

  // Content state
  contentCenter: {
    alignItems: 'center',
    paddingHorizontal: 32,
    gap: 8,
  },
  contentTitle: {
    fontSize: 26,
    fontWeight: '600',
    color: '#fff',
    letterSpacing: -0.5,
    textAlign: 'center',
  },
  contentUrl: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.35)',
    letterSpacing: 0.3,
    marginBottom: 24,
  },
  bodyPlaceholder: {
    width: '100%',
    gap: 8,
    alignItems: 'flex-start',
    marginBottom: 24,
  },
  bodyLine: {
    height: 10,
    borderRadius: 5,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignSelf: 'flex-start',
  },
  pageBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  pageBadgeText: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.5)',
    letterSpacing: 0.3,
  },

  // Hints
  tabDots: {
    position: 'absolute',
    alignSelf: 'center',
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 5,
    zIndex: 10,
  },
  tabDot: {
    height: 5,
    borderRadius: 3,
  },
  tabCounter: {
    position: 'absolute',
    right: 20,
    zIndex: 10,
  },
  tabCounterText: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.3)',
    fontFamily: 'monospace',
    letterSpacing: 0.5,
  },
  downHint: {
    position: 'absolute',
    alignSelf: 'center',
    zIndex: 10,
  },
  rightEdgeHint: {
    position: 'absolute',
    right: 10,
    zIndex: 10,
    transform: [{ translateY: -13 }],
  },
  leftEdgeHint: {
    position: 'absolute',
    left: 10,
    zIndex: 10,
    transform: [{ translateY: -13 }],
  },

  // Empty state
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  emptyText: {
    fontSize: 18,
    color: 'rgba(255,255,255,0.3)',
    fontWeight: '500',
  },
  emptyHint: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.2)',
  },
});
