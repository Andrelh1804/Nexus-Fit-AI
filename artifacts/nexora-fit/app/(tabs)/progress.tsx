import React, { useState } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useUser } from "@/context/UserContext";
import { useColors } from "@/hooks/useColors";

const LEVEL_NAMES = ["", "Iron", "Bronze", "Silver", "Gold", "Platinum", "Diamond", "Elite"];
const BADGE_DATA = [
  { id: "first_workout", icon: "zap" as const, label: "First Step", desc: "Completed first workout", color: "#F59E0B", earned: true },
  { id: "week_streak", icon: "flame" as const, label: "On Fire", desc: "7-day streak", color: "#F97316", earned: true },
  { id: "calorie_crusher", icon: "trending-up" as const, label: "Calorie Crusher", desc: "Burned 1000 kcal", color: "#10B981", earned: true },
  { id: "iron_will", icon: "shield" as const, label: "Iron Will", desc: "30-day streak", color: "#6366F1", earned: false },
  { id: "strength", icon: "award" as const, label: "Strength Master", desc: "20 strength workouts", color: "#3B82F6", earned: false },
  { id: "social", icon: "users" as const, label: "Community Hero", desc: "50 likes received", color: "#EC4899", earned: false },
];

const WEIGHT_DATA = [72.5, 72.1, 71.8, 71.6, 71.3, 71.0, 70.8];
const DAYS_LABEL = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const HISTORY = [
  { id: "1", name: "Strength Builder", date: "Today", duration: 45, calories: 320, xp: 150 },
  { id: "2", name: "Fat Burn HIIT", date: "Yesterday", duration: 30, calories: 420, xp: 150 },
  { id: "3", name: "Full Body Circuit", date: "2 days ago", duration: 40, calories: 285, xp: 150 },
  { id: "4", name: "Leg Day", date: "4 days ago", duration: 55, calories: 380, xp: 150 },
];

export default function ProgressScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { stats, levelProgress, xpToNextLevel } = useUser();
  const [weightView, setWeightView] = useState<"week" | "month">("week");

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const levelName = LEVEL_NAMES[Math.min(stats.level, LEVEL_NAMES.length - 1)] ?? "Elite";
  const maxWeight = Math.max(...WEIGHT_DATA);
  const minWeight = Math.min(...WEIGHT_DATA);
  const weightRange = maxWeight - minWeight || 1;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scroll, { paddingTop: topPad + 16, paddingBottom: bottomPad + 100 }]}
      >
        {/* Quick Access: Body Progress & Health */}
        <View style={styles.quickRow}>
          <TouchableOpacity
            onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.push("/body-progress"); }}
            activeOpacity={0.85}
            style={{ flex: 1 }}
          >
            <LinearGradient colors={["#3B0764", "#7C3AED"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.quickCard}>
              <Feather name="trending-down" size={22} color="#fff" />
              <Text style={styles.quickCardTitle}>Body Progress</Text>
              <Text style={styles.quickCardSub}>Measurements & photos</Text>
            </LinearGradient>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.push("/health"); }}
            activeOpacity={0.85}
            style={{ flex: 1 }}
          >
            <LinearGradient colors={["#064E3B", "#10B981"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.quickCard}>
              <Feather name="heart" size={22} color="#fff" />
              <Text style={styles.quickCardTitle}>Health</Text>
              <Text style={styles.quickCardSub}>Sleep · HR · Wellness</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Level Card */}
        <LinearGradient
          colors={["#3B0764", "#7C3AED"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.levelCard}
        >
          <View style={styles.levelTop}>
            <View>
              <Text style={styles.levelSmall}>Current Level</Text>
              <Text style={styles.levelName}>{levelName}</Text>
            </View>
            <View style={styles.levelBadge}>
              <Text style={styles.levelNum}>{stats.level}</Text>
            </View>
          </View>
          <View style={styles.xpRow}>
            <Text style={styles.xpText}>{stats.xp} XP</Text>
            <Text style={styles.xpNext}>{xpToNextLevel} to next level</Text>
          </View>
          <View style={styles.xpTrack}>
            <View style={[styles.xpFill, { width: `${levelProgress * 100}%` }]} />
          </View>
        </LinearGradient>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          {[
            { icon: "activity" as const, value: `${stats.totalWorkouts}`, label: "Workouts", color: colors.primary },
            { icon: "flame" as const, value: `${stats.streak}`, label: "Day Streak", color: colors.orange },
            { icon: "award" as const, value: `${stats.badges.length}`, label: "Badges", color: colors.gold },
            { icon: "zap" as const, value: `${stats.xp}`, label: "Total XP", color: colors.emerald },
          ].map((stat) => (
            <View key={stat.label} style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={[styles.statIcon, { backgroundColor: stat.color + "20" }]}>
                <Feather name={stat.icon} size={18} color={stat.color} />
              </View>
              <Text style={[styles.statValue, { color: colors.foreground }]}>{stat.value}</Text>
              <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{stat.label}</Text>
            </View>
          ))}
        </View>

        {/* Weight Chart */}
        <View style={[styles.chartCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.chartHeader}>
            <Text style={[styles.cardTitle, { color: colors.foreground }]}>Weight</Text>
            <View style={styles.chartToggle}>
              {(["week", "month"] as const).map((v) => (
                <TouchableOpacity
                  key={v}
                  onPress={() => { setWeightView(v); Haptics.selectionAsync(); }}
                  style={[styles.toggleBtn, { backgroundColor: weightView === v ? colors.primary : "transparent" }]}
                >
                  <Text style={[styles.toggleText, { color: weightView === v ? "#fff" : colors.mutedForeground }]}>
                    {v === "week" ? "7D" : "30D"}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
          <View style={styles.chartDelta}>
            <Text style={[styles.chartCurrentWeight, { color: colors.foreground }]}>{WEIGHT_DATA[WEIGHT_DATA.length - 1]} kg</Text>
            <View style={[styles.deltaBadge, { backgroundColor: colors.emerald + "20" }]}>
              <Feather name="arrow-down" size={12} color={colors.emerald} />
              <Text style={[styles.deltaText, { color: colors.emerald }]}>
                {(WEIGHT_DATA[0] - WEIGHT_DATA[WEIGHT_DATA.length - 1]).toFixed(1)} kg
              </Text>
            </View>
          </View>
          <View style={styles.bars}>
            {WEIGHT_DATA.map((w, i) => {
              const pct = (w - minWeight) / weightRange;
              const barHeight = 40 + pct * 60;
              return (
                <View key={i} style={styles.barWrapper}>
                  <View style={[styles.barBg, { backgroundColor: colors.surface, height: 100 }]}>
                    <LinearGradient
                      colors={[colors.violetLight, colors.primary]}
                      style={[styles.bar, { height: barHeight }]}
                    />
                  </View>
                  <Text style={[styles.barLabel, { color: colors.mutedForeground }]}>{DAYS_LABEL[i]}</Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Badges */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Achievements</Text>
          <Text style={[styles.sectionMuted, { color: colors.mutedForeground }]}>{stats.badges.length}/{BADGE_DATA.length}</Text>
        </View>
        <View style={styles.badgeGrid}>
          {BADGE_DATA.map((badge) => (
            <View
              key={badge.id}
              style={[
                styles.badgeCard,
                {
                  backgroundColor: badge.earned ? colors.card : colors.surface,
                  borderColor: badge.earned ? badge.color + "44" : colors.border,
                  opacity: badge.earned ? 1 : 0.5,
                },
              ]}
            >
              <View style={[styles.badgeIcon, { backgroundColor: badge.color + (badge.earned ? "22" : "11") }]}>
                <Feather name={badge.icon} size={20} color={badge.earned ? badge.color : colors.mutedForeground} />
              </View>
              <Text style={[styles.badgeLabel, { color: badge.earned ? colors.foreground : colors.mutedForeground }]} numberOfLines={1}>
                {badge.label}
              </Text>
              <Text style={[styles.badgeDesc, { color: colors.mutedForeground }]} numberOfLines={2}>
                {badge.desc}
              </Text>
            </View>
          ))}
        </View>

        {/* History */}
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Recent Workouts</Text>
        {HISTORY.map((h) => (
          <View key={h.id} style={[styles.historyItem, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={[styles.historyIcon, { backgroundColor: colors.primary + "20" }]}>
              <Feather name="activity" size={18} color={colors.primary} />
            </View>
            <View style={styles.historyInfo}>
              <Text style={[styles.historyName, { color: colors.foreground }]}>{h.name}</Text>
              <Text style={[styles.historyDate, { color: colors.mutedForeground }]}>{h.date} · {h.duration} min · {h.calories} kcal</Text>
            </View>
            <View style={[styles.xpBadge, { backgroundColor: colors.primary + "20" }]}>
              <Text style={[styles.xpBadgeText, { color: colors.primary }]}>+{h.xp}</Text>
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: 20, gap: 16 },
  quickRow: { flexDirection: "row", gap: 10 },
  quickCard: { borderRadius: 16, padding: 14, gap: 4 },
  quickCardTitle: { color: "#fff", fontFamily: "Inter_700Bold", fontSize: 14, marginTop: 4 },
  quickCardSub: { color: "rgba(255,255,255,0.7)", fontFamily: "Inter_400Regular", fontSize: 11 },
  levelCard: { borderRadius: 20, padding: 20, gap: 12 },
  levelTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  levelSmall: { color: "rgba(255,255,255,0.7)", fontFamily: "Inter_400Regular", fontSize: 12 },
  levelName: { color: "#fff", fontFamily: "Inter_700Bold", fontSize: 26, letterSpacing: -0.5 },
  levelBadge: { width: 56, height: 56, borderRadius: 18, backgroundColor: "rgba(255,255,255,0.2)", alignItems: "center", justifyContent: "center" },
  levelNum: { color: "#fff", fontFamily: "Inter_700Bold", fontSize: 22 },
  xpRow: { flexDirection: "row", justifyContent: "space-between" },
  xpText: { color: "#fff", fontFamily: "Inter_600SemiBold", fontSize: 14 },
  xpNext: { color: "rgba(255,255,255,0.6)", fontFamily: "Inter_400Regular", fontSize: 12 },
  xpTrack: { height: 6, backgroundColor: "rgba(255,255,255,0.2)", borderRadius: 3, overflow: "hidden" },
  xpFill: { height: "100%", backgroundColor: "#fff", borderRadius: 3 },
  statsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  statCard: { width: "47%", borderRadius: 14, borderWidth: 1, padding: 14, alignItems: "center", gap: 6 },
  statIcon: { width: 40, height: 40, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  statValue: { fontFamily: "Inter_700Bold", fontSize: 22 },
  statLabel: { fontFamily: "Inter_400Regular", fontSize: 12 },
  chartCard: { borderRadius: 18, borderWidth: 1, padding: 16, gap: 14 },
  chartHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  cardTitle: { fontFamily: "Inter_700Bold", fontSize: 16 },
  chartToggle: { flexDirection: "row", borderRadius: 8, overflow: "hidden", backgroundColor: "transparent" },
  toggleBtn: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  toggleText: { fontFamily: "Inter_600SemiBold", fontSize: 12 },
  chartDelta: { flexDirection: "row", alignItems: "center", gap: 10 },
  chartCurrentWeight: { fontFamily: "Inter_700Bold", fontSize: 28 },
  deltaBadge: { flexDirection: "row", alignItems: "center", gap: 4, borderRadius: 20, paddingHorizontal: 8, paddingVertical: 4 },
  deltaText: { fontFamily: "Inter_600SemiBold", fontSize: 12 },
  bars: { flexDirection: "row", alignItems: "flex-end", gap: 6 },
  barWrapper: { flex: 1, alignItems: "center", gap: 6 },
  barBg: { width: "100%", borderRadius: 6, justifyContent: "flex-end", overflow: "hidden" },
  bar: { width: "100%", borderRadius: 6 },
  barLabel: { fontFamily: "Inter_400Regular", fontSize: 10 },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  sectionTitle: { fontFamily: "Inter_700Bold", fontSize: 18, letterSpacing: -0.3 },
  sectionMuted: { fontFamily: "Inter_400Regular", fontSize: 13 },
  badgeGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  badgeCard: { width: "30.5%", borderRadius: 14, borderWidth: 1, padding: 12, alignItems: "center", gap: 6 },
  badgeIcon: { width: 44, height: 44, borderRadius: 13, alignItems: "center", justifyContent: "center" },
  badgeLabel: { fontFamily: "Inter_600SemiBold", fontSize: 11, textAlign: "center" },
  badgeDesc: { fontFamily: "Inter_400Regular", fontSize: 10, textAlign: "center", lineHeight: 13 },
  historyItem: { flexDirection: "row", alignItems: "center", borderRadius: 14, borderWidth: 1, padding: 14, gap: 12 },
  historyIcon: { width: 40, height: 40, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  historyInfo: { flex: 1, gap: 3 },
  historyName: { fontFamily: "Inter_600SemiBold", fontSize: 14 },
  historyDate: { fontFamily: "Inter_400Regular", fontSize: 12 },
  xpBadge: { borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  xpBadgeText: { fontFamily: "Inter_700Bold", fontSize: 12 },
});
