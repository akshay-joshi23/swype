import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { POSITIVE } from '../constants/tokens';
import Icon from './Icon';
import type { StepState } from '../types';

interface ProcessingStepProps {
  label: string;
  state: StepState;
  accent: string;
}

export default function ProcessingStep({ label, state, accent }: ProcessingStepProps) {
  const rotate = useSharedValue(0);

  useEffect(() => {
    if (state === 'active') {
      rotate.value = withRepeat(withTiming(360, { duration: 900 }), -1, false);
    } else {
      rotate.value = 0;
    }
  }, [state]);

  const spinStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotate.value}deg` }],
  }));

  const dotColor =
    state === 'done' ? POSITIVE : state === 'active' ? accent : 'rgba(255,255,255,0.3)';
  const textColor =
    state === 'pending' ? 'rgba(255,255,255,0.35)' : 'rgba(255,255,255,0.85)';

  return (
    <View style={styles.row}>
      <View style={[styles.dot, { borderColor: dotColor, backgroundColor: state === 'done' ? POSITIVE : 'transparent' }]}>
        {state === 'done' && <Icon name="check" size={10} color="#0a0a0d" strokeWidth={2.4} />}
        {state === 'active' && (
          <Animated.View style={[styles.orbit, { borderColor: accent }, spinStyle]} />
        )}
      </View>
      <Text style={[styles.label, { color: textColor, fontWeight: state === 'active' ? '500' : '400' }]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  dot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  orbit: {
    position: 'absolute',
    top: -2,
    left: -2,
    right: -2,
    bottom: -2,
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderTopColor: 'transparent',
  },
  label: {
    fontSize: 13,
    lineHeight: 20,
  },
});
