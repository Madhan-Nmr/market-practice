import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable, RefreshControl, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Colors from '@/constants/colors';
import { useAuth } from '@/lib/auth-context';
import { getPortfolio, PortfolioItem } from '@/lib/storage';
import { getStockPrice, formatCurrency } from '@/lib/stock-data';

interface PortfolioDisplay extends PortfolioItem {
  currentPrice: number;
  currentValue: number;
  investedValue: number;
  pnl: number;
  pnlPercent: number;
  changePercent: number;
}

function HoldingCard({ item }: { item: PortfolioDisplay }) {
  const isProfit = item.pnl >= 0;

  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && { opacity: 0.8 }]}
      onPress={() => router.push({ pathname: '/stock/[symbol]', params: { symbol: item.symbol } })}
    >
      <View style={styles.cardTop}>
        <View style={styles.cardLeft}>
          <View style={[styles.symbolBg, { backgroundColor: isProfit ? 'rgba(0,214,143,0.10)' : 'rgba(255,71,87,0.10)' }]}>
            <Text style={[styles.symbolLetter, { color: isProfit ? Colors.dark.profit : Colors.dark.loss }]}>
              {item.symbol.charAt(0)}
            </Text>
          </View>
          <View>
            <Text style={styles.symbolText}>{item.symbol}</Text>
            <Text style={styles.stockNameText}>{item.stockName}</Text>
          </View>
        </View>
        <View style={[styles.pnlBadge, { backgroundColor: isProfit ? 'rgba(0,214,143,0.12)' : 'rgba(255,71,87,0.12)' }]}>
          <Ionicons name={isProfit ? 'arrow-up' : 'arrow-down'} size={10} color={isProfit ? Colors.dark.profit : Colors.dark.loss} />
          <Text style={[styles.pnlBadgeText, { color: isProfit ? Colors.dark.profit : Colors.dark.loss }]}>
            {Math.abs(item.pnlPercent).toFixed(2)}%
          </Text>
        </View>
      </View>

      <View style={styles.cardDetails}>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Qty</Text>
          <Text style={styles.detailValue}>{item.quantity}</Text>
        </View>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Avg Price</Text>
          <Text style={styles.detailValue}>{formatCurrency(item.avgPrice)}</Text>
        </View>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Current</Text>
          <Text style={styles.detailValue}>{formatCurrency(item.currentPrice)}</Text>
        </View>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>P&L</Text>
          <Text style={[styles.detailValue, { color: isProfit ? Colors.dark.profit : Colors.dark.loss }]}>
            {isProfit ? '+' : ''}{formatCurrency(item.pnl)}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

export default function PortfolioScreen() {
  const { user } = useAuth();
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
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + (Platform.OS === 'web' ? 67 : 12) }]}>
        <Text style={styles.title}>Portfolio</Text>
      </View>

      {holdings.length > 0 && (
        <View style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <View>
              <Text style={styles.summaryLabel}>Current Value</Text>
              <Text style={styles.summaryValue}>{formatCurrency(totalCurrent)}</Text>
            </View>
            <View style={styles.summaryRight}>
              <Text style={styles.summaryLabel}>Total P&L</Text>
              <Text style={[styles.summaryPnL, { color: isProfit ? Colors.dark.profit : Colors.dark.loss }]}>
                {isProfit ? '+' : ''}{formatCurrency(totalPnL)} ({Math.abs(totalPnLPercent).toFixed(2)}%)
              </Text>
            </View>
          </View>
        </View>
      )}

      <FlatList
        data={holdings}
        keyExtractor={item => item.symbol}
        renderItem={({ item }) => <HoldingCard item={item} />}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100 + (Platform.OS === 'web' ? 34 : 0) }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.dark.tint} />}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="briefcase-outline" size={56} color={Colors.dark.textMuted} />
            <Text style={styles.emptyTitle}>No holdings yet</Text>
            <Text style={styles.emptyText}>Buy stocks to start building your portfolio</Text>
            <Pressable
              style={({ pressed }) => [styles.browseButton, pressed && { opacity: 0.85 }]}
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
  container: { flex: 1, backgroundColor: Colors.dark.background },
  header: { paddingHorizontal: 20, marginBottom: 16 },
  title: { fontFamily: 'Inter_700Bold', fontSize: 26, color: Colors.dark.text },
  summaryCard: { marginHorizontal: 20, backgroundColor: Colors.dark.card, borderRadius: 16, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: Colors.dark.border },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between' },
  summaryRight: { alignItems: 'flex-end' },
  summaryLabel: { fontFamily: 'Inter_400Regular', fontSize: 12, color: Colors.dark.textSecondary, marginBottom: 4 },
  summaryValue: { fontFamily: 'Inter_700Bold', fontSize: 20, color: Colors.dark.text },
  summaryPnL: { fontFamily: 'Inter_600SemiBold', fontSize: 16 },
  card: { backgroundColor: Colors.dark.card, borderRadius: 16, padding: 16, marginBottom: 10, borderWidth: 1, borderColor: Colors.dark.border },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  cardLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  symbolBg: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  symbolLetter: { fontFamily: 'Inter_700Bold', fontSize: 16 },
  symbolText: { fontFamily: 'Inter_600SemiBold', fontSize: 15, color: Colors.dark.text },
  stockNameText: { fontFamily: 'Inter_400Regular', fontSize: 12, color: Colors.dark.textSecondary },
  pnlBadge: { flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  pnlBadgeText: { fontFamily: 'Inter_600SemiBold', fontSize: 12 },
  cardDetails: { flexDirection: 'row', justifyContent: 'space-between' },
  detailItem: { alignItems: 'center' },
  detailLabel: { fontFamily: 'Inter_400Regular', fontSize: 11, color: Colors.dark.textMuted, marginBottom: 4 },
  detailValue: { fontFamily: 'Inter_600SemiBold', fontSize: 13, color: Colors.dark.text },
  empty: { alignItems: 'center', justifyContent: 'center', paddingTop: 80, gap: 8 },
  emptyTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 18, color: Colors.dark.text, marginTop: 8 },
  emptyText: { fontFamily: 'Inter_400Regular', fontSize: 14, color: Colors.dark.textSecondary },
  browseButton: { marginTop: 16, backgroundColor: Colors.dark.tint, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12 },
  browseButtonText: { fontFamily: 'Inter_600SemiBold', fontSize: 14, color: '#fff' },
});
