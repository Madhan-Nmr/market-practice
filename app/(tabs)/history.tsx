import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Colors from '@/constants/colors';
import { useAuth } from '@/lib/auth-context';
import { getTransactions, Transaction } from '@/lib/storage';
import { formatCurrency } from '@/lib/stock-data';

function TransactionItem({ item }: { item: Transaction }) {
  const isBuy = item.type === 'buy';
  const date = new Date(item.timestamp);
  const formattedDate = date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  const formattedTime = date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

  return (
    <View style={styles.txItem}>
      <View style={styles.txLeft}>
        <View style={[styles.txIcon, { backgroundColor: isBuy ? 'rgba(0,214,143,0.12)' : 'rgba(255,71,87,0.12)' }]}>
          <Ionicons
            name={isBuy ? 'arrow-down' : 'arrow-up'}
            size={18}
            color={isBuy ? Colors.dark.buy : Colors.dark.sell}
          />
        </View>
        <View>
          <Text style={styles.txSymbol}>{item.symbol}</Text>
          <Text style={styles.txDate}>{formattedDate} {formattedTime}</Text>
        </View>
      </View>
      <View style={styles.txRight}>
        <View style={[styles.typeBadge, { backgroundColor: isBuy ? 'rgba(0,214,143,0.12)' : 'rgba(255,71,87,0.12)' }]}>
          <Text style={[styles.typeText, { color: isBuy ? Colors.dark.buy : Colors.dark.sell }]}>
            {isBuy ? 'BUY' : 'SELL'}
          </Text>
        </View>
        <Text style={styles.txQty}>{item.quantity} x {formatCurrency(item.price)}</Text>
        <Text style={[styles.txTotal, { color: isBuy ? Colors.dark.loss : Colors.dark.profit }]}>
          {isBuy ? '-' : '+'}{formatCurrency(item.total)}
        </Text>
      </View>
    </View>
  );
}

export default function HistoryScreen() {
  const { user } = useAuth();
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
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + (Platform.OS === 'web' ? 67 : 12) }]}>
        <Text style={styles.title}>Transaction History</Text>
        <Text style={styles.subtitle}>{transactions.length} transactions</Text>
      </View>

      <FlatList
        data={transactions}
        keyExtractor={item => item.id}
        renderItem={({ item }) => <TransactionItem item={item} />}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100 + (Platform.OS === 'web' ? 34 : 0) }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.dark.tint} />}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="receipt-outline" size={56} color={Colors.dark.textMuted} />
            <Text style={styles.emptyTitle}>No transactions yet</Text>
            <Text style={styles.emptyText}>Your buy and sell history will appear here</Text>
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
  subtitle: { fontFamily: 'Inter_400Regular', fontSize: 14, color: Colors.dark.textSecondary, marginTop: 2 },
  txItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: Colors.dark.card, borderRadius: 14, padding: 14, marginBottom: 8, borderWidth: 1, borderColor: Colors.dark.border },
  txLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  txIcon: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  txSymbol: { fontFamily: 'Inter_600SemiBold', fontSize: 15, color: Colors.dark.text },
  txDate: { fontFamily: 'Inter_400Regular', fontSize: 11, color: Colors.dark.textMuted, marginTop: 2 },
  txRight: { alignItems: 'flex-end', gap: 3 },
  typeBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4 },
  typeText: { fontFamily: 'Inter_700Bold', fontSize: 10 },
  txQty: { fontFamily: 'Inter_400Regular', fontSize: 12, color: Colors.dark.textSecondary },
  txTotal: { fontFamily: 'Inter_600SemiBold', fontSize: 14 },
  empty: { alignItems: 'center', justifyContent: 'center', paddingTop: 80, gap: 8 },
  emptyTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 18, color: Colors.dark.text, marginTop: 8 },
  emptyText: { fontFamily: 'Inter_400Regular', fontSize: 14, color: Colors.dark.textSecondary },
});
