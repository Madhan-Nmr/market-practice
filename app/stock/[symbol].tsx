import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  RefreshControl,
} from "react-native";
import { useLocalSearchParams, useFocusEffect, router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@/lib/auth-context";
import { useSettings } from "@/lib/settings-context";
import { getStockPrice, formatCurrency } from "@/lib/stock-data";
import { getPortfolio } from "@/lib/storage";

export default function StockDetailsScreen() {
  const { symbol } = useLocalSearchParams<{ symbol: string }>();
  const { user, refreshUser } = useAuth();
  const { colors } = useSettings();

  const [price, setPrice] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [holdingQty, setHoldingQty] = useState(0);
  const [avgPrice, setAvgPrice] = useState(0);
  const [intraday, setIntraday] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const loadHolding = useCallback(async () => {
    if (!user || !symbol) return;

    try {
      const { price } = await getStockPrice(symbol as string);
      setPrice(price);

      const portfolio = await getPortfolio(user.id);
      const holding = portfolio.find((p) => p.symbol === symbol);

      if (holding) {
        setHoldingQty(holding.quantity);
        setAvgPrice(holding.avgPrice);
      } else {
        setHoldingQty(0);
        setAvgPrice(0);
      }
    } catch (error) {
      console.log("Error loading holding:", error);
    }
  }, [user, symbol]);

  useFocusEffect(
    useCallback(() => {
      loadHolding();
    }, [loadHolding])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshUser();
    await loadHolding();
    setRefreshing(false);
  };

  const investedValue = avgPrice * holdingQty;
  const currentValue = price * holdingQty;
  const pnl = currentValue - investedValue;
  const pnlPercent = investedValue > 0 ? (pnl / investedValue) * 100 : 0;
  const isProfit = pnl >= 0;

  const increaseQty = () => setQuantity((q) => q + 1);
  const decreaseQty = () => setQuantity((q) => (q > 1 ? q - 1 : 1));

  const handleBuy = () => {
    router.push({
      pathname: "/trade",
      params: {
        symbol,
        price,
        quantity,
        type: "BUY",
        intraday,
      },
    });
  };

  const handleSell = () => {
    router.push({
      pathname: "/trade",
      params: {
        symbol,
        price,
        quantity,
        type: "SELL",
        intraday,
      },
    });
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={{ padding: 20 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.tint}
          />
        }
      >
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </Pressable>

        <Text style={[styles.symbol, { color: colors.text }]}>{symbol}</Text>

        <Text style={[styles.price, { color: colors.text }]}>
          {price > 0 ? formatCurrency(price) : "Loading price..."}
        </Text>

        {/* Holding Card */}

        <View
          style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={styles.row}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>
              Holdings
            </Text>
            <Text style={[styles.value, { color: colors.text }]}>
              {holdingQty}
            </Text>
          </View>

          <View style={styles.row}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>
              Avg Price
            </Text>
            <Text style={[styles.value, { color: colors.text }]}>
              {formatCurrency(avgPrice)}
            </Text>
          </View>

          <View style={styles.row}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>
              P&L
            </Text>
            <Text
              style={[
                styles.value,
                { color: isProfit ? colors.profit : colors.loss },
              ]}
            >
              {isProfit ? "+" : ""}
              {formatCurrency(pnl)} ({Math.abs(pnlPercent).toFixed(2)}%)
            </Text>
          </View>
        </View>

        {/* Quantity Selector */}

        <View style={styles.qtyContainer}>
          <Pressable
            style={[styles.qtyBtn, { backgroundColor: colors.card }]}
            onPress={decreaseQty}
          >
            <Text style={{ color: colors.text }}>-</Text>
          </Pressable>

          <Text style={[styles.qtyText, { color: colors.text }]}>
            {quantity}
          </Text>

          <Pressable
            style={[styles.qtyBtn, { backgroundColor: colors.card }]}
            onPress={increaseQty}
          >
            <Text style={{ color: colors.text }}>+</Text>
          </Pressable>
        </View>

        {/* Intraday Toggle */}

        <Pressable
          style={[
            styles.intradayBtn,
            {
              backgroundColor: intraday
                ? colors.tint
                : colors.card,
            },
          ]}
          onPress={() => setIntraday(!intraday)}
        >
          <Text style={{ color: intraday ? "#fff" : colors.text }}>
            {intraday ? "INTRADAY" : "DELIVERY"}
          </Text>
        </Pressable>
      </ScrollView>

      {/* BUY / SELL Buttons */}

      <View style={styles.tradeBar}>
        <Pressable
          style={[styles.sellBtn, { backgroundColor: colors.loss }]}
          onPress={handleSell}
        >
          <Text style={styles.tradeText}>SELL</Text>
        </Pressable>

        <Pressable
          style={[styles.buyBtn, { backgroundColor: colors.profit }]}
          onPress={handleBuy}
        >
          <Text style={styles.tradeText}>BUY</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  backButton: { marginBottom: 20 },

  symbol: { fontSize: 28, fontFamily: "Inter_700Bold" },

  price: { fontSize: 22, fontFamily: "Inter_600SemiBold", marginBottom: 20 },

  card: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    gap: 12,
    marginBottom: 30,
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  label: { fontSize: 14 },

  value: { fontSize: 15, fontWeight: "600" },

  qtyContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 20,
    marginBottom: 20,
  },

  qtyBtn: {
    padding: 10,
    borderRadius: 8,
    width: 40,
    alignItems: "center",
  },

  qtyText: { fontSize: 18 },

  intradayBtn: {
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 40,
  },

  tradeBar: {
    flexDirection: "row",
  },

  buyBtn: {
    flex: 1,
    padding: 18,
    alignItems: "center",
  },

  sellBtn: {
    flex: 1,
    padding: 18,
    alignItems: "center",
  },

  tradeText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
});