import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, RefreshControl, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { useAuth } from '@/lib/auth-context';
import { useSettings } from '@/lib/settings-context';
import { getPortfolio, PortfolioItem } from '@/lib/storage';
import { getStockPrice, formatCurrency } from '@/lib/stock-data';

export default function DashboardScreen() {
  const { user, refreshUser, logout } = useAuth();
  const { colors, layout, isDark } = useSettings();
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
      const { price, change } = await getStockPrice(item.symbol);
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

  const actions = [
    { route: '/(tabs)/stocks', icon: 'search', iconColor: colors.tint, bg: 'rgba(0,214,143,0.12)', label: 'Browse Stocks', IconComp: Ionicons },
    { route: '/(tabs)/portfolio', icon: 'chart-line', iconColor: colors.accent, bg: 'rgba(59,130,246,0.12)', label: 'My Portfolio', IconComp: MaterialCommunityIcons },
    { route: '/(tabs)/history', icon: 'receipt', iconColor: colors.warning, bg: 'rgba(255,190,11,0.12)', label: 'Transactions', IconComp: Ionicons },
    { route: '/leaderboard', icon: 'trophy', iconColor: colors.gold, bg: 'rgba(255,215,0,0.12)', label: 'Leaderboard', IconComp: Ionicons },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + (Platform.OS === 'web' ? 67 : 12), paddingBottom: 100 + (Platform.OS === 'web' ? 34 : 0) }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.tint} />}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topBar}>
          <View>
            <Text style={[styles.greeting, { color: colors.textSecondary }]}>Welcome back,</Text>
            <Text style={[styles.userName, { color: colors.text }]}>{user?.name || 'Trader'}</Text>
          </View>
          <View style={styles.topBarRight}>
            <Pressable onPress={() => handleNav('/settings')} hitSlop={10}>
              <Ionicons name="settings-outline" size={22} color={colors.textSecondary} />
            </Pressable>
            <Pressable onPress={handleLogout} hitSlop={10}>
              <Ionicons name="log-out-outline" size={22} color={colors.textSecondary} />
            </Pressable>
          </View>
        </View>

        <LinearGradient
          colors={colors.gradientCard}
          style={[styles.balanceCard, { borderColor: colors.border }]}
        >
          <View style={styles.balanceHeader}>
            <Text style={[styles.balanceLabel, { color: colors.textSecondary }]}>Total Portfolio Value</Text>
            <View style={[styles.pnlBadge, { backgroundColor: overallPnL >= 0 ? 'rgba(0,214,143,0.15)' : 'rgba(255,71,87,0.15)' }]}>
              <Ionicons
                name={overallPnL >= 0 ? 'arrow-up' : 'arrow-down'}
                size={12}
                color={overallPnL >= 0 ? colors.profit : colors.loss}
              />
              <Text style={[styles.pnlBadgeText, { color: overallPnL >= 0 ? colors.profit : colors.loss }]}>
                {Math.abs(overallPnLPercent).toFixed(2)}%
              </Text>
            </View>
          </View>
          <Text style={[styles.balanceAmount, { color: colors.text }]}>{formatCurrency(totalValue)}</Text>

          <View style={styles.balanceRow}>
            <View style={styles.balanceItem}>
              <Text style={[styles.balanceItemLabel, { color: colors.textMuted }]}>Available Cash</Text>
              <Text style={[styles.balanceItemValue, { color: colors.text }]}>{formatCurrency(user?.balance || 0)}</Text>
            </View>
            <View style={[styles.balanceDivider, { backgroundColor: colors.border }]} />
            <View style={styles.balanceItem}>
              <Text style={[styles.balanceItemLabel, { color: colors.textMuted }]}>Invested</Text>
              <Text style={[styles.balanceItemValue, { color: colors.text }]}>{formatCurrency(portfolioValue)}</Text>
            </View>
          </View>
        </LinearGradient>

        <View style={styles.statsRow}>
          <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={[styles.statIcon, { backgroundColor: 'rgba(0,214,143,0.12)' }]}>
              <Ionicons name="trending-up" size={20} color={colors.profit} />
            </View>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{"Today's P&L"}</Text>
            <Text style={[styles.statValue, { color: todayPnL >= 0 ? colors.profit : colors.loss }]}>
              {todayPnL >= 0 ? '+' : ''}{formatCurrency(todayPnL)}
            </Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={[styles.statIcon, { backgroundColor: 'rgba(59,130,246,0.12)' }]}>
              <Ionicons name="briefcase" size={20} color={colors.accent} />
            </View>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Holdings</Text>
            <Text style={[styles.statValue, { color: colors.text }]}>{portfolio.length} stocks</Text>
          </View>
        </View>

        <View style={styles.quickActions}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Quick Actions</Text>
          {layout === 'grid' ? (
            <View style={styles.actionsGrid}>
              {actions.map(a => (
                <Pressable
                  key={a.route}
                  style={({ pressed }) => [styles.actionCard, { backgroundColor: colors.card, borderColor: colors.border }, pressed && { opacity: 0.7 }]}
                  onPress={() => handleNav(a.route)}
                >
                  <View style={[styles.actionIcon, { backgroundColor: a.bg }]}>
                    <a.IconComp name={a.icon as any} size={22} color={a.iconColor} />
                  </View>
                  <Text style={[styles.actionText, { color: colors.text }]}>{a.label}</Text>
                </Pressable>
              ))}
            </View>
          ) : (
            <View style={styles.actionsList}>
              {actions.map(a => (
                <Pressable
                  key={a.route}
                  style={({ pressed }) => [styles.actionListItem, { backgroundColor: colors.card, borderColor: colors.border }, pressed && { opacity: 0.7 }]}
                  onPress={() => handleNav(a.route)}
                >
                  <View style={styles.actionListLeft}>
                    <View style={[styles.actionIcon, { backgroundColor: a.bg }]}>
                      <a.IconComp name={a.icon as any} size={22} color={a.iconColor} />
                    </View>
                    <Text style={[styles.actionListText, { color: colors.text }]}>{a.label}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
                </Pressable>
              ))}
            </View>
          )}
        </View>

        {portfolio.length > 0 && (
          <View style={styles.topHoldings}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Top Holdings</Text>
            {portfolio.slice(0, 3).map(item => {
              const { price } = getStockPrice(item.symbol);
              const currentValue = price * item.quantity;
              const investedValue = item.avgPrice * item.quantity;
              const pnl = currentValue - investedValue;
              return (
                <Pressable
                  key={item.symbol}
                  style={({ pressed }) => [styles.holdingCard, { backgroundColor: colors.card, borderColor: colors.border }, pressed && { opacity: 0.8 }]}
                  onPress={() => router.push({ pathname: '/stock/[symbol]', params: { symbol: item.symbol } })}
                >
                  <View style={styles.holdingLeft}>
                    <View style={[styles.holdingSymbolBg, { backgroundColor: 'rgba(0,214,143,0.12)' }]}>
                      <Text style={[styles.holdingSymbolText, { color: colors.tint }]}>{item.symbol.charAt(0)}</Text>
                    </View>
                    <View>
                      <Text style={[styles.holdingSymbol, { color: colors.text }]}>{item.symbol}</Text>
                      <Text style={[styles.holdingQty, { color: colors.textSecondary }]}>{item.quantity} shares</Text>
                    </View>
                  </View>
                  <View style={styles.holdingRight}>
                    <Text style={[styles.holdingPrice, { color: colors.text }]}>{formatCurrency(currentValue)}</Text>
                    <Text style={[styles.holdingPnL, { color: pnl >= 0 ? colors.profit : colors.loss }]}>
                      {pnl >= 0 ? '+' : ''}{formatCurrency(pnl)}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        )}

        <View style={[styles.disclaimerBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Ionicons name="information-circle" size={16} color={colors.textMuted} />
          <Text style={[styles.disclaimerText, { color: colors.textMuted }]}>For educational purposes only. No real money involved.</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, marginBottom: 20 },
  topBarRight: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  greeting: { fontFamily: 'Inter_400Regular', fontSize: 14 },
  userName: { fontFamily: 'Inter_700Bold', fontSize: 22 },
  balanceCard: { marginHorizontal: 20, borderRadius: 20, padding: 24, borderWidth: 1, marginBottom: 16 },
  balanceHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  balanceLabel: { fontFamily: 'Inter_500Medium', fontSize: 14 },
  pnlBadge: { flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  pnlBadgeText: { fontFamily: 'Inter_600SemiBold', fontSize: 12 },
  balanceAmount: { fontFamily: 'Inter_700Bold', fontSize: 32, marginBottom: 20 },
  balanceRow: { flexDirection: 'row', alignItems: 'center' },
  balanceItem: { flex: 1 },
  balanceDivider: { width: 1, height: 36, marginHorizontal: 16 },
  balanceItemLabel: { fontFamily: 'Inter_400Regular', fontSize: 12, marginBottom: 4 },
  balanceItemValue: { fontFamily: 'Inter_600SemiBold', fontSize: 15 },
  statsRow: { flexDirection: 'row', gap: 12, paddingHorizontal: 20, marginBottom: 24 },
  statCard: { flex: 1, borderRadius: 16, padding: 16, borderWidth: 1 },
  statIcon: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  statLabel: { fontFamily: 'Inter_400Regular', fontSize: 12, marginBottom: 4 },
  statValue: { fontFamily: 'Inter_600SemiBold', fontSize: 15 },
  quickActions: { paddingHorizontal: 20, marginBottom: 24 },
  sectionTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 17, marginBottom: 14 },
  actionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  actionCard: { width: '47%' as any, borderRadius: 16, padding: 16, borderWidth: 1 },
  actionIcon: { width: 42, height: 42, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  actionText: { fontFamily: 'Inter_500Medium', fontSize: 14 },
  actionsList: { gap: 8 },
  actionListItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderRadius: 14, padding: 14, borderWidth: 1 },
  actionListLeft: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  actionListText: { fontFamily: 'Inter_500Medium', fontSize: 15 },
  topHoldings: { paddingHorizontal: 20, marginBottom: 24 },
  holdingCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderRadius: 14, padding: 14, marginBottom: 8, borderWidth: 1 },
  holdingLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  holdingSymbolBg: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  holdingSymbolText: { fontFamily: 'Inter_700Bold', fontSize: 16 },
  holdingSymbol: { fontFamily: 'Inter_600SemiBold', fontSize: 15 },
  holdingQty: { fontFamily: 'Inter_400Regular', fontSize: 12 },
  holdingRight: { alignItems: 'flex-end' },
  holdingPrice: { fontFamily: 'Inter_600SemiBold', fontSize: 15 },
  holdingPnL: { fontFamily: 'Inter_500Medium', fontSize: 12 },
  disclaimerBox: { flexDirection: 'row', alignItems: 'center', gap: 8, marginHorizontal: 20, padding: 12, borderRadius: 10, borderWidth: 1 },
  disclaimerText: { fontFamily: 'Inter_400Regular', fontSize: 12, flex: 1 },
});
