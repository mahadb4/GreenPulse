import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  StatusBar,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { auth } from '../../firebase';
import { listenToLeaderboard, LeaderboardEntry } from '../../services/gardenService';
import BrandHeader from '../../components/BrandHeader';
import { colors } from '../../theme/colors';
import { AppIcon } from '../../theme/icons';

// Deterministic colour per name so avatars stay stable across renders.
const AVATAR_COLORS = ['#006E1E', '#0EA5E9', '#F59E0B', '#8B5CF6', '#EF4444', '#14B8A6', '#EC4899', '#65A30D'];
function colorFor(name: string): string {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  return AVATAR_COLORS[h % AVATAR_COLORS.length];
}
function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return (name.trim().slice(0, 2) || '?').toUpperCase();
}

// Gold / silver / bronze accents for the top three places.
const MEDAL_COLOR: Record<number, string> = { 1: '#F4B400', 2: '#A7B0B8', 3: '#CD7F32' };

function InitialsAvatar({ name, size }: { name: string; size: number }) {
  return (
    <View
      style={{
        width: size, height: size, borderRadius: size / 2,
        backgroundColor: colorFor(name), alignItems: 'center', justifyContent: 'center',
      }}
    >
      <Text style={{ color: '#fff', fontWeight: '900', fontSize: size * 0.38 }}>{initials(name)}</Text>
    </View>
  );
}

export default function LeaderboardScreen() {
  const [rows, setRows] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const uid = auth.currentUser?.uid ?? '';

  useEffect(() => {
    const unsub = listenToLeaderboard(50, (data) => {
      setRows(data);
      setLoading(false);
    });
    return unsub;
  }, []);

  const myIndex = rows.findIndex((r) => r.uid === uid);
  const myRank = myIndex >= 0 ? myIndex + 1 : null;

  const renderRow = (entry: LeaderboardEntry, rank: number) => {
    const isMe = entry.uid === uid;
    const medalColor = MEDAL_COLOR[rank];
    const isTopThree = rank <= 3;
    return (
      <View
        key={entry.uid}
        style={[
          styles.row,
          isTopThree && { borderLeftWidth: 6, borderLeftColor: medalColor },
          isMe && styles.rowActive,
        ]}
      >
        {/* Rank / medal */}
        <View style={styles.rankWrap}>
          {isTopThree ? (
            <AppIcon name="medal" size={28} color={medalColor} />
          ) : (
            <Text style={[styles.rankNumber, isMe && styles.rankNumberActive]}>{rank}</Text>
          )}
        </View>

        {/* Avatar */}
        <View style={styles.avatarWrap}>
          <InitialsAvatar name={entry.name} size={48} />
        </View>

        {/* Name + streak — full name shown, wraps to a second line if long */}
        <View style={styles.textContent}>
          <Text style={styles.name} numberOfLines={2}>
            {entry.name}
            {isMe && <Text style={styles.youTag}>  (You)</Text>}
          </Text>
          {entry.streak > 0 && (
            <View style={styles.subtextRow}>
              <AppIcon name="fire" size={13} color="#E35D5D" style={styles.subtextIcon} />
              <Text style={styles.subtext}>{entry.streak}-day streak</Text>
            </View>
          )}
        </View>

        {/* Score */}
        <View style={[styles.scoreBadge, isMe && styles.scoreBadgeActive]}>
          <Text style={styles.scoreText}>{entry.score}</Text>
          <AppIcon name="lightning-bolt" size={14} color={colors.primary} />
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.background} />

      <BrandHeader style={styles.topAppBar} />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.pageHeader}>
          <Text style={styles.pageTitle}>Top Eco Heroes</Text>
          <Text style={styles.pageSubtitle}>
            {myRank
              ? `You're ranked #${myRank} of ${rows.length}. Keep cleaning to climb!`
              : "See who's leading the charge for a greener tomorrow."}
          </Text>
        </View>

        {loading ? (
          <View style={styles.stateWrap}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.stateText}>Loading rankings…</Text>
          </View>
        ) : rows.length === 0 ? (
          <View style={styles.stateWrap}>
            <AppIcon name="sprout" size={48} color={colors.primary} />
            <Text style={styles.stateText}>No eco heroes yet — be the first to act!</Text>
          </View>
        ) : (
          <View style={styles.listContainer}>
            {rows.map((entry, idx) => renderRow(entry, idx + 1))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  topAppBar: {
    backgroundColor: 'transparent',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  pageHeader: {
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 24,
  },
  pageTitle: {
    fontSize: 32,
    fontWeight: '900',
    color: colors.primary,
    marginBottom: 6,
    letterSpacing: -0.5,
  },
  pageSubtitle: {
    fontSize: 15,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  stateWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
    gap: 14,
  },
  stateText: {
    fontSize: 15,
    color: colors.textSecondary,
    fontWeight: '600',
    textAlign: 'center',
    paddingHorizontal: 24,
  },
  listContainer: {
    gap: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#E6EFE6',
    ...Platform.select({
      web: { boxShadow: '0px 2px 6px rgba(26, 47, 37, 0.05)' },
      default: {
        shadowColor: colors.textPrimary,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 6,
        elevation: 2,
      },
    }),
  },
  rowActive: {
    backgroundColor: colors.accent,
    borderColor: colors.primary,
    borderWidth: 2,
  },
  rankWrap: {
    width: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankNumber: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.textSecondary,
  },
  rankNumberActive: {
    color: colors.primary,
  },
  avatarWrap: {
    marginLeft: 6,
    marginRight: 14,
    borderRadius: 26,
    borderWidth: 2,
    borderColor: colors.surface,
  },
  textContent: {
    flex: 1,
    paddingRight: 8,
  },
  name: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  youTag: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.primary,
  },
  subtextRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  subtextIcon: {
    marginRight: 4,
  },
  subtext: {
    fontSize: 13,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  scoreBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 110, 30, 0.08)',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 14,
  },
  scoreBadgeActive: {
    backgroundColor: colors.surface,
  },
  scoreText: {
    fontSize: 16,
    fontWeight: '900',
    color: colors.primary,
    marginRight: 3,
  },
});
