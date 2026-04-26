import React from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { ACCENT } from '../constants/tokens';
import Icon from './Icon';

interface ActionBtnProps {
  icon: string;
  label: string;
  primary?: boolean;
  accent?: string;
  onPress?: () => void;
}

export default function ActionBtn({ icon, label, primary, accent = ACCENT, onPress }: ActionBtnProps) {
  return (
    <TouchableOpacity
      style={[
        styles.btn,
        primary
          ? { backgroundColor: accent, shadowColor: accent, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.33, shadowRadius: 18 }
          : { backgroundColor: 'rgba(255,255,255,0.04)' },
      ]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <Icon name={icon} size={15} color={primary ? '#fff' : 'rgba(255,255,255,0.85)'} />
      <Text style={[styles.label, { color: primary ? '#fff' : 'rgba(255,255,255,0.85)' }]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: {
    flex: 1,
    height: 46,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  label: {
    fontSize: 13,
    fontWeight: '500',
    letterSpacing: -0.05,
  },
});
