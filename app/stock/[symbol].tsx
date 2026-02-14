import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, Pressable, TextInput, Alert, ScrollView, Platform, KeyboardAvoidingView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, useLocalSearchParams, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/colors';
import { useAuth } from '@/lib/auth-context';
import { NSE_STOCKS, getStockPrice, formatCurrency } from '@/lib/stock-data';
import { buyStock, sellStock, getPortfolio, PortfolioItem } from '@/lib/storage';

export default function StockDetailScreen() {
  const { symbol } = useLocalSearchParams<{ symbol: string }>();
  const { user, refreshUser } = useAuth();
  const insets = useSafeAreaInsets();

  const stock = NSE_STOCKS.find(s => s.symbol === symbol);
  const [quantity, setQuantity] = useState('');
  const [activeTab, setActiveTab] = useState<'buy' | 'sell'>('buy');
  const [loading, setLoading] = useState(false);
  const [priceData, setPriceData] = useState({ price: 0, change: 0, changePercent: 0 });
  const [holding, setHolding] = useState<PortfolioItem | null>(null);

  const loadData = useCallback(() => {
    if (!symbol) return;
    setPriceData(getStockPrice(symbol));
  }, [symbol]);

  const loadHolding = useCallback(async () => {
    if (!user || !symbol) return;
    const items = await getPortfolio(user.id);
    setHolding(items.find(p => p.symbol === symbol) || null);
  }, [user, symbol]);

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 15000);
    return () => clearInterval(interval);
  }, [loadData]);

  useFocusEffect(useCallback(() => {
    loadHolding();
  }, [loadHolding]));

  const totalCost = priceData.price * (parseInt(quantity) || 0);
  const isPositive = priceData.changePercent >= 0;

  const handleTrade = async () => {
    const qty = parseInt(quantity);
    if (!qty || qty <= 0) {
      Alert.alert('Error', 'Please enter a valid quantity');
      return;
    }
    if (!user || !stock) return;

    setLoading(true);
    try {
      if (activeTab === 'buy') {
        if (totalCost > (user.balance || 0)) {
          Alert.alert('Insufficient Balance', `You need ${formatCurrency(totalCost)} but have only ${formatCurrency(user.balance)}`);
          setLoading(false);
          return;
        }
        await buyStock(user.id, stock.symbol, stock.name, qty, priceData.price);
        if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        Alert.alert('Order Placed', `Bought ${qty} shares of ${stock.symbol} at ${formatCurrency(priceData.price)}`);
      } else {
        await sellStock(user.id, stock.symbol, stock.name, qty, priceData.price);
        if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        Alert.alert('Order Placed', `Sold ${qty} shares of ${stock.symbol} at ${formatCurrency(priceData.price)}`);
      }
      setQuantity('');
      await refreshUser();
      await loadHolding();
    } catch (err: any) {
      Alert.alert('Trade Failed', err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  if (!stock) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <Text style={styles.errorText}>Stock not found</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: Colors.dark.background }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 40 + (Platform.OS === 'web' ? 34 : 0) }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.topSection, { paddingTop: insets.top + (Platform.OS === 'web' ? 67 : 8) }]}>
          <Pressable style={styles.backBtn} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color={Colors.dark.text} />
          </Pressable>

          <View style={styles.stockHeader}>
            <View style={[styles.symbolBadge, { backgroundColor: isPositive ? 'rgba(0,214,143,0.12)' : 'rgba(255,71,87,0.12)' }]}>
              <Text style={[styles.symbolBadgeText, { color: isPositive ? Colors.dark.profit : Colors.dark.loss }]}>{stock.symbol.charAt(0)}</Text>
            </View>
            <Text style={styles.stockSymbol}>{stock.symbol}</Text>
            <Text style={styles.stockName}>{stock.name}</Text>
            <View style={styles.sectorBadge}>
              <Text style={styles.sectorText}>{stock.sector}</Text>
            </View>
          </View>

          <View style={styles.priceSection}>
            <Text style={styles.currentPrice}>{formatCurrency(priceData.price)}</Text>
            <View style={[styles.changePill, { backgroundColor: isPositive ? 'rgba(0,214,143,0.15)' : 'rgba(255,71,87,0.15)' }]}>
              <Ionicons
                name={isPositive ? 'arrow-up' : 'arrow-down'}
                size={14}
                color={isPositive ? Colors.dark.profit : Colors.dark.loss}
              />
              <Text style={[styles.changeValue, { color: isPositive ? Colors.dark.profit : Colors.dark.loss }]}>
                {formatCurrency(Math.abs(priceData.change))} ({Math.abs(priceData.changePercent).toFixed(2)}%)
              </Text>
            </View>
          </View>
        </View>

        {holding && (
          <View style={styles.holdingInfo}>
            <Text style={styles.holdingSectionTitle}>Your Position</Text>
            <View style={styles.holdingGrid}>
              <View style={styles.holdingItem}>
                <Text style={styles.holdingLabel}>Shares</Text>
                <Text style={styles.holdingValue}>{holding.quantity}</Text>
              </View>
              <View style={styles.holdingItem}>
                <Text style={styles.holdingLabel}>Avg Price</Text>
                <Text style={styles.holdingValue}>{formatCurrency(holding.avgPrice)}</Text>
              </View>
              <View style={styles.holdingItem}>
                <Text style={styles.holdingLabel}>Invested</Text>
                <Text style={styles.holdingValue}>{formatCurrency(holding.avgPrice * holding.quantity)}</Text>
              </View>
              <View style={styles.holdingItem}>
                <Text style={styles.holdingLabel}>Current</Text>
                <Text style={styles.holdingValue}>{formatCurrency(priceData.price * holding.quantity)}</Text>
              </View>
            </View>
            {(() => {
              const pnl = (priceData.price - holding.avgPrice) * holding.quantity;
              const pnlP = holding.avgPrice > 0 ? ((priceData.price - holding.avgPrice) / holding.avgPrice) * 100 : 0;
              return (
                <View style={[styles.holdingPnLRow, { backgroundColor: pnl >= 0 ? 'rgba(0,214,143,0.08)' : 'rgba(255,71,87,0.08)' }]}>
                  <Text style={[styles.holdingPnLText, { color: pnl >= 0 ? Colors.dark.profit : Colors.dark.loss }]}>
                    P&L: {pnl >= 0 ? '+' : ''}{formatCurrency(pnl)} ({Math.abs(pnlP).toFixed(2)}%)
                  </Text>
                </View>
              );
            })()}
          </View>
        )}

        <View style={styles.tradeSection}>
          <View style={styles.tabRow}>
            <Pressable
              style={[styles.tab, activeTab === 'buy' && styles.tabActiveBuy]}
              onPress={() => setActiveTab('buy')}
            >
              <Text style={[styles.tabText, activeTab === 'buy' && { color: Colors.dark.buy }]}>Buy</Text>
            </Pressable>
            <Pressable
              style={[styles.tab, activeTab === 'sell' && styles.tabActiveSell]}
              onPress={() => setActiveTab('sell')}
            >
              <Text style={[styles.tabText, activeTab === 'sell' && { color: Colors.dark.sell }]}>Sell</Text>
            </Pressable>
          </View>

          <View style={styles.inputSection}>
            <Text style={styles.inputLabel}>Quantity</Text>
            <View style={styles.qtyRow}>
              <Pressable
                style={styles.qtyBtn}
                onPress={() => {
                  const val = Math.max(0, (parseInt(quantity) || 0) - 1);
                  setQuantity(val > 0 ? val.toString() : '');
                }}
              >
                <Ionicons name="remove" size={20} color={Colors.dark.text} />
              </Pressable>
              <TextInput
                style={styles.qtyInput}
                value={quantity}
                onChangeText={t => setQuantity(t.replace(/[^0-9]/g, ''))}
                placeholder="0"
                placeholderTextColor={Colors.dark.textMuted}
                keyboardType="numeric"
                textAlign="center"
              />
              <Pressable
                style={styles.qtyBtn}
                onPress={() => setQuantity(((parseInt(quantity) || 0) + 1).toString())}
              >
                <Ionicons name="add" size={20} color={Colors.dark.text} />
              </Pressable>
            </View>
          </View>

          <View style={styles.orderSummary}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Price per share</Text>
              <Text style={styles.summaryValue}>{formatCurrency(priceData.price)}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Quantity</Text>
              <Text style={styles.summaryValue}>{parseInt(quantity) || 0}</Text>
            </View>
            <View style={[styles.summaryRow, styles.summaryTotal]}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>{formatCurrency(totalCost)}</Text>
            </View>
            {activeTab === 'buy' && user && (
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Available balance</Text>
                <Text style={styles.summaryValue}>{formatCurrency(user.balance)}</Text>
              </View>
            )}
            {activeTab === 'sell' && holding && (
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Available shares</Text>
                <Text style={styles.summaryValue}>{holding.quantity}</Text>
              </View>
            )}
          </View>

          <Pressable
            style={({ pressed }) => [styles.tradeBtn, pressed && { opacity: 0.85 }, loading && { opacity: 0.6 }]}
            onPress={handleTrade}
            disabled={loading}
          >
            <LinearGradient
              colors={activeTab === 'buy' ? ['#00D68F', '#00B377'] : ['#FF4757', '#E03E4E']}
              style={styles.tradeBtnGradient}
            >
              <Text style={styles.tradeBtnText}>
                {loading ? 'Processing...' : activeTab === 'buy' ? `Buy ${stock.symbol}` : `Sell ${stock.symbol}`}
              </Text>
            </LinearGradient>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.dark.background },
  errorText: { fontFamily: 'Inter_500Medium', fontSize: 16, color: Colors.dark.textMuted, textAlign: 'center', marginTop: 40 },
  topSection: { paddingHorizontal: 20, paddingBottom: 24 },
  backBtn: { width: 44, height: 44, justifyContent: 'center', marginBottom: 8 },
  stockHeader: { alignItems: 'center', marginBottom: 24 },
  symbolBadge: { width: 56, height: 56, borderRadius: 16, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  symbolBadgeText: { fontFamily: 'Inter_700Bold', fontSize: 24 },
  stockSymbol: { fontFamily: 'Inter_700Bold', fontSize: 22, color: Colors.dark.text, marginBottom: 4 },
  stockName: { fontFamily: 'Inter_400Regular', fontSize: 14, color: Colors.dark.textSecondary, marginBottom: 8 },
  sectorBadge: { backgroundColor: Colors.dark.surfaceElevated, paddingHorizontal: 12, paddingVertical: 4, borderRadius: 8 },
  sectorText: { fontFamily: 'Inter_500Medium', fontSize: 12, color: Colors.dark.textSecondary },
  priceSection: { alignItems: 'center', gap: 8 },
  currentPrice: { fontFamily: 'Inter_700Bold', fontSize: 36, color: Colors.dark.text },
  changePill: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10 },
  changeValue: { fontFamily: 'Inter_600SemiBold', fontSize: 14 },
  holdingInfo: { marginHorizontal: 20, backgroundColor: Colors.dark.card, borderRadius: 16, padding: 16, marginBottom: 20, borderWidth: 1, borderColor: Colors.dark.border },
  holdingSectionTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 15, color: Colors.dark.text, marginBottom: 12 },
  holdingGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  holdingItem: { width: '48%' as any, backgroundColor: Colors.dark.surfaceElevated, borderRadius: 10, padding: 12 },
  holdingLabel: { fontFamily: 'Inter_400Regular', fontSize: 11, color: Colors.dark.textMuted, marginBottom: 4 },
  holdingValue: { fontFamily: 'Inter_600SemiBold', fontSize: 14, color: Colors.dark.text },
  holdingPnLRow: { marginTop: 10, padding: 10, borderRadius: 10, alignItems: 'center' },
  holdingPnLText: { fontFamily: 'Inter_600SemiBold', fontSize: 14 },
  tradeSection: { marginHorizontal: 20 },
  tabRow: { flexDirection: 'row', gap: 8, marginBottom: 20 },
  tab: { flex: 1, paddingVertical: 12, borderRadius: 12, backgroundColor: Colors.dark.surfaceElevated, alignItems: 'center' },
  tabActiveBuy: { backgroundColor: 'rgba(0,214,143,0.15)', borderWidth: 1, borderColor: Colors.dark.buy },
  tabActiveSell: { backgroundColor: 'rgba(255,71,87,0.15)', borderWidth: 1, borderColor: Colors.dark.sell },
  tabText: { fontFamily: 'Inter_600SemiBold', fontSize: 15, color: Colors.dark.textSecondary },
  inputSection: { marginBottom: 20 },
  inputLabel: { fontFamily: 'Inter_500Medium', fontSize: 14, color: Colors.dark.textSecondary, marginBottom: 8 },
  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  qtyBtn: { width: 48, height: 48, borderRadius: 14, backgroundColor: Colors.dark.surfaceElevated, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: Colors.dark.border },
  qtyInput: { flex: 1, height: 48, backgroundColor: Colors.dark.inputBg, borderRadius: 14, borderWidth: 1, borderColor: Colors.dark.inputBorder, fontFamily: 'Inter_600SemiBold', fontSize: 20, color: Colors.dark.text },
  orderSummary: { backgroundColor: Colors.dark.card, borderRadius: 16, padding: 16, marginBottom: 20, borderWidth: 1, borderColor: Colors.dark.border },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8 },
  summaryLabel: { fontFamily: 'Inter_400Regular', fontSize: 14, color: Colors.dark.textSecondary },
  summaryValue: { fontFamily: 'Inter_500Medium', fontSize: 14, color: Colors.dark.text },
  summaryTotal: { borderTopWidth: 1, borderTopColor: Colors.dark.border, marginTop: 4, paddingTop: 12 },
  totalLabel: { fontFamily: 'Inter_600SemiBold', fontSize: 16, color: Colors.dark.text },
  totalValue: { fontFamily: 'Inter_700Bold', fontSize: 16, color: Colors.dark.text },
  tradeBtn: { borderRadius: 14, overflow: 'hidden' },
  tradeBtnGradient: { paddingVertical: 16, alignItems: 'center', borderRadius: 14 },
  tradeBtnText: { fontFamily: 'Inter_600SemiBold', fontSize: 16, color: '#fff' },
});
