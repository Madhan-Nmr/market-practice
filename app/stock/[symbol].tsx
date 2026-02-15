import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, Pressable, TextInput, Alert, ScrollView, Platform, KeyboardAvoidingView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, useLocalSearchParams, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { useAuth } from '@/lib/auth-context';
import { useSettings } from '@/lib/settings-context';
import { NSE_STOCKS, getStockPrice, formatCurrency } from '@/lib/stock-data';
import { buyStock, sellStock, getPortfolio, PortfolioItem } from '@/lib/storage';

export default function StockDetailScreen() {
  const { symbol } = useLocalSearchParams<{ symbol: string }>();
  const { user, refreshUser } = useAuth();
  const { colors } = useSettings();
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
      <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
        <Text style={[styles.errorText, { color: colors.textMuted }]}>Stock not found</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.background }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 40 + (Platform.OS === 'web' ? 34 : 0) }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.topSection, { paddingTop: insets.top + (Platform.OS === 'web' ? 67 : 8) }]}>
          <Pressable style={styles.backBtn} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </Pressable>

          <View style={styles.stockHeader}>
            <View style={[styles.symbolBadge, { backgroundColor: isPositive ? 'rgba(0,214,143,0.12)' : 'rgba(255,71,87,0.12)' }]}>
              <Text style={[styles.symbolBadgeText, { color: isPositive ? colors.profit : colors.loss }]}>{stock.symbol.charAt(0)}</Text>
            </View>
            <Text style={[styles.stockSymbol, { color: colors.text }]}>{stock.symbol}</Text>
            <Text style={[styles.stockName, { color: colors.textSecondary }]}>{stock.name}</Text>
            <View style={[styles.sectorBadge, { backgroundColor: colors.surfaceElevated }]}>
              <Text style={[styles.sectorText, { color: colors.textSecondary }]}>{stock.sector}</Text>
            </View>
          </View>

          <View style={styles.priceSection}>
            <Text style={[styles.currentPrice, { color: colors.text }]}>{formatCurrency(priceData.price)}</Text>
            <View style={[styles.changePill, { backgroundColor: isPositive ? 'rgba(0,214,143,0.15)' : 'rgba(255,71,87,0.15)' }]}>
              <Ionicons
                name={isPositive ? 'arrow-up' : 'arrow-down'}
                size={14}
                color={isPositive ? colors.profit : colors.loss}
              />
              <Text style={[styles.changeValue, { color: isPositive ? colors.profit : colors.loss }]}>
                {formatCurrency(Math.abs(priceData.change))} ({Math.abs(priceData.changePercent).toFixed(2)}%)
              </Text>
            </View>
          </View>
        </View>

        {holding && (
          <View style={[styles.holdingInfo, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.holdingSectionTitle, { color: colors.text }]}>Your Position</Text>
            <View style={styles.holdingGrid}>
              <View style={[styles.holdingItem, { backgroundColor: colors.surfaceElevated }]}>
                <Text style={[styles.holdingLabel, { color: colors.textMuted }]}>Shares</Text>
                <Text style={[styles.holdingValue, { color: colors.text }]}>{holding.quantity}</Text>
              </View>
              <View style={[styles.holdingItem, { backgroundColor: colors.surfaceElevated }]}>
                <Text style={[styles.holdingLabel, { color: colors.textMuted }]}>Avg Price</Text>
                <Text style={[styles.holdingValue, { color: colors.text }]}>{formatCurrency(holding.avgPrice)}</Text>
              </View>
              <View style={[styles.holdingItem, { backgroundColor: colors.surfaceElevated }]}>
                <Text style={[styles.holdingLabel, { color: colors.textMuted }]}>Invested</Text>
                <Text style={[styles.holdingValue, { color: colors.text }]}>{formatCurrency(holding.avgPrice * holding.quantity)}</Text>
              </View>
              <View style={[styles.holdingItem, { backgroundColor: colors.surfaceElevated }]}>
                <Text style={[styles.holdingLabel, { color: colors.textMuted }]}>Current</Text>
                <Text style={[styles.holdingValue, { color: colors.text }]}>{formatCurrency(priceData.price * holding.quantity)}</Text>
              </View>
            </View>
            {(() => {
              const pnl = (priceData.price - holding.avgPrice) * holding.quantity;
              const pnlP = holding.avgPrice > 0 ? ((priceData.price - holding.avgPrice) / holding.avgPrice) * 100 : 0;
              return (
                <View style={[styles.holdingPnLRow, { backgroundColor: pnl >= 0 ? 'rgba(0,214,143,0.08)' : 'rgba(255,71,87,0.08)' }]}>
                  <Text style={[styles.holdingPnLText, { color: pnl >= 0 ? colors.profit : colors.loss }]}>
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
              style={[styles.tab, { backgroundColor: colors.surfaceElevated }, activeTab === 'buy' && styles.tabActiveBuy]}
              onPress={() => setActiveTab('buy')}
            >
              <Text style={[styles.tabText, { color: colors.textSecondary }, activeTab === 'buy' && { color: colors.buy }]}>Buy</Text>
            </Pressable>
            <Pressable
              style={[styles.tab, { backgroundColor: colors.surfaceElevated }, activeTab === 'sell' && styles.tabActiveSell]}
              onPress={() => setActiveTab('sell')}
            >
              <Text style={[styles.tabText, { color: colors.textSecondary }, activeTab === 'sell' && { color: colors.sell }]}>Sell</Text>
            </Pressable>
          </View>

          <View style={styles.inputSection}>
            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Quantity</Text>
            <View style={styles.qtyRow}>
              <Pressable
                style={[styles.qtyBtn, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}
                onPress={() => {
                  const val = Math.max(0, (parseInt(quantity) || 0) - 1);
                  setQuantity(val > 0 ? val.toString() : '');
                }}
              >
                <Ionicons name="remove" size={20} color={colors.text} />
              </Pressable>
              <TextInput
                style={[styles.qtyInput, { backgroundColor: colors.inputBg, borderColor: colors.inputBorder, color: colors.text }]}
                value={quantity}
                onChangeText={t => setQuantity(t.replace(/[^0-9]/g, ''))}
                placeholder="0"
                placeholderTextColor={colors.textMuted}
                keyboardType="numeric"
                textAlign="center"
              />
              <Pressable
                style={[styles.qtyBtn, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}
                onPress={() => setQuantity(((parseInt(quantity) || 0) + 1).toString())}
              >
                <Ionicons name="add" size={20} color={colors.text} />
              </Pressable>
            </View>
          </View>

          <View style={[styles.orderSummary, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.summaryRow}>
              <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Price per share</Text>
              <Text style={[styles.summaryValue, { color: colors.text }]}>{formatCurrency(priceData.price)}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Quantity</Text>
              <Text style={[styles.summaryValue, { color: colors.text }]}>{parseInt(quantity) || 0}</Text>
            </View>
            <View style={[styles.summaryRow, styles.summaryTotal, { borderTopColor: colors.border }]}>
              <Text style={[styles.totalLabel, { color: colors.text }]}>Total</Text>
              <Text style={[styles.totalValue, { color: colors.text }]}>{formatCurrency(totalCost)}</Text>
            </View>
            {activeTab === 'buy' && user && (
              <View style={styles.summaryRow}>
                <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Available balance</Text>
                <Text style={[styles.summaryValue, { color: colors.text }]}>{formatCurrency(user.balance)}</Text>
              </View>
            )}
            {activeTab === 'sell' && holding && (
              <View style={styles.summaryRow}>
                <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Available shares</Text>
                <Text style={[styles.summaryValue, { color: colors.text }]}>{holding.quantity}</Text>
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
  container: { flex: 1 },
  errorText: { fontFamily: 'Inter_500Medium', fontSize: 16, textAlign: 'center', marginTop: 40 },
  topSection: { paddingHorizontal: 20, paddingBottom: 24 },
  backBtn: { width: 44, height: 44, justifyContent: 'center', marginBottom: 8 },
  stockHeader: { alignItems: 'center', marginBottom: 24 },
  symbolBadge: { width: 56, height: 56, borderRadius: 16, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  symbolBadgeText: { fontFamily: 'Inter_700Bold', fontSize: 24 },
  stockSymbol: { fontFamily: 'Inter_700Bold', fontSize: 22, marginBottom: 4 },
  stockName: { fontFamily: 'Inter_400Regular', fontSize: 14, marginBottom: 8 },
  sectorBadge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 8 },
  sectorText: { fontFamily: 'Inter_500Medium', fontSize: 12 },
  priceSection: { alignItems: 'center', gap: 8 },
  currentPrice: { fontFamily: 'Inter_700Bold', fontSize: 36 },
  changePill: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10 },
  changeValue: { fontFamily: 'Inter_600SemiBold', fontSize: 14 },
  holdingInfo: { marginHorizontal: 20, borderRadius: 16, padding: 16, marginBottom: 20, borderWidth: 1 },
  holdingSectionTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 15, marginBottom: 12 },
  holdingGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  holdingItem: { width: '48%' as any, borderRadius: 10, padding: 12 },
  holdingLabel: { fontFamily: 'Inter_400Regular', fontSize: 11, marginBottom: 4 },
  holdingValue: { fontFamily: 'Inter_600SemiBold', fontSize: 14 },
  holdingPnLRow: { marginTop: 10, padding: 10, borderRadius: 10, alignItems: 'center' },
  holdingPnLText: { fontFamily: 'Inter_600SemiBold', fontSize: 14 },
  tradeSection: { marginHorizontal: 20 },
  tabRow: { flexDirection: 'row', gap: 8, marginBottom: 20 },
  tab: { flex: 1, paddingVertical: 12, borderRadius: 12, alignItems: 'center' },
  tabActiveBuy: { backgroundColor: 'rgba(0,214,143,0.15)', borderWidth: 1, borderColor: '#00D68F' },
  tabActiveSell: { backgroundColor: 'rgba(255,71,87,0.15)', borderWidth: 1, borderColor: '#FF4757' },
  tabText: { fontFamily: 'Inter_600SemiBold', fontSize: 15 },
  inputSection: { marginBottom: 20 },
  inputLabel: { fontFamily: 'Inter_500Medium', fontSize: 14, marginBottom: 8 },
  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  qtyBtn: { width: 48, height: 48, borderRadius: 14, justifyContent: 'center', alignItems: 'center', borderWidth: 1 },
  qtyInput: { flex: 1, height: 48, borderRadius: 14, borderWidth: 1, fontFamily: 'Inter_600SemiBold', fontSize: 20 },
  orderSummary: { borderRadius: 16, padding: 16, marginBottom: 20, borderWidth: 1 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8 },
  summaryLabel: { fontFamily: 'Inter_400Regular', fontSize: 14 },
  summaryValue: { fontFamily: 'Inter_500Medium', fontSize: 14 },
  summaryTotal: { borderTopWidth: 1, marginTop: 4, paddingTop: 12 },
  totalLabel: { fontFamily: 'Inter_600SemiBold', fontSize: 16 },
  totalValue: { fontFamily: 'Inter_700Bold', fontSize: 16 },
  tradeBtn: { borderRadius: 14, overflow: 'hidden' },
  tradeBtnGradient: { paddingVertical: 16, alignItems: 'center', borderRadius: 14 },
  tradeBtnText: { fontFamily: 'Inter_600SemiBold', fontSize: 16, color: '#fff' },
});
