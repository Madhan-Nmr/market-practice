import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/lib/auth-context';
import { useSettings } from '@/lib/settings-context';
import { getTransactions, Transaction } from '@/lib/storage';
import { formatCurrency } from '@/lib/stock-data';
import { ThemeColors } from '@/constants/colors';

function TransactionItem({ item, colors }: { item: Transaction; colors: ThemeColors }) {
  const isBuy = item.type === 'buy';
  const date = new Date(item.timestamp);
  const formattedDate = date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  const formattedTime = date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

  return (
    <View style={[styles.txItem, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={styles.txLeft}>
        <View style={[styles.txIcon, { backgroundColor: isBuy ? 'rgba(0,214,143,0.12)' : 'rgba(255,71,87,0.12)' }]}>
          <Ionicons
            name={isBuy ? 'arrow-down' : 'arrow-up'}
            size={18}
            color={isBuy ? colors.buy : colors.sell}
          />
        </View>
        <View>
          <Text style={[styles.txSymbol, { color: colors.text }]}>{item.symbol}</Text>
          <Text style={[styles.txDate, { color: colors.textMuted }]}>{formattedDate} {formattedTime}</Text>
        </View>
      </View>
      <View style={styles.txRight}>
        <View style={[styles.typeBadge, { backgroundColor: isBuy ? 'rgba(0,214,143,0.12)' : 'rgba(255,71,87,0.12)' }]}>
          <Text style={[styles.typeText, { color: isBuy ? colors.buy : colors.sell }]}>
            {isBuy ? 'BUY' : 'SELL'}
          </Text>
        </View>
        <Text style={[styles.txQty, { color: colors.textSecondary }]}>{item.quantity} x {formatCurrency(item.price)}</Text>
        <Text style={[styles.txTotal, { color: isBuy ? colors.loss : colors.profit }]}>
          {isBuy ? '-' : '+'}{formatCurrency(item.total)}
        </Text>
      </View>
    </View>
  );
}

export default function HistoryScreen() {
  const { user } = useAuth();
  const { colors } = useSettings();
  const insets = useSafeAreaInsets();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadTransactions = useCallback(async () => {
    if (!user) return;
    const txs = await getTransactions(user.id);
    setTransactions(txs);
  }, [user]);

  useFocusEffect(useCallback(() => {
    loadTransactions();
  }, [loadTransactions]));

  const onRefresh = async () => {
    setRefreshing(true);
    await loadTransactions();
    setRefreshing(false);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + (Platform.OS === 'web' ? 67 : 12) }]}>
        <Text style={[styles.title, { color: colors.text }]}>Transaction History</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{transactions.length} transactions</Text>
      </View>

      <FlatList
        data={transactions}
        keyExtractor={item => item.id}
        renderItem={({ item }) => <TransactionItem item={item} colors={colors} />}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100 + (Platform.OS === 'web' ? 34 : 0) }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.tint} />}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="receipt-outline" size={56} color={colors.textMuted} />
            <Text style={[styles.emptyTitle, { color: colors.text }]}>No transactions yet</Text>
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>Your buy and sell history will appear here</Text>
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
  subtitle: { fontFamily: 'Inter_400Regular', fontSize: 14, marginTop: 2 },
  txItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderRadius: 14, padding: 14, marginBottom: 8, borderWidth: 1 },
  txLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  txIcon: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  txSymbol: { fontFamily: 'Inter_600SemiBold', fontSize: 15 },
  txDate: { fontFamily: 'Inter_400Regular', fontSize: 11, marginTop: 2 },
  txRight: { alignItems: 'flex-end', gap: 3 },
  typeBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4 },
  typeText: { fontFamily: 'Inter_700Bold', fontSize: 10 },
  txQty: { fontFamily: 'Inter_400Regular', fontSize: 12 },
  txTotal: { fontFamily: 'Inter_600SemiBold', fontSize: 14 },
  empty: { alignItems: 'center', justifyContent: 'center', paddingTop: 80, gap: 8 },
  emptyTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 18, marginTop: 8 },
  emptyText: { fontFamily: 'Inter_400Regular', fontSize: 14 },
});
