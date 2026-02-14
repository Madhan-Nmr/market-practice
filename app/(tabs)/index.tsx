import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, RefreshControl, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/colors';
import { useAuth } from '@/lib/auth-context';
import { getPortfolio, PortfolioItem } from '@/lib/storage';
import { getStockPrice, formatCurrency } from '@/lib/stock-data';

export default function DashboardScreen() {
  const { user, refreshUser, logout } = useAuth();
  const insets = useSafeAreaInsets();
  const [refreshing, setRefreshing] = useState(false);
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([]);
  const [portfolioValue, setPortfolioValue] = useState(0);
  const [todayPnL, setTodayPnL] = useState(0);

  const loadData = useCallback(async () => {
    if (!user) return;
    await refreshUser();
    const items = await getPortfolio(user.id);
    setPortfolio(items);

    let totalValue = 0;
    let totalPnL = 0;
    for (const item of items) {
      const { price, change } = getStockPrice(item.symbol);
      totalValue += price * item.quantity;
      totalPnL += change * item.quantity;
    }
    setPortfolioValue(Math.round(totalValue * 100) / 100);
    setTodayPnL(Math.round(totalPnL * 100) / 100);
  }, [user]);

  useFocusEffect(useCallback(() => {
    loadData();
  }, [loadData]));

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleLogout = async () => {
    await logout();
    router.replace('/(auth)/login');
  };

  const totalValue = (user?.balance || 0) + portfolioValue;
  const initialBalance = 1000000;
  const overallPnL = totalValue - initialBalance;
  const overallPnLPercent = ((overallPnL / initialBalance) * 100);

  const handleNav = (route: string) => {
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push(route as any);
  };

  return (
    <View style={[styles.container]}>
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + (Platform.OS === 'web' ? 67 : 12), paddingBottom: 100 + (Platform.OS === 'web' ? 34 : 0) }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.dark.tint} />}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topBar}>
          <View>
            <Text style={styles.greeting}>Welcome back,</Text>
            <Text style={styles.userName}>{user?.name || 'Trader'}</Text>
          </View>
          <Pressable onPress={handleLogout} hitSlop={10}>
            <Ionicons name="log-out-outline" size={24} color={Colors.dark.textSecondary} />
          </Pressable>
        </View>

        <LinearGradient
          colors={['#131829', '#1A2040', '#131829']}
          style={styles.balanceCard}
        >
          <View style={styles.balanceHeader}>
            <Text style={styles.balanceLabel}>Total Portfolio Value</Text>
            <View style={[styles.pnlBadge, { backgroundColor: overallPnL >= 0 ? 'rgba(0,214,143,0.15)' : 'rgba(255,71,87,0.15)' }]}>
              <Ionicons
                name={overallPnL >= 0 ? 'arrow-up' : 'arrow-down'}
                size={12}
                color={overallPnL >= 0 ? Colors.dark.profit : Colors.dark.loss}
              />
              <Text style={[styles.pnlBadgeText, { color: overallPnL >= 0 ? Colors.dark.profit : Colors.dark.loss }]}>
                {Math.abs(overallPnLPercent).toFixed(2)}%
              </Text>
            </View>
          </View>
          <Text style={styles.balanceAmount}>{formatCurrency(totalValue)}</Text>

          <View style={styles.balanceRow}>
            <View style={styles.balanceItem}>
              <Text style={styles.balanceItemLabel}>Available Cash</Text>
              <Text style={styles.balanceItemValue}>{formatCurrency(user?.balance || 0)}</Text>
            </View>
            <View style={styles.balanceDivider} />
            <View style={styles.balanceItem}>
              <Text style={styles.balanceItemLabel}>Invested</Text>
              <Text style={styles.balanceItemValue}>{formatCurrency(portfolioValue)}</Text>
            </View>
          </View>
        </LinearGradient>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: 'rgba(0,214,143,0.12)' }]}>
              <Ionicons name="trending-up" size={20} color={Colors.dark.profit} />
            </View>
            <Text style={styles.statLabel}>{"Today's P&L"}</Text>
            <Text style={[styles.statValue, { color: todayPnL >= 0 ? Colors.dark.profit : Colors.dark.loss }]}>
              {todayPnL >= 0 ? '+' : ''}{formatCurrency(todayPnL)}
            </Text>
          </View>
          <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: 'rgba(59,130,246,0.12)' }]}>
              <Ionicons name="briefcase" size={20} color={Colors.dark.accent} />
            </View>
            <Text style={styles.statLabel}>Holdings</Text>
            <Text style={styles.statValue}>{portfolio.length} stocks</Text>
          </View>
        </View>

        <View style={styles.quickActions}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionsGrid}>
            <Pressable style={({ pressed }) => [styles.actionCard, pressed && { opacity: 0.7 }]} onPress={() => handleNav('/(tabs)/stocks')}>
              <View style={[styles.actionIcon, { backgroundColor: 'rgba(0,214,143,0.12)' }]}>
                <Ionicons name="search" size={22} color={Colors.dark.tint} />
              </View>
              <Text style={styles.actionText}>Browse Stocks</Text>
            </Pressable>
            <Pressable style={({ pressed }) => [styles.actionCard, pressed && { opacity: 0.7 }]} onPress={() => handleNav('/(tabs)/portfolio')}>
              <View style={[styles.actionIcon, { backgroundColor: 'rgba(59,130,246,0.12)' }]}>
                <MaterialCommunityIcons name="chart-line" size={22} color={Colors.dark.accent} />
              </View>
              <Text style={styles.actionText}>My Portfolio</Text>
            </Pressable>
            <Pressable style={({ pressed }) => [styles.actionCard, pressed && { opacity: 0.7 }]} onPress={() => handleNav('/(tabs)/history')}>
              <View style={[styles.actionIcon, { backgroundColor: 'rgba(255,190,11,0.12)' }]}>
                <Ionicons name="receipt" size={22} color={Colors.dark.warning} />
              </View>
              <Text style={styles.actionText}>Transactions</Text>
            </Pressable>
            <Pressable style={({ pressed }) => [styles.actionCard, pressed && { opacity: 0.7 }]} onPress={() => handleNav('/leaderboard')}>
              <View style={[styles.actionIcon, { backgroundColor: 'rgba(255,215,0,0.12)' }]}>
                <Ionicons name="trophy" size={22} color={Colors.dark.gold} />
              </View>
              <Text style={styles.actionText}>Leaderboard</Text>
            </Pressable>
          </View>
        </View>

        {portfolio.length > 0 && (
          <View style={styles.topHoldings}>
            <Text style={styles.sectionTitle}>Top Holdings</Text>
            {portfolio.slice(0, 3).map(item => {
              const { price, changePercent } = getStockPrice(item.symbol);
              const currentValue = price * item.quantity;
              const investedValue = item.avgPrice * item.quantity;
              const pnl = currentValue - investedValue;
              return (
                <Pressable
                  key={item.symbol}
                  style={({ pressed }) => [styles.holdingCard, pressed && { opacity: 0.8 }]}
                  onPress={() => router.push({ pathname: '/stock/[symbol]', params: { symbol: item.symbol } })}
                >
                  <View style={styles.holdingLeft}>
                    <View style={styles.holdingSymbolBg}>
                      <Text style={styles.holdingSymbolText}>{item.symbol.charAt(0)}</Text>
                    </View>
                    <View>
                      <Text style={styles.holdingSymbol}>{item.symbol}</Text>
                      <Text style={styles.holdingQty}>{item.quantity} shares</Text>
                    </View>
                  </View>
                  <View style={styles.holdingRight}>
                    <Text style={styles.holdingPrice}>{formatCurrency(currentValue)}</Text>
                    <Text style={[styles.holdingPnL, { color: pnl >= 0 ? Colors.dark.profit : Colors.dark.loss }]}>
                      {pnl >= 0 ? '+' : ''}{formatCurrency(pnl)}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        )}

        <View style={styles.disclaimerBox}>
          <Ionicons name="information-circle" size={16} color={Colors.dark.textMuted} />
          <Text style={styles.disclaimerText}>For educational purposes only. No real money involved.</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.dark.background },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, marginBottom: 20 },
  greeting: { fontFamily: 'Inter_400Regular', fontSize: 14, color: Colors.dark.textSecondary },
  userName: { fontFamily: 'Inter_700Bold', fontSize: 22, color: Colors.dark.text },
  balanceCard: { marginHorizontal: 20, borderRadius: 20, padding: 24, borderWidth: 1, borderColor: Colors.dark.border, marginBottom: 16 },
  balanceHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  balanceLabel: { fontFamily: 'Inter_500Medium', fontSize: 14, color: Colors.dark.textSecondary },
  pnlBadge: { flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  pnlBadgeText: { fontFamily: 'Inter_600SemiBold', fontSize: 12 },
  balanceAmount: { fontFamily: 'Inter_700Bold', fontSize: 32, color: Colors.dark.text, marginBottom: 20 },
  balanceRow: { flexDirection: 'row', alignItems: 'center' },
  balanceItem: { flex: 1 },
  balanceDivider: { width: 1, height: 36, backgroundColor: Colors.dark.border, marginHorizontal: 16 },
  balanceItemLabel: { fontFamily: 'Inter_400Regular', fontSize: 12, color: Colors.dark.textMuted, marginBottom: 4 },
  balanceItemValue: { fontFamily: 'Inter_600SemiBold', fontSize: 15, color: Colors.dark.text },
  statsRow: { flexDirection: 'row', gap: 12, paddingHorizontal: 20, marginBottom: 24 },
  statCard: { flex: 1, backgroundColor: Colors.dark.card, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: Colors.dark.border },
  statIcon: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  statLabel: { fontFamily: 'Inter_400Regular', fontSize: 12, color: Colors.dark.textSecondary, marginBottom: 4 },
  statValue: { fontFamily: 'Inter_600SemiBold', fontSize: 15, color: Colors.dark.text },
  quickActions: { paddingHorizontal: 20, marginBottom: 24 },
  sectionTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 17, color: Colors.dark.text, marginBottom: 14 },
  actionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  actionCard: { width: '47%' as any, backgroundColor: Colors.dark.card, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: Colors.dark.border },
  actionIcon: { width: 42, height: 42, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  actionText: { fontFamily: 'Inter_500Medium', fontSize: 14, color: Colors.dark.text },
  topHoldings: { paddingHorizontal: 20, marginBottom: 24 },
  holdingCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: Colors.dark.card, borderRadius: 14, padding: 14, marginBottom: 8, borderWidth: 1, borderColor: Colors.dark.border },
  holdingLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  holdingSymbolBg: { width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(0,214,143,0.12)', justifyContent: 'center', alignItems: 'center' },
  holdingSymbolText: { fontFamily: 'Inter_700Bold', fontSize: 16, color: Colors.dark.tint },
  holdingSymbol: { fontFamily: 'Inter_600SemiBold', fontSize: 15, color: Colors.dark.text },
  holdingQty: { fontFamily: 'Inter_400Regular', fontSize: 12, color: Colors.dark.textSecondary },
  holdingRight: { alignItems: 'flex-end' },
  holdingPrice: { fontFamily: 'Inter_600SemiBold', fontSize: 15, color: Colors.dark.text },
  holdingPnL: { fontFamily: 'Inter_500Medium', fontSize: 12 },
  disclaimerBox: { flexDirection: 'row', alignItems: 'center', gap: 8, marginHorizontal: 20, padding: 12, backgroundColor: Colors.dark.card, borderRadius: 10, borderWidth: 1, borderColor: Colors.dark.border },
  disclaimerText: { fontFamily: 'Inter_400Regular', fontSize: 12, color: Colors.dark.textMuted, flex: 1 },
});
