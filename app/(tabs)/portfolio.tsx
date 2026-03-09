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
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: colors.card, borderColor: colors.border },
        pressed && { opacity: 0.8 },
      ]}
      onPress={() =>
        router.push({ pathname: '/stock/[symbol]', params: { symbol: item.symbol } })
      }
    >
      <View style={styles.cardTop}>
        <Text style={[styles.symbolText, { color: colors.text }]}>
          {item.symbol}
        </Text>
        <Text style={{ color: isProfit ? colors.profit : colors.loss }}>
          {isProfit ? '+' : ''}
          {formatCurrency(item.pnl)} ({Math.abs(item.pnlPercent).toFixed(2)}%)
        </Text>
      </View>

      <View style={styles.cardDetails}>
        <Text style={{ color: colors.textSecondary }}>
          Qty: {item.quantity}
        </Text>
        <Text style={{ color: colors.textSecondary }}>
          Avg: {formatCurrency(item.avgPrice)}
        </Text>
        <Text style={{ color: colors.textSecondary }}>
          Current: {formatCurrency(item.currentPrice)}
        </Text>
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

    const display = await Promise.all(
      items.map(async (item) => {
        const { price, changePercent } = await getStockPrice(item.symbol);

        const currentValue = price * item.quantity;
        const investedValue = item.avgPrice * item.quantity;
        const pnl = currentValue - investedValue;
        const pnlPercent =
          investedValue > 0 ? (pnl / investedValue) * 100 : 0;

        invested += investedValue;
        current += currentValue;

        return {
          ...item,
          currentPrice: price,
          currentValue,
          investedValue,
          pnl,
          pnlPercent,
          changePercent,
        };
      })
    );

    setHoldings(display);
    setTotalInvested(invested);
    setTotalCurrent(current);
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      loadPortfolio();
    }, [loadPortfolio])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadPortfolio();
    setRefreshing(false);
  };

  const totalPnL = totalCurrent - totalInvested;
  const totalPnLPercent =
    totalInvested > 0 ? (totalPnL / totalInvested) * 100 : 0;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          { paddingTop: insets.top + (Platform.OS === 'web' ? 67 : 12) },
        ]}
      >
        <Text style={[styles.title, { color: colors.text }]}>
          Portfolio
        </Text>
        <Text style={{ color: totalPnL >= 0 ? colors.profit : colors.loss }}>
          {totalPnL >= 0 ? '+' : ''}
          {formatCurrency(totalPnL)} ({Math.abs(totalPnLPercent).toFixed(2)}%)
        </Text>
      </View>

      <FlatList
        data={holdings}
        keyExtractor={(item) => item.symbol}
        renderItem={({ item }) => (
          <HoldingCard item={item} colors={colors} />
        )}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.tint}
          />
        }
        contentContainerStyle={{ padding: 20 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, marginBottom: 16 },
  title: { fontSize: 24, fontWeight: 'bold' },
  card: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  symbolText: {
    fontWeight: 'bold',
    fontSize: 16,
  },
  cardDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
});