import React, { useRef, useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { Easing, runOnJS, withTiming } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useNavigator } from '../navigator/NavigatorContext';
import { rubber } from '../navigator/GestureNavigator';
import {
  ACCENT,
  AXIS_LOCK_PX,
  BG_STAGE,
  SWIPE_THRESHOLD,
  SWIPE_VELOCITY,
  NAV_DURATION,
} from '../constants/tokens';
import { CONTEXTS } from '../data';

import Icon from '../components/Icon';
import Pill from '../components/Pill';
import ContextRow from '../components/ContextRow';
import GestureHint from '../components/GestureHint';

const NAV_TIMING = { duration: NAV_DURATION, easing: Easing.bezier(0.2, 0.85, 0.25, 1) };

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const inputRef = useRef<TextInput>(null);
  const [focused, setFocused] = useState(false);

  const {
    query, setQuery, handleSubmit,
    navigateUp, navigateDown, navigateLeft, navigateRight,
    dragX, dragY, axisLock,
  } = useNavigator();

  const hasText = query.trim().length > 0;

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
      if (axisLock.value === 'x') dragX.value = rubber(e.translationX);
      else if (axisLock.value === 'y') dragY.value = rubber(e.translationY);
    })
    .onEnd((e) => {
      'worklet';
      const ax = axisLock.value;
      dragX.value = withTiming(0, NAV_TIMING);
      dragY.value = withTiming(0, NAV_TIMING);
      axisLock.value = null;
      const dx = e.translationX;
      const dy = e.translationY;
      const vx = e.velocityX;
      const vy = e.velocityY;
      if (ax === 'y') {
        if (dy < -SWIPE_THRESHOLD || (dy < 0 && vy < -SWIPE_VELOCITY)) runOnJS(navigateUp)();
        else if (dy > SWIPE_THRESHOLD || (dy > 0 && vy > SWIPE_VELOCITY)) runOnJS(navigateDown)();
      } else if (ax === 'x') {
        if (dx > SWIPE_THRESHOLD || (dx > 0 && vx > SWIPE_VELOCITY)) runOnJS(navigateRight)();
        else if (dx < -SWIPE_THRESHOLD || (dx < 0 && vx < -SWIPE_VELOCITY)) runOnJS(navigateLeft)();
      }
    });

  return (
    <GestureDetector gesture={pan}>
      <View style={[styles.screen, { backgroundColor: BG_STAGE }]}>
        {/* Ambient background radials */}
        <View style={styles.radial1} pointerEvents="none" />
        <View style={styles.radial2} pointerEvents="none" />

        {/* Brand row */}
        <View style={[styles.brandRow, { paddingTop: insets.top + 30 }]}>
          <View style={styles.logoGroup}>
            <LinearGradient
              colors={[ACCENT, ACCENT + '99']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.logoMark}
            >
              <Icon name="layers" size={12} color="#fff" />
            </LinearGradient>
            <Text style={styles.wordmark}>Swype</Text>
          </View>
          <Text style={styles.eyebrow}>INTENT LAYER</Text>
        </View>

        {/* Intent input — vertically centered in remaining space */}
        <View style={styles.inputSection}>
          <Text style={styles.greeting}>Good evening, Sam.</Text>

          <TouchableOpacity
            activeOpacity={1}
            onPress={() => inputRef.current?.focus()}
            style={[
              styles.inputCard,
              focused && {
                borderColor: ACCENT + '55',
                backgroundColor: ACCENT + '0f',
                shadowColor: ACCENT,
                shadowOffset: { width: 0, height: 0 },
                shadowOpacity: 0.07,
                shadowRadius: 12,
              },
            ]}
          >
            <TextInput
              ref={inputRef}
              value={query}
              onChangeText={setQuery}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              onSubmitEditing={handleSubmit}
              returnKeyType="send"
              blurOnSubmit={false}
              placeholder="what do you want to find?"
              placeholderTextColor="rgba(255,255,255,0.4)"
              multiline
              style={styles.textInput}
            />

            {/* Filter pills + submit */}
            <View style={styles.inputFooter}>
              <View style={styles.pills}>
                <Pill icon="sparkle" label="AI" active accent={ACCENT} />
                <Pill icon="globe" label="Web" />
                <Pill icon="pin" label="Near me" />
              </View>
              <TouchableOpacity
                onPress={handleSubmit}
                disabled={!hasText}
                style={[
                  styles.submitBtn,
                  hasText
                    ? { backgroundColor: ACCENT, shadowColor: ACCENT, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.33, shadowRadius: 24 }
                    : { backgroundColor: 'rgba(255,255,255,0.06)' },
                ]}
                activeOpacity={0.8}
              >
                <Icon
                  name="arrow-up"
                  size={16}
                  color={hasText ? '#fff' : 'rgba(255,255,255,0.3)'}
                  strokeWidth={2}
                />
              </TouchableOpacity>
            </View>
          </TouchableOpacity>

          <Text style={styles.hint}>
            press ↵ or swipe up to send
          </Text>
        </View>

        {/* Active contexts */}
        <View style={[styles.contexts, { paddingBottom: insets.bottom + 16 }]}>
          <View style={styles.contextsHeader}>
            <Text style={styles.activeLabel}>ACTIVE</Text>
            <Text style={styles.swipeHint}>→ swipe right for all</Text>
          </View>
          <View style={styles.contextList}>
            {CONTEXTS.map((c, i) => (
              <ContextRow key={i} {...c} />
            ))}
          </View>
        </View>

        {/* Gesture hint */}
        {hasText && (
          <View style={[styles.gestureHint, { bottom: insets.bottom + 6 }]}>
            <GestureHint direction="up" label="send" accent={ACCENT} />
          </View>
        )}
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    position: 'relative',
  },
  radial1: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: '#1a1730',
    top: -40,
    left: 40,
    opacity: 0.8,
  },
  radial2: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: '#18222b',
    bottom: 40,
    right: -20,
    opacity: 0.7,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingBottom: 0,
  },
  logoGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logoMark: {
    width: 22,
    height: 22,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wordmark: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
    letterSpacing: 0.2,
  },
  eyebrow: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.4)',
    letterSpacing: 1.4,
    textTransform: 'uppercase',
  },
  inputSection: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  greeting: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.4)',
    letterSpacing: 0.4,
    marginBottom: 14,
  },
  inputCard: {
    backgroundColor: 'rgba(255,255,255,0.025)',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 14,
    minHeight: 140,
  },
  textInput: {
    minHeight: 72,
    color: '#fff',
    fontSize: 24,
    lineHeight: 32,
    fontWeight: '400',
    letterSpacing: -0.24,
    textAlignVertical: 'top',
  },
  inputFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  pills: {
    flexDirection: 'row',
    gap: 8,
  },
  submitBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hint: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.35)',
    letterSpacing: 0.6,
    textAlign: 'center',
    marginTop: 14,
  },
  contexts: {
    paddingHorizontal: 24,
  },
  contextsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  activeLabel: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.45)',
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    fontWeight: '600',
  },
  swipeHint: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.3)',
    letterSpacing: 0.4,
  },
  contextList: {
    gap: 8,
  },
  gestureHint: {
    position: 'absolute',
    alignSelf: 'center',
  },
});
