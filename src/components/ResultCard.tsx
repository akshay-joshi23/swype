import React from 'react';
import { Dimensions, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated from 'react-native-reanimated';
import { ACCENT } from '../constants/tokens';
import Icon from './Icon';
import type { ResultData } from '../types';

const { width: SW } = Dimensions.get('window');
export const CARD_W = SW - 48;
export const CARD_GAP = 14;
export const CARD_STRIDE = CARD_W + CARD_GAP;

interface ResultCardProps {
  data: ResultData;
  active: boolean;
  accent?: string;
}

function Stat({ icon, value, accent }: { icon: string; value: string; accent?: string }) {
  return (
    <View style={styles.stat}>
      <Icon name={icon} size={12} color={accent ?? 'rgba(255,255,255,0.6)'} />
      <Text style={[styles.statText, accent ? { color: accent } : {}]}>{value}</Text>
    </View>
  );
}

export default function ResultCard({ data, active, accent = ACCENT }: ResultCardProps) {
  return (
    <Animated.View
      style={[
        styles.card,
        {
          borderColor: active ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.05)',
          opacity: active ? 1 : 0.55,
          transform: [{ scale: active ? 1 : 0.94 }],
        },
      ]}
    >
      {/* Photo placeholder */}
      <LinearGradient
        colors={[data.photoTone, data.photoTone + '66']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.photo}
      >
        {/* Stripe overlay */}
        <View style={styles.stripes} />

        {/* Tag pill */}
        <View style={[styles.tag, { backgroundColor: data.accentTag + '22', borderColor: data.accentTag + '55' }]}>
          <Text style={[styles.tagText, { color: data.accentTag }]}>{data.tag.toUpperCase()}</Text>
        </View>

        {/* [photo] label */}
        <Text style={styles.photoLabel}>[photo]</Text>
      </LinearGradient>

      {/* Body */}
      <View style={styles.body}>
        <Text style={styles.name}>{data.name}</Text>
        <View style={styles.stats}>
          <Stat icon="star" value={data.signal} accent={accent} />
          <Stat icon="pin" value={data.distance} />
          <Stat icon="dollar" value={data.price} />
          <Stat icon="clock" value={data.wait} />
        </View>
        <Text style={styles.line}>{data.line}</Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: CARD_W,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.025)',
    borderWidth: 1,
    flexShrink: 0,
  },
  photo: {
    height: 180,
    position: 'relative',
  },
  stripes: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'transparent',
    opacity: 0.5,
  },
  tag: {
    position: 'absolute',
    top: 14,
    left: 14,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  tagText: {
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 1,
  },
  photoLabel: {
    position: 'absolute',
    bottom: 14,
    left: 14,
    fontSize: 10,
    fontFamily: 'monospace',
    color: 'rgba(255,255,255,0.45)',
    letterSpacing: 0.4,
  },
  body: {
    padding: 18,
    paddingBottom: 20,
  },
  name: {
    fontSize: 19,
    fontWeight: '600',
    color: '#fff',
    letterSpacing: -0.1,
  },
  stats: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
    flexWrap: 'wrap',
  },
  stat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statText: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.6)',
    fontWeight: '500',
  },
  line: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.65)',
    lineHeight: 20,
    marginTop: 12,
  },
});
