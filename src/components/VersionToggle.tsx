import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ACCENT } from '../constants/tokens';

interface Props {
  version: 'v1' | 'v2';
  onSwitch: () => void;
}

export default function VersionToggle({ version, onSwitch }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { top: insets.top + 6 }]} pointerEvents="box-none">
      <TouchableOpacity onPress={onSwitch} style={styles.pill} activeOpacity={0.7}>
        <View style={[styles.option, version === 'v1' && styles.optionActive]}>
          <Text style={[styles.label, version === 'v1' && styles.labelActive]}>V1</Text>
        </View>
        <View style={[styles.option, version === 'v2' && styles.optionActive]}>
          <Text style={[styles.label, version === 'v2' && styles.labelActive]}>V2</Text>
        </View>
      </TouchableOpacity>
      <Text style={styles.hint}>
        {version === 'v1' ? '4 layers' : '2 layers + tabs'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    gap: 4,
    pointerEvents: 'box-none',
  } as any,
  pill: {
    flexDirection: 'row',
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    padding: 3,
    gap: 2,
  },
  option: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  optionActive: {
    backgroundColor: ACCENT,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.4)',
    letterSpacing: 0.5,
  },
  labelActive: {
    color: '#fff',
  },
  hint: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.25)',
    letterSpacing: 0.4,
  },
});
