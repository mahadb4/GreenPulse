import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { AppIcon } from '../theme/icons';

export type GardenStage = 'barren' | 'seedling' | 'sapling' | 'tree' | 'forest';

export interface StageBadgeProps {
  stage: GardenStage;
  size?: 'sm' | 'md';
}

const STAGE_INFO: Record<GardenStage, { icon: string; label: string; color: string }> = {
  barren:   { icon: 'cactus',    label: 'Barren',   color: '#92400E' },
  seedling: { icon: 'sprout',    label: 'Seedling', color: '#166534' },
  sapling:  { icon: 'leaf',      label: 'Sapling',  color: '#14532D' },
  tree:     { icon: 'tree',      label: 'Tree',     color: '#15803D' },
  forest:   { icon: 'pine-tree', label: 'Forest',   color: '#166534' },
};

export default function StageBadge({ stage, size = 'md' }: StageBadgeProps) {
  const info = STAGE_INFO[stage] ?? STAGE_INFO['seedling'];
  const isSmall = size === 'sm';
  return (
    <View style={[styles.badge, { backgroundColor: `${info.color}18` }]}>
      <AppIcon name={info.icon} size={isSmall ? 12 : 16} color={info.color} />
      <Text style={[styles.label, { color: info.color, fontSize: isSmall ? 11 : 13 }]}>{info.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999,
  },
  label: { fontWeight: '800' },
});
