import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useSettings } from '@/lib/settings-context';

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const { theme, layout, colors, isDark, setTheme, setLayout } = useSettings();

  const haptic = () => {
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + (Platform.OS === 'web' ? 67 : 8), paddingBottom: 40 + (Platform.OS === 'web' ? 34 : 0) }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerRow}>
          <Pressable style={styles.backBtn} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </Pressable>
          <Text style={[styles.title, { color: colors.text }]}>Settings</Text>
          <View style={{ width: 44 }} />
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>APPEARANCE</Text>
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Pressable
              style={[styles.optionRow, { borderBottomColor: colors.border }]}
              onPress={() => { haptic(); setTheme('dark'); }}
            >
              <View style={styles.optionLeft}>
                <View style={[styles.optionIcon, { backgroundColor: 'rgba(59,130,246,0.12)' }]}>
                  <Ionicons name="moon" size={20} color={colors.accent} />
                </View>
                <View>
                  <Text style={[styles.optionTitle, { color: colors.text }]}>Dark Mode</Text>
                  <Text style={[styles.optionDesc, { color: colors.textMuted }]}>Dark background for low-light use</Text>
                </View>
              </View>
              {theme === 'dark' && (
                <Ionicons name="checkmark-circle" size={24} color={colors.tint} />
              )}
            </Pressable>

            <Pressable
              style={styles.optionRowLast}
              onPress={() => { haptic(); setTheme('light'); }}
            >
              <View style={styles.optionLeft}>
                <View style={[styles.optionIcon, { backgroundColor: 'rgba(255,190,11,0.12)' }]}>
                  <Ionicons name="sunny" size={20} color="#FFBE0B" />
                </View>
                <View>
                  <Text style={[styles.optionTitle, { color: colors.text }]}>Light Mode</Text>
                  <Text style={[styles.optionDesc, { color: colors.textMuted }]}>White interface for bright environments</Text>
                </View>
              </View>
              {theme === 'light' && (
                <Ionicons name="checkmark-circle" size={24} color={colors.tint} />
              )}
            </Pressable>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>HOME LAYOUT</Text>
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Pressable
              style={[styles.optionRow, { borderBottomColor: colors.border }]}
              onPress={() => { haptic(); setLayout('grid'); }}
            >
              <View style={styles.optionLeft}>
                <View style={[styles.optionIcon, { backgroundColor: 'rgba(0,214,143,0.12)' }]}>
                  <Ionicons name="grid" size={20} color={colors.tint} />
                </View>
                <View>
                  <Text style={[styles.optionTitle, { color: colors.text }]}>Grid Layout</Text>
                  <Text style={[styles.optionDesc, { color: colors.textMuted }]}>Actions displayed in a 2x2 grid</Text>
                </View>
              </View>
              {layout === 'grid' && (
                <Ionicons name="checkmark-circle" size={24} color={colors.tint} />
              )}
            </Pressable>

            <Pressable
              style={styles.optionRowLast}
              onPress={() => { haptic(); setLayout('list'); }}
            >
              <View style={styles.optionLeft}>
                <View style={[styles.optionIcon, { backgroundColor: 'rgba(59,130,246,0.12)' }]}>
                  <Ionicons name="list" size={20} color={colors.accent} />
                </View>
                <View>
                  <Text style={[styles.optionTitle, { color: colors.text }]}>List Layout</Text>
                  <Text style={[styles.optionDesc, { color: colors.textMuted }]}>Actions displayed in a vertical list</Text>
                </View>
              </View>
              {layout === 'list' && (
                <Ionicons name="checkmark-circle" size={24} color={colors.tint} />
              )}
            </Pressable>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>ABOUT</Text>
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.aboutContent}>
              <View style={[styles.aboutIconBg, { backgroundColor: 'rgba(0,214,143,0.12)' }]}>
                <Ionicons name="information-circle" size={24} color={colors.tint} />
              </View>
              <Text style={[styles.disclaimerTitle, { color: colors.text }]}>Disclaimer</Text>
              <Text style={[styles.disclaimerBody, { color: colors.textSecondary }]}>
                For educational purposes only. No real money trading.
              </Text>
              <Text style={[styles.disclaimerBody, { color: colors.textSecondary }]}>
                StockGuru Paper is a simulated paper trading platform designed to help users learn and practice stock market trading without any financial risk. All trades, balances, and portfolio values are virtual.
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.versionRow}>
              <Text style={[styles.versionLabel, { color: colors.textMuted }]}>Version</Text>
              <Text style={[styles.versionValue, { color: colors.textSecondary }]}>1.0.0</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, marginBottom: 24 },
  backBtn: { width: 44, height: 44, justifyContent: 'center' },
  title: { fontFamily: 'Inter_700Bold', fontSize: 20 },
  section: { paddingHorizontal: 20, marginBottom: 24 },
  sectionTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 12, letterSpacing: 0.8, marginBottom: 10, marginLeft: 4 },
  card: { borderRadius: 16, borderWidth: 1, overflow: 'hidden' },
  optionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderBottomWidth: 1 },
  optionRowLast: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16 },
  optionLeft: { flexDirection: 'row', alignItems: 'center', gap: 14, flex: 1 },
  optionIcon: { width: 40, height: 40, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  optionTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 15 },
  optionDesc: { fontFamily: 'Inter_400Regular', fontSize: 12, marginTop: 2 },
  aboutContent: { padding: 20, alignItems: 'center', gap: 8 },
  aboutIconBg: { width: 48, height: 48, borderRadius: 14, justifyContent: 'center', alignItems: 'center', marginBottom: 4 },
  disclaimerTitle: { fontFamily: 'Inter_700Bold', fontSize: 17 },
  disclaimerBody: { fontFamily: 'Inter_400Regular', fontSize: 14, textAlign: 'center', lineHeight: 21 },
  versionRow: { flexDirection: 'row', justifyContent: 'space-between', padding: 16 },
  versionLabel: { fontFamily: 'Inter_500Medium', fontSize: 14 },
  versionValue: { fontFamily: 'Inter_500Medium', fontSize: 14 },
});
