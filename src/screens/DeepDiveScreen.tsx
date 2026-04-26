import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import {
  Easing,
  runOnJS,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useNavigator } from '../navigator/NavigatorContext';
import {
  ACCENT,
  BG_STAGE,
  NAV_DURATION,
  POSITIVE,
  SURFACE_0,
  SWIPE_THRESHOLD,
  SWIPE_VELOCITY,
  WARM,
} from '../constants/tokens';
import { DEEP } from '../data';

import Icon from '../components/Icon';
import ActionBtn from '../components/ActionBtn';

const NAV_TIMING = { duration: NAV_DURATION, easing: Easing.bezier(0.2, 0.85, 0.25, 1) };

function Chip({ icon, label, tone }: { icon: string; label: string; tone?: string }) {
  return (
    <View
      style={[
        styles.chip,
        tone
          ? { backgroundColor: tone + '15', borderColor: tone + '40' }
          : { backgroundColor: SURFACE_0, borderColor: 'rgba(255,255,255,0.06)' },
      ]}
    >
      <Icon name={icon} size={11} color={tone ?? 'rgba(255,255,255,0.65)'} />
      <Text style={[styles.chipText, tone ? { color: tone } : {}]}>{label}</Text>
    </View>
  );
}

function ScoreRow({ label, score }: { label: string; score: number }) {
  return (
    <View style={styles.scoreRow}>
      <Text style={styles.scoreLabel}>{label}</Text>
      <View style={styles.scoreTrack}>
        <View style={[styles.scoreFill, { width: `${score}%` as any }]} />
      </View>
      <Text style={[styles.scoreNum, { color: ACCENT }]}>{score}</Text>
    </View>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return <Text style={styles.sectionLabel}>{children}</Text>;
}

export default function DeepDiveScreen() {
  const insets = useSafeAreaInsets();
  const { navigateDown, navigateRight, axisLock } = useNavigator();

  // Horizontal-only pan: swipe right = back to results.
  // We intentionally skip rubber-band feedback here to avoid the sessions
  // panel peeking in from the left (dragX feeds the horizontal track).
  const pan = Gesture.Pan()
    .activeOffsetX([-12, 12])
    .failOffsetY([-20, 20])
    .onEnd((e) => {
      'worklet';
      axisLock.value = null;
      const dx = e.translationX;
      const vx = e.velocityX;
      if (dx > SWIPE_THRESHOLD || (dx > 0 && vx > SWIPE_VELOCITY)) runOnJS(navigateRight)();
    });

  return (
    <GestureDetector gesture={pan}>
      <View style={[styles.screen, { backgroundColor: BG_STAGE }]}>
        {/* Hero */}
        <LinearGradient
          colors={['#3a2540', '#1a0f1f']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.hero, { marginTop: insets.top + 6 }]}
        >
          <View style={styles.stripes} pointerEvents="none" />
          <Text style={styles.heroLabel}>[hero photo]</Text>
          <View style={styles.heroPills}>
            <View style={styles.glassPill}>
              <Icon name="bookmark" size={15} color="rgba(255,255,255,0.85)" />
            </View>
            <View style={styles.glassPill}>
              <Icon name="share" size={15} color="rgba(255,255,255,0.85)" />
            </View>
          </View>
        </LinearGradient>

        {/* Scrollable body */}
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[styles.scrollContent, { paddingBottom: 100 }]}
          showsVerticalScrollIndicator={false}
          bounces
          onScrollEndDrag={(e) => {
            if (e.nativeEvent.contentOffset.y < -40) {
              navigateDown();
            }
          }}
        >
          {/* AI synthesis eyebrow */}
          <View style={styles.eyebrowRow}>
            <Icon name="sparkle" size={11} color={ACCENT} />
            <Text style={[styles.eyebrow, { color: ACCENT }]}>AI SYNTHESIS</Text>
          </View>

          <Text style={styles.title}>{DEEP.name}</Text>

          <View style={styles.statRow}>
            <View style={styles.ratingGroup}>
              <Icon name="star" size={12} color={ACCENT} />
              <Text style={[styles.rating, { color: ACCENT }]}>{DEEP.rating}</Text>
            </View>
            <Text style={styles.statText}>· {DEEP.reviewCount.toLocaleString()} reviews</Text>
            <Text style={styles.statText}>· {DEEP.price}</Text>
          </View>

          <View style={styles.chips}>
            <Chip icon="clock" label={`${DEEP.wait} wait now`} tone={POSITIVE} />
            <Chip icon="leaf" label={DEEP.hours} />
            <Chip icon="pin" label={DEEP.address} />
          </View>

          <SectionLabel>SUMMARY</SectionLabel>
          <Text style={styles.summary}>{DEEP.summary}</Text>

          <SectionLabel>WHAT PEOPLE PRAISE</SectionLabel>
          <View style={styles.scores}>
            {DEEP.pros.map((p, i) => (
              <ScoreRow key={i} label={p.label} score={p.score} />
            ))}
          </View>

          <SectionLabel>WORTH KNOWING</SectionLabel>
          <View style={styles.cons}>
            {DEEP.cons.map((c, i) => (
              <View key={i} style={styles.conRow}>
                <View style={styles.conDot} />
                <Text style={styles.conText}>{c}</Text>
              </View>
            ))}
          </View>

          <View style={styles.sourcesHeader}>
            <Text style={styles.sectionLabel}>SYNTHESIZED FROM</Text>
            <Text style={styles.viewRaw}>→ view raw</Text>
          </View>
          <View style={styles.sourcePills}>
            {DEEP.sources.map((s, i) => (
              <View key={i} style={styles.sourcePill}>
                <View style={[styles.sourceWeight, { backgroundColor: s.pos ? POSITIVE : WARM }]} />
                <Text style={styles.sourceName}>{s.name}</Text>
                <Text style={styles.sourceTag}>· {s.weight}</Text>
              </View>
            ))}
          </View>
        </ScrollView>

        {/* Glass action bar */}
        <BlurView
          intensity={80}
          tint="dark"
          style={[styles.actionBar, { bottom: insets.bottom + 8 }]}
        >
          <ActionBtn icon="directions" label="Directions" primary accent={ACCENT} />
          <ActionBtn icon="bookmark" label="Save" />
          <ActionBtn icon="phone" label="Call" />
        </BlurView>
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    overflow: 'hidden',
  },
  hero: {
    height: 168,
    marginHorizontal: 16,
    borderRadius: 22,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
    position: 'relative',
    justifyContent: 'flex-end',
    flexShrink: 0,
  },
  stripes: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'transparent',
  },
  heroLabel: {
    position: 'absolute',
    bottom: 14,
    left: 16,
    fontSize: 10,
    fontFamily: 'monospace',
    color: 'rgba(255,255,255,0.4)',
  },
  heroPills: {
    position: 'absolute',
    top: 14,
    right: 14,
    flexDirection: 'row',
    gap: 6,
  },
  glassPill: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 18,
  },
  eyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1.6,
    textTransform: 'uppercase',
  },
  title: {
    fontSize: 26,
    fontWeight: '600',
    letterSpacing: -0.52,
    color: '#fff',
    lineHeight: 30,
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 10,
  },
  ratingGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  rating: {
    fontSize: 12,
    fontWeight: '600',
  },
  statText: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 11,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.65)',
  },
  sectionLabel: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.4)',
    letterSpacing: 1.8,
    textTransform: 'uppercase',
    fontWeight: '600',
    marginTop: 24,
    marginBottom: 10,
  },
  summary: {
    fontSize: 14,
    lineHeight: 22,
    color: 'rgba(255,255,255,0.78)',
    letterSpacing: -0.05,
  },
  scores: {
    gap: 10,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  scoreLabel: {
    width: 110,
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
  },
  scoreTrack: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.05)',
    overflow: 'hidden',
  },
  scoreFill: {
    height: '100%',
    borderRadius: 2,
    backgroundColor: ACCENT,
    opacity: 0.85,
  },
  scoreNum: {
    width: 28,
    fontSize: 11,
    fontWeight: '600',
    fontFamily: 'monospace',
    textAlign: 'right',
  },
  cons: {
    gap: 8,
  },
  conRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  conDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.3)',
    marginTop: 8,
    flexShrink: 0,
  },
  conText: {
    flex: 1,
    fontSize: 13,
    color: 'rgba(255,255,255,0.65)',
    lineHeight: 20,
  },
  sourcesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 24,
    marginBottom: 10,
  },
  viewRaw: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.4)',
    letterSpacing: 0.6,
  },
  sourcePills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  sourcePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  sourceWeight: {
    width: 5,
    height: 5,
    borderRadius: 3,
  },
  sourceName: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.7)',
  },
  sourceTag: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.35)',
  },
  actionBar: {
    position: 'absolute',
    left: 16,
    right: 16,
    flexDirection: 'row',
    gap: 8,
    padding: 8,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    overflow: 'hidden',
  },
});
