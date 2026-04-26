import React from 'react';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { ACCENT } from '../constants/tokens';
import Icon from './Icon';

interface PillProps {
  icon: string;
  label: string;
  active?: boolean;
  accent?: string;
}

export default function Pill({ icon, label, active, accent = ACCENT }: PillProps) {
  return (
    <View
      style={[
        styles.pill,
        active
          ? { backgroundColor: accent + '22', borderColor: accent + '55' }
          : { backgroundColor: 'rgba(255,255,255,0.04)', borderColor: 'rgba(255,255,255,0.06)' },
      ]}
    >
      <Icon name={icon} size={11} color={active ? accent : 'rgba(255,255,255,0.6)'} />
      <Animated.Text style={[styles.label, { color: active ? accent : 'rgba(255,255,255,0.6)' }]}>
        {label}
      </Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  label: {
    fontSize: 11,
    fontWeight: '500',
    letterSpacing: 0.2,
  },
});
