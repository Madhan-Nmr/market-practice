import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable, RefreshControl, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSettings } from '@/lib/settings-context';
import { getLeaderboard } from '@/lib/storage';
import { formatCurrency } from '@/lib/stock-data';
import { ThemeColors } from '@/constants/colors';

interface LeaderboardEntry {
  name: string;
  email: string;
  totalValue: number;
}

function RankBadge({ rank, colors }: { rank: number; colors: ThemeColors }) {
  if (rank === 1) {
    return (
      <View style={[styles.rankBadge, { backgroundColor: 'rgba(255,215,0,0.15)' }]}>
        <Ionicons name="trophy" size={18} color={colors.gold} />
      </View>
    );
  }
  if (rank === 2) {
    return (
      <View style={[styles.rankBadge, { backgroundColor: 'rgba(192,192,192,0.15)' }]}>
        <Ionicons name="trophy" size={18} color={colors.silver} />
      </View>
    );
  }
  if (rank === 3) {
    return (
      <View style={[styles.rankBadge, { backgroundColor: 'rgba(205,127,50,0.15)' }]}>
        <Ionicons name="trophy" size={18} color={colors.bronze} />
      </View>
    );
  }
  return (
    <View style={[styles.rankBadge, { backgroundColor: colors.surfaceElevated }]}>
      <Text style={[styles.rankNumber, { color: colors.textSecondary }]}>{rank}</Text>
    </View>
  );
}

function LeaderboardItem({ item, index, colors }: { item: LeaderboardEntry; index: number; colors: ThemeColors }) {
  const rank = index + 1;
  const pnl = item.totalValue - 1000000;
  const isProfit = pnl >= 0;

  return (
    <View style={[styles.itemCard, { backgroundColor: colors.card, borderColor: colors.border }, rank <= 3 && { borderColor: 'rgba(255,215,0,0.2)' }]}>
      <View style={styles.itemLeft}>
        <RankBadge rank={rank} colors={colors} />
        <View style={styles.itemInfo}>
          <Text style={[styles.itemName, { color: colors.text }]}>{item.name}</Text>
          <Text style={[styles.itemEmail, { color: colors.textMuted }]}>{item.email}</Text>
        </View>
      </View>
      <View style={styles.itemRight}>
        <Text style={[styles.itemValue, { color: colors.text }]}>{formatCurrency(item.totalValue)}</Text>
        <Text style={[styles.itemPnL, { color: isProfit ? colors.profit : colors.loss }]}>
          {isProfit ? '+' : ''}{formatCurrency(pnl)}
        </Text>
      </View>
    </View>
  );
}

export default function LeaderboardScreen() {
  const { colors } = useSettings();
  const insets = useSafeAreaInsets();
  const [data, setData] = useState<LeaderboardEntry[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    const entries = await getLeaderboard();
    setData(entries);
  }, []);

  useFocusEffect(useCallback(() => {
    loadData();
  }, [loadData]));

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + (Platform.OS === 'web' ? 67 : 8) }]}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </Pressable>
        <View>
          <Text style={[styles.title, { color: colors.text }]}>Leaderboard</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>Top traders by portfolio value</Text>
        </View>
      </View>

      <FlatList
        data={data}
        keyExtractor={(item, idx) => item.email + idx}
        renderItem={({ item, index }) => <LeaderboardItem item={item} index={index} colors={colors} />}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 + (Platform.OS === 'web' ? 34 : 0) }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.tint} />}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="trophy-outline" size={56} color={colors.textMuted} />
            <Text style={[styles.emptyTitle, { color: colors.text }]}>No traders yet</Text>
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>Be the first to start trading!</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, marginBottom: 20, flexDirection: 'row', alignItems: 'center', gap: 12 },
  backBtn: { width: 44, height: 44, justifyContent: 'center' },
  title: { fontFamily: 'Inter_700Bold', fontSize: 24 },
  subtitle: { fontFamily: 'Inter_400Regular', fontSize: 13, marginTop: 2 },
  itemCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderRadius: 14, padding: 14, marginBottom: 8, borderWidth: 1 },
  itemLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  rankBadge: { width: 42, height: 42, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  rankNumber: { fontFamily: 'Inter_700Bold', fontSize: 16 },
  itemInfo: { flex: 1 },
  itemName: { fontFamily: 'Inter_600SemiBold', fontSize: 15 },
  itemEmail: { fontFamily: 'Inter_400Regular', fontSize: 12, marginTop: 2 },
  itemRight: { alignItems: 'flex-end' },
  itemValue: { fontFamily: 'Inter_600SemiBold', fontSize: 15 },
  itemPnL: { fontFamily: 'Inter_500Medium', fontSize: 12, marginTop: 2 },
  empty: { alignItems: 'center', justifyContent: 'center', paddingTop: 80, gap: 8 },
  emptyTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 18, marginTop: 8 },
  emptyText: { fontFamily: 'Inter_400Regular', fontSize: 14 },
});
