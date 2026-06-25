// Central icon system for GreenPulse.
//
// We use MaterialCommunityIcons as the primary set (richest eco/nature
// coverage) and fall back to Ionicons where a glyph fits better. Every icon in
// the app should render through <AppIcon /> rather than an emoji in <Text>.
//
// Icon names are plain MaterialCommunityIcons glyph names (e.g. "leaf").
// To use an Ionicons glyph, prefix the name with "ion:" (e.g. "ion:earth").

import React from 'react';
import type { StyleProp, TextStyle } from 'react-native';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';

export interface AppIconProps {
  /** MaterialCommunityIcons glyph name, or "ion:<name>" for Ionicons. */
  name: string;
  size?: number;
  color?: string;
  style?: StyleProp<TextStyle>;
}

/**
 * Renders a professional vector icon. Defaults to MaterialCommunityIcons;
 * prefix the name with "ion:" to use Ionicons instead.
 */
export function AppIcon({ name, size = 24, color = '#1F2A24', style }: AppIconProps) {
  if (name.startsWith('ion:')) {
    return (
      <Ionicons
        name={name.slice(4) as keyof typeof Ionicons.glyphMap}
        size={size}
        color={color}
        style={style}
      />
    );
  }
  const glyph = name.startsWith('mci:') ? name.slice(4) : name;
  return (
    <MaterialCommunityIcons
      name={glyph as keyof typeof MaterialCommunityIcons.glyphMap}
      size={size}
      color={color}
      style={style}
    />
  );
}

/**
 * Canonical emoji → icon-name mapping. Use these names with <AppIcon /> and in
 * any data/config object that previously stored an emoji string.
 */
export const ICON: Record<string, string> = {
  // Plants & nature
  seedling: 'sprout', // 🌱
  herb: 'leaf', // 🌿
  leaf: 'leaf', // 🍃
  leafFalling: 'leaf-maple', // 🍂
  tree: 'tree', // 🌳
  pineTree: 'pine-tree', // 🌲
  clover: 'clover', // 🍀
  grain: 'barley', // 🌾
  blossom: 'flower', // 🌸
  pottedPlant: 'sprout', // 🪴
  cactus: 'cactus', // 🏜 (barren / desert)
  grass: 'grass',

  // Eco actions & energy
  recycle: 'recycle', // ♻️
  water: 'water', // 💧
  bolt: 'lightning-bolt', // ⚡ (energy points)
  bulb: 'lightbulb-on', // 💡
  solar: 'solar-power', // ☀️
  windmill: 'wind-turbine', // 💨 windmill build item
  wind: 'weather-windy', // 💨 generic wind
  trash: 'trash-can', // 🗑️
  factory: 'factory', // 🏭
  city: 'city', // 🏙️
  crane: 'crane', // 🏗️
  brain: 'brain', // 🧠
  target: 'target', // 🎯

  // Buildings
  home: 'home', // 🏠
  homeGarden: 'home-variant', // 🏡

  // Status, feedback & UI
  fire: 'fire', // 🔥 (streak)
  check: 'check', // ✓
  checkCircle: 'check-circle', // ✅
  close: 'close', // ✕
  closeCircle: 'close-circle', // ❌
  warning: 'alert', // ⚠️
  block: 'cancel', // 🚫
  refresh: 'refresh', // 🔄
  search: 'magnify', // 🔍
  cog: 'cog', // ⚙️
  hourglass: 'timer-sand', // ⏳
  arrowRight: 'arrow-right', // ➔
  pencil: 'pencil', // ✏️

  // Stars / celebration / sparkle
  star: 'star', // ⭐ 🌟
  sparkles: 'star-four-points', // ✨
  celebrate: 'party-popper', // 🎉
  medal: 'medal', // 🏅
  crown: 'crown', // 👑

  // People & social
  person: 'account', // 👤
  family: 'account-group', // 👨‍👩‍👧‍👦
  robot: 'robot-happy', // 🤖 (Zara AI)
  wave: 'hand-wave', // 👋

  // Hearts & emotion
  heart: 'heart', // 💚
  heartBroken: 'heart-broken', // 💔
  happy: 'emoticon-happy-outline', // 😊
  sad: 'emoticon-sad-outline', // 😢
  thinking: 'thought-bubble-outline', // 🤔

  // Security
  shield: 'shield-check', // 🛡️
  lock: 'lock', // 🔒 🔐
  unlock: 'lock-open', // 🔓

  // Comms & devices
  bell: 'bell', // 🔔
  camera: 'camera', // 📷 📸
  image: 'image', // 🖼️
  email: 'email', // ✉️
  offline: 'wifi-off', // 📡 📴
  moon: 'weather-night', // 🌙

  // World
  earth: 'earth', // 🌍
  butterfly: 'butterfly', // 🦋
};
