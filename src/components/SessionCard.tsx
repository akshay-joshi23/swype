import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Icon from './Icon';
import type { SessionData } from '../types';

export default function SessionCard({ title, sub, time, tone, progress, pinned, saved }: SessionData) {
  return (
    <View style={styles.card}>
      <View style={[styles.bar, { backgroundColor: tone }]} />
      <View style={styles.body}>
        {/* Title row */}
        <View style={styles.titleRow}>
          <Text style={styles.title} numberOfLines={1}>{title}</Text>
          {pinned && <Icon name="pin" size={11} color={tone} />}
          {saved && <Icon name="bookmark" size={11} color={tone} />}
        </View>
        <Text style={styles.sub}>{sub}</Text>
        {/* Bottom row */}
        <View style={styles.footer}>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${progress}%` as any, backgroundColor: tone }]} />
          </View>
          <Text style={styles.time}>{time}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'stretch',
    backgroundColor: 'rgba(255,255,255,0.025)',
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.04)',
  },
  bar: {
    width: 3,
  },
  body: {
    flex: 1,
    padding: 14,
    paddingBottom: 12,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  title: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    color: '#fff',
    letterSpacing: -0.05,
  },
  sub: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.5)',
    marginBottom: 10,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  progressTrack: {
    flex: 1,
    height: 3,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.05)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
    opacity: 0.85,
  },
  time: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.4)',
    fontFamily: 'monospace',
    letterSpacing: 0.4,
  },
});
