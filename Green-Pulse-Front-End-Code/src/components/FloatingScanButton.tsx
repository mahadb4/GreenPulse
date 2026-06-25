import React from 'react';
import { StyleSheet, Platform, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { AppIcon } from '../theme/icons';
import { colors } from '../theme/colors';

/**
 * Floating "AI Scanner" button. Mounted once over the main tab navigator so it
 * stays anchored above the tab bar on every tab screen, giving the user a
 * one-tap entry into Zara's AI scanner (the Camera flow) from anywhere.
 */
export default function FloatingScanButton() {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();

  return (
    <View
      pointerEvents="box-none"
      style={[styles.wrap, { bottom: insets.bottom + 72 }]}
    >
      <TouchableOpacity
        activeOpacity={0.85}
        accessibilityRole="button"
        accessibilityLabel="Open AI Scanner"
        style={styles.fab}
        onPress={() => navigation.navigate('Camera', { points: 75 })}
      >
        <AppIcon name="robot-happy" size={28} color="#FFFFFF" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    right: 20,
    left: 0,
    alignItems: 'flex-end',
  },
  fab: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
    ...Platform.select({
      web: { boxShadow: '0px 6px 16px rgba(0, 110, 30, 0.4)' },
      default: {
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.4,
        shadowRadius: 12,
        elevation: 8,
      },
    }),
  },
});
