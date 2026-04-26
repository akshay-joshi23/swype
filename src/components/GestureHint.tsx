import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { ACCENT } from '../constants/tokens';
import Icon from './Icon';

interface GestureHintProps {
  direction: 'up' | 'down' | 'left' | 'right';
  label?: string;
  accent?: string;
  visible?: boolean;
}

export default function GestureHint({
  direction,
  label,
  accent = ACCENT,
  visible = true,
}: GestureHintProps) {
  const pulse = useSharedValue(0);

  useEffect(() => {
    const dist = 4;
    pulse.value = withRepeat(
      withSequence(
        withTiming(-dist, { duration: 900 }),
        withTiming(0, { duration: 900 })
      ),
      -1,
      false
    );
  }, []);

  const arrowStyle = useAnimatedStyle(() => {
    const isVert = direction === 'up' || direction === 'down';
    return {
      transform: isVert
        ? [{ translateY: pulse.value }]
        : [{ translateX: pulse.value }],
    };
  });

  if (!visible) return null;

  const isRow = direction === 'left' || direction === 'right';

  return (
    <View pointerEvents="none" style={[styles.container, isRow ? styles.row : styles.col]}>
      <Animated.View style={[styles.circle, { borderColor: accent + '55', backgroundColor: accent + '12' }, arrowStyle]}>
        <Icon name={`arrow-${direction}`} size={14} color={accent} />
      </Animated.View>
      {label && (
        <Animated.Text style={styles.label}>{label}</Animated.Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 8,
  },
  row: { flexDirection: 'row' },
  col: { flexDirection: 'column' },
  circle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  label: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.55)',
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    fontWeight: '500',
  },
});
