import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable, RefreshControl, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/lib/auth-context';
import { useSettings } from '@/lib/settings-context';
import { getPortfolio, PortfolioItem } from '@/lib/storage';
import { getStockPrice, formatCurrency } from '@/lib/stock-data';
import { ThemeColors } from '@/constants/colors';

interface PortfolioDisplay extends PortfolioItem {
  currentPrice: number;
  currentValue: number;
  investedValue: number;
  pnl: number;
  pnlPercent: number;
  changePercent: number;
}

function HoldingCard({ item, colors }: { item: PortfolioDisplay; colors: ThemeColors }) {
  const isProfit = item.pnl >= 0;

  return (
    <Pressable
      style={({ pressed }) => [styles.card, { backgroundColor: colors.card, borderColor: colors.border }, pressed && { opacity: 0.8 }]}
      onPress={() => router.push({ pathname: '/stock/[symbol]', params: { symbol: item.symbol } })}
    >
      <View style={styles.cardTop}>
        <View style={styles.cardLeft}>
          <View style={[styles.symbolBg, { backgroundColor: isProfit ? 'rgba(0,214,143,0.10)' : 'rgba(255,71,87,0.10)' }]}>
            <Text style={[styles.symbolLetter, { color: isProfit ? colors.profit : colors.loss }]}>
              {item.symbol.charAt(0)}
            </Text>
          </View>
          <View>
            <Text style={[styles.symbolText, { color: colors.text }]}>{item.symbol}</Text>
            <Text style={[styles.stockNameText, { color: colors.textSecondary }]}>{item.stockName}</Text>
          </View>
        </View>
        <View style={[styles.pnlBadge, { backgroundColor: isProfit ? 'rgba(0,214,143,0.12)' : 'rgba(255,71,87,0.12)' }]}>
          <Ionicons name={isProfit ? 'arrow-up' : 'arrow-down'} size={10} color={isProfit ? colors.profit : colors.loss} />
          <Text style={[styles.pnlBadgeText, { color: isProfit ? colors.profit : colors.loss }]}>
            {Math.abs(item.pnlPercent).toFixed(2)}%
          </Text>
        </View>
      </View>

      <View style={styles.cardDetails}>
        <View style={styles.detailItem}>
          <Text style={[styles.detailLabel, { color: colors.textMuted }]}>Qty</Text>
          <Text style={[styles.detailValue, { color: colors.text }]}>{item.quantity}</Text>
        </View>
        <View style={styles.detailItem}>
          <Text style={[styles.detailLabel, { color: colors.textMuted }]}>Avg Price</Text>
          <Text style={[styles.detailValue, { color: colors.text }]}>{formatCurrency(item.avgPrice)}</Text>
        </View>
        <View style={styles.detailItem}>
          <Text style={[styles.detailLabel, { color: colors.textMuted }]}>Current</Text>
          <Text style={[styles.detailValue, { color: colors.text }]}>{formatCurrency(item.currentPrice)}</Text>
        </View>
        <View style={styles.detailItem}>
          <Text style={[styles.detailLabel, { color: colors.textMuted }]}>P&L</Text>
          <Text style={[styles.detailValue, { color: isProfit ? colors.profit : colors.loss }]}>
            {isProfit ? '+' : ''}{formatCurrency(item.pnl)}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

export default function PortfolioScreen() {
  const { user } = useAuth();
  const { colors } = useSettings();
  const insets = useSafeAreaInsets();
  const [holdings, setHoldings] = useState<PortfolioDisplay[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [totalInvested, setTotalInvested] = useState(0);
  const [totalCurrent, setTotalCurrent] = useState(0);

  const loadPortfolio = useCallback(async () => {
    if (!user) return;
    const items = await getPortfolio(user.id);
    let invested = 0;
    let current = 0;

    const display = items.map(item => {
      const { price, changePercent } = getStockPrice(item.symbol);
      const currentValue = price * item.quantity;
      const investedValue = item.avgPrice * item.quantity;
      const pnl = currentValue - investedValue;
      const pnlPercent = investedValue > 0 ? (pnl / investedValue) * 100 : 0;
      invested += investedValue;
      current += currentValue;
      return { ...item, currentPrice: price, currentValue, investedValue, pnl, pnlPercent, changePercent };
    });

    display.sort((a, b) => Math.abs(b.currentValue) - Math.abs(a.currentValue));
    setHoldings(display);
    setTotalInvested(invested);
    setTotalCurrent(current);
  }, [user]);

  useFocusEffect(useCallback(() => {
    loadPortfolio();
  }, [loadPortfolio]));

  const onRefresh = async () => {
    setRefreshing(true);
    await loadPortfolio();
    setRefreshing(false);
  };

  const totalPnL = totalCurrent - totalInvested;
  const totalPnLPercent = totalInvested > 0 ? (totalPnL / totalInvested) * 100 : 0;
  const isProfit = totalPnL >= 0;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + (Platform.OS === 'web' ? 67 : 12) }]}>
        <Text style={[styles.title, { color: colors.text }]}>Portfolio</Text>
      </View>

      {holdings.length > 0 && (
        <View style={[styles.summaryCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.summaryRow}>
            <View>
              <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Current Value</Text>
              <Text style={[styles.summaryValue, { color: colors.text }]}>{formatCurrency(totalCurrent)}</Text>
            </View>
            <View style={styles.summaryRight}>
              <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Total P&L</Text>
              <Text style={[styles.summaryPnL, { color: isProfit ? colors.profit : colors.loss }]}>
                {isProfit ? '+' : ''}{formatCurrency(totalPnL)} ({Math.abs(totalPnLPercent).toFixed(2)}%)
              </Text>
            </View>
          </View>
        </View>
      )}

      <FlatList
        data={holdings}
        keyExtractor={item => item.symbol}
        renderItem={({ item }) => <HoldingCard item={item} colors={colors} />}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100 + (Platform.OS === 'web' ? 34 : 0) }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.tint} />}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="briefcase-outline" size={56} color={colors.textMuted} />
            <Text style={[styles.emptyTitle, { color: colors.text }]}>No holdings yet</Text>
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>Buy stocks to start building your portfolio</Text>
            <Pressable
              style={({ pressed }) => [styles.browseButton, { backgroundColor: colors.tint }, pressed && { opacity: 0.85 }]}
              onPress={() => router.push('/(tabs)/stocks')}
            >
              <Text style={styles.browseButtonText}>Browse Stocks</Text>
            </Pressable>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, marginBottom: 16 },
  title: { fontFamily: 'Inter_700Bold', fontSize: 26 },
  summaryCard: { marginHorizontal: 20, borderRadius: 16, padding: 16, marginBottom: 16, borderWidth: 1 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between' },
  summaryRight: { alignItems: 'flex-end' },
  summaryLabel: { fontFamily: 'Inter_400Regular', fontSize: 12, marginBottom: 4 },
  summaryValue: { fontFamily: 'Inter_700Bold', fontSize: 20 },
  summaryPnL: { fontFamily: 'Inter_600SemiBold', fontSize: 16 },
  card: { borderRadius: 16, padding: 16, marginBottom: 10, borderWidth: 1 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  cardLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  symbolBg: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  symbolLetter: { fontFamily: 'Inter_700Bold', fontSize: 16 },
  symbolText: { fontFamily: 'Inter_600SemiBold', fontSize: 15 },
  stockNameText: { fontFamily: 'Inter_400Regular', fontSize: 12 },
  pnlBadge: { flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  pnlBadgeText: { fontFamily: 'Inter_600SemiBold', fontSize: 12 },
  cardDetails: { flexDirection: 'row', justifyContent: 'space-between' },
  detailItem: { alignItems: 'center' },
  detailLabel: { fontFamily: 'Inter_400Regular', fontSize: 11, marginBottom: 4 },
  detailValue: { fontFamily: 'Inter_600SemiBold', fontSize: 13 },
  empty: { alignItems: 'center', justifyContent: 'center', paddingTop: 80, gap: 8 },
  emptyTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 18, marginTop: 8 },
  emptyText: { fontFamily: 'Inter_400Regular', fontSize: 14 },
  browseButton: { marginTop: 16, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12 },
  browseButtonText: { fontFamily: 'Inter_600SemiBold', fontSize: 14, color: '#fff' },
});
