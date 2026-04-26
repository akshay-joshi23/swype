import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Icon from './Icon';

interface ContextRowProps {
  title: string;
  sub: string;
  tone: string;
}

export default function ContextRow({ title, sub, tone }: ContextRowProps) {
  return (
    <View style={styles.row}>
      <View style={[styles.bar, { backgroundColor: tone }]} />
      <View style={styles.body}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.sub}>{sub}</Text>
      </View>
      <View style={styles.chevron}>
        <Icon name="chevron-right" size={14} color="rgba(255,255,255,0.3)" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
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
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  title: {
    fontSize: 14,
    fontWeight: '500',
    color: '#fff',
    letterSpacing: -0.05,
  },
  sub: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.45)',
    marginTop: 2,
  },
  chevron: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingRight: 14,
  },
});
