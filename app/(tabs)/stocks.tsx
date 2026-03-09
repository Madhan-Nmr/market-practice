import React, { useState, useEffect, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  Pressable,
  Platform,
  ActivityIndicator
} from "react-native";

import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { useSettings } from "@/lib/settings-context";
import { stocks as stockList, getStocks, formatCurrency, StockInfo } from "@/lib/stock-data";
import { ThemeColors } from "@/constants/colors";

type StockWithPrice = StockInfo & {
  price: number;
  change: number;
  changePercent: number;
};

function StockItem({ item, colors }: { item: StockWithPrice; colors: ThemeColors }) {

  const isPositive = item.changePercent >= 0;

  const handlePress = () => {

    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }

    router.push({
      pathname: "/stock/[symbol]",
      params: { symbol: item.symbol }
    });

  };

  return (

    <Pressable
      style={[
        styles.stockItem,
        { backgroundColor: colors.card, borderColor: colors.border }
      ]}
      onPress={handlePress}
    >

      <View style={styles.stockLeft}>

        <View
          style={[
            styles.symbolBg,
            {
              backgroundColor: isPositive
                ? "rgba(0,214,143,0.10)"
                : "rgba(255,71,87,0.10)"
            }
          ]}
        >

          <Text
            style={[
              styles.symbolLetter,
              { color: isPositive ? colors.profit : colors.loss }
            ]}
          >
            {item.symbol.charAt(0)}
          </Text>

        </View>

        <View style={styles.stockInfo}>

          <Text style={[styles.stockSymbol, { color: colors.text }]}>
            {item.symbol}
          </Text>

          <Text
            style={[styles.stockName, { color: colors.textSecondary }]}
            numberOfLines={1}
          >
            {item.name}
          </Text>

        </View>

      </View>

      <View style={styles.stockRight}>

        <Text style={[styles.stockPrice, { color: colors.text }]}>
          {formatCurrency(item.price)}
        </Text>

        <View
          style={[
            styles.changeBadge,
            {
              backgroundColor: isPositive
                ? "rgba(0,214,143,0.12)"
                : "rgba(255,71,87,0.12)"
            }
          ]}
        >

          <Ionicons
            name={isPositive ? "arrow-up" : "arrow-down"}
            size={10}
            color={isPositive ? colors.profit : colors.loss}
          />

          <Text
            style={[
              styles.changeText,
              { color: isPositive ? colors.profit : colors.loss }
            ]}
          >
            {Math.abs(item.changePercent).toFixed(2)}%
          </Text>

        </View>

      </View>

    </Pressable>

  );

}

export default function StocksScreen() {

  const { colors } = useSettings();
  const insets = useSafeAreaInsets();

  const [search, setSearch] = useState("");
  const [stocks, setStocks] = useState<StockWithPrice[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {

    console.log("STOCK SCREEN LOADED");

    const loadStocks = async () => {

      console.log("LOADING STOCKS...");

      try {

        const updated = await getStocks(stockList);

        console.log("UPDATED STOCKS:", updated.length);

        setStocks(updated);

      } catch (error) {

        console.log("Error loading stocks:", error);

      } finally {

        setLoading(false);

      }

    };

    loadStocks();

    const interval = setInterval(loadStocks, 30000);

    return () => clearInterval(interval);

  }, []);

  const filtered = useMemo(() => {

    if (!search.trim()) return stocks;

    const q = search.toLowerCase();

    return stocks.filter(

      s =>
        (s.symbol?.toLowerCase() || "").includes(q) ||
        (s.name?.toLowerCase() || "").includes(q) ||
        (s.sector?.toLowerCase() || "").includes(q)

    );

  }, [stocks, search]);

  if (loading) {

    return (

      <View style={[styles.loader, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.text} />
        <Text style={{ marginTop: 10, color: colors.textSecondary }}>
          Loading stocks...
        </Text>
      </View>

    );

  }

  return (

    <View style={[styles.container, { backgroundColor: colors.background }]}>

      <View
        style={[
          styles.header,
          { paddingTop: insets.top + (Platform.OS === "web" ? 67 : 12) }
        ]}
      >

        <Text style={[styles.title, { color: colors.text }]}>
          NSE Stocks
        </Text>

        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Top 50 stocks
        </Text>

      </View>

      <View
        style={[
          styles.searchWrapper,
          { backgroundColor: colors.inputBg, borderColor: colors.inputBorder }
        ]}
      >

        <Ionicons name="search" size={18} color={colors.textMuted} />

        <TextInput
          style={[styles.searchInput, { color: colors.text }]}
          placeholder="Search stocks..."
          placeholderTextColor={colors.textMuted}
          value={search}
          onChangeText={setSearch}
        />

      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.symbol}
        renderItem={({ item }) => (
          <StockItem item={item} colors={colors} />
        )}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingBottom: 100
        }}
      />

    </View>

  );

}

const styles = StyleSheet.create({

  container: { flex: 1 },

  loader: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center"
  },

  header: {
    paddingHorizontal: 20,
    marginBottom: 16
  },

  title: {
    fontSize: 26,
    fontWeight: "700"
  },

  subtitle: {
    fontSize: 14,
    marginTop: 2
  },

  searchWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    height: 48,
    marginHorizontal: 20,
    marginBottom: 12,
    gap: 10
  },

  searchInput: {
    flex: 1,
    fontSize: 15
  },

  stockItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderRadius: 14,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1
  },

  stockLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1
  },

  symbolBg: {
    width: 42,
    height: 42,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center"
  },

  symbolLetter: {
    fontSize: 17,
    fontWeight: "700"
  },

  stockInfo: {
    flex: 1
  },

  stockSymbol: {
    fontSize: 15,
    fontWeight: "600"
  },

  stockName: {
    fontSize: 12,
    marginTop: 2
  },

  stockRight: {
    alignItems: "flex-end",
    gap: 4
  },

  stockPrice: {
    fontSize: 15,
    fontWeight: "600"
  },

  changeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6
  },

  changeText: {
    fontSize: 11,
    fontWeight: "600"
  }

});