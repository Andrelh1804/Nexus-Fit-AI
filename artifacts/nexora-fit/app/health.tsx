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
import { useColors } from "@/hooks/useColors";
import { useUser } from "@/context/UserContext";

const SLEEP_DATA = [
  { day: "Mon", hours: 7.5, quality: 0.82 },
  { day: "Tue", hours: 6.8, quality: 0.71 },
  { day: "Wed", hours: 8.1, quality: 0.91 },
  { day: "Thu", hours: 7.2, quality: 0.78 },
  { day: "Fri", hours: 5.9, quality: 0.62 },
  { day: "Sat", hours: 8.5, quality: 0.94 },
  { day: "Sun", hours: 7.8, quality: 0.86 },
];

const HR_ZONES = [
  { name: "Rest", range: "< 60 bpm", pct: 0.35, color: "#3B82F6" },
  { name: "Warm-up", range: "60–114 bpm", pct: 0.22, color: "#10B981" },
  { name: "Fat Burn", range: "114–133 bpm", pct: 0.25, color: "#F59E0B" },
  { name: "Cardio", range: "133–152 bpm", pct: 0.13, color: "#F97316" },
  { name: "Peak", range: "152+ bpm", pct: 0.05, color: "#EF4444" },
];

const STRESS_LEVELS = ["Low", "Moderate", "High"];

export default function HealthScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { dailyStats, addWater } = useUser();
  const [activeStress] = useState(0);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const avgSleep = SLEEP_DATA.reduce((s, d) => s + d.hours, 0) / SLEEP_DATA.length;
  const todaySleep = SLEEP_DATA[SLEEP_DATA.length - 1];
  const sleepScore = Math.round(todaySleep.quality * 100);

  const maxSleep = Math.max(...SLEEP_DATA.map((d) => d.hours));

  const waterGoal = 8;
  const waterPct = dailyStats.water / waterGoal;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scroll, { paddingTop: topPad + 16, paddingBottom: bottomPad + 40 }]}
      >
        {/* Header */}
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()} activeOpacity={0.7} style={styles.backBtn}>
            <Feather name="arrow-left" size={22} color={colors.foreground} />
          </TouchableOpacity>
          <Text style={[styles.screenTitle, { color: colors.foreground }]}>Health Overview</Text>
          <View style={{ width: 40 }} />
        </View>

        {/* Vitals Row */}
        <View style={styles.vitalsRow}>
          {[
            { icon: "heart" as const, label: "Heart Rate", value: "72", unit: "bpm", color: "#EF4444", sub: "Resting" },
            { icon: "activity" as const, label: "HRV", value: "48", unit: "ms", color: "#10B981", sub: "Good" },
            { icon: "thermometer" as const, label: "Stress", value: "Low", unit: "", color: "#3B82F6", sub: "Calm" },
          ].map((v) => (
            <View key={v.label} style={[styles.vitalCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={[styles.vitalIcon, { backgroundColor: v.color + "20" }]}>
                <Feather name={v.icon} size={18} color={v.color} />
              </View>
              <Text style={[styles.vitalValue, { color: colors.foreground }]}>
                {v.value}<Text style={[styles.vitalUnit, { color: colors.mutedForeground }]}>{v.unit && ` ${v.unit}`}</Text>
              </Text>
              <Text style={[styles.vitalLabel, { color: colors.mutedForeground }]}>{v.sub}</Text>
            </View>
          ))}
        </View>

        {/* Sleep */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.cardHeader}>
            <View style={styles.cardTitleRow}>
              <Feather name="moon" size={18} color="#8B5CF6" />
              <Text style={[styles.cardTitle, { color: colors.foreground }]}>Sleep</Text>
            </View>
            <View style={styles.sleepScorePill}>
              <Text style={[styles.sleepScoreText, { color: "#8B5CF6" }]}>{sleepScore} score</Text>
            </View>
          </View>

          <View style={styles.sleepHeroRow}>
            <View>
              <Text style={[styles.sleepHrs, { color: colors.foreground }]}>{todaySleep.hours}h</Text>
              <Text style={[styles.sleepAvg, { color: colors.mutedForeground }]}>Avg {avgSleep.toFixed(1)}h / night</Text>
            </View>
            <View style={styles.sleepQualityRing}>
              <Text style={[styles.sleepQualityPct, { color: "#8B5CF6" }]}>{sleepScore}%</Text>
              <Text style={[styles.sleepQualityLabel, { color: colors.mutedForeground }]}>Quality</Text>
            </View>
          </View>

          {/* Sleep Bars */}
          <View style={styles.sleepBars}>
            {SLEEP_DATA.map((d, i) => {
              const h = (d.hours / maxSleep) * 80;
              const isToday = i === SLEEP_DATA.length - 1;
              return (
                <View key={d.day} style={styles.sleepBarGroup}>
                  <View style={[styles.sleepBarTrack, { height: 80 }]}>
                    <LinearGradient
                      colors={isToday ? ["#8B5CF6", "#A78BFA"] : [colors.surface, colors.surface]}
                      style={[styles.sleepBar, { height: h }]}
                    />
                  </View>
                  <Text style={[styles.sleepBarLabel, { color: isToday ? colors.foreground : colors.mutedForeground }]}>{d.day}</Text>
                </View>
              );
            })}
          </View>

          <View style={styles.sleepPhases}>
            {[
              { phase: "Deep", hours: "1h 45m", color: "#1D4ED8" },
              { phase: "REM", hours: "1h 20m", color: "#7C3AED" },
              { phase: "Light", hours: "4h 45m", color: "#93C5FD" },
            ].map((p) => (
              <View key={p.phase} style={styles.sleepPhase}>
                <View style={[styles.sleepPhaseDot, { backgroundColor: p.color }]} />
                <Text style={[styles.sleepPhaseLabel, { color: colors.mutedForeground }]}>{p.phase}</Text>
                <Text style={[styles.sleepPhaseHours, { color: colors.foreground }]}>{p.hours}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Hydration */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.cardHeader}>
            <View style={styles.cardTitleRow}>
              <Feather name="droplet" size={18} color={colors.blue} />
              <Text style={[styles.cardTitle, { color: colors.foreground }]}>Hydration</Text>
            </View>
            <Text style={[styles.cardSub, { color: colors.mutedForeground }]}>{dailyStats.water}/{waterGoal} glasses</Text>
          </View>

          <View style={styles.waterGlasses}>
            {Array.from({ length: waterGoal }).map((_, i) => (
              <TouchableOpacity
                key={i}
                onPress={() => { addWater(); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
                activeOpacity={0.8}
                style={[
                  styles.waterGlass,
                  {
                    backgroundColor: i < dailyStats.water ? colors.blue + "30" : colors.surface,
                    borderColor: i < dailyStats.water ? colors.blue : colors.border,
                  },
                ]}
              >
                <Feather name="droplet" size={18} color={i < dailyStats.water ? colors.blue : colors.mutedForeground} />
              </TouchableOpacity>
            ))}
          </View>

          <View style={[styles.waterProgress, { backgroundColor: colors.surface }]}>
            <LinearGradient
              colors={[colors.blue + "99", colors.blue]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[styles.waterFill, { width: `${waterPct * 100}%` }]}
            />
          </View>
          <Text style={[styles.waterTip, { color: colors.mutedForeground }]}>
            {dailyStats.water >= waterGoal
              ? "🎉 Daily goal reached! Great job staying hydrated."
              : `${waterGoal - dailyStats.water} more glasses to reach your daily goal.`}
          </Text>
        </View>

        {/* Heart Rate Zones */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.cardHeader}>
            <View style={styles.cardTitleRow}>
              <Feather name="heart" size={18} color="#EF4444" />
              <Text style={[styles.cardTitle, { color: colors.foreground }]}>Heart Rate Zones</Text>
            </View>
            <Text style={[styles.cardSub, { color: colors.mutedForeground }]}>Today</Text>
          </View>

          {HR_ZONES.map((zone) => (
            <View key={zone.name} style={styles.zoneRow}>
              <View style={styles.zoneLeft}>
                <Text style={[styles.zoneName, { color: colors.foreground }]}>{zone.name}</Text>
                <Text style={[styles.zoneRange, { color: colors.mutedForeground }]}>{zone.range}</Text>
              </View>
              <View style={[styles.zoneTrack, { backgroundColor: colors.surface }]}>
                <View style={[styles.zoneFill, { width: `${zone.pct * 100}%`, backgroundColor: zone.color }]} />
              </View>
              <Text style={[styles.zonePct, { color: zone.color }]}>{Math.round(zone.pct * 100)}%</Text>
            </View>
          ))}
        </View>

        {/* Wellness Score */}
        <LinearGradient
          colors={["#0D1526", "#0F2336", "#112840"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.wellnessCard, { borderColor: colors.blue + "33" }]}
        >
          <View style={styles.wellnessHeader}>
            <Text style={[styles.wellnessTitle, { color: colors.foreground }]}>Wellness Score</Text>
            <View style={[styles.wellnessBadge, { backgroundColor: "#10B981" + "33" }]}>
              <Text style={[styles.wellnessBadgeText, { color: "#10B981" }]}>Good</Text>
            </View>
          </View>
          <Text style={[styles.wellnessScore, { color: "#fff" }]}>78<Text style={{ fontSize: 20, color: "rgba(255,255,255,0.6)" }}>/100</Text></Text>
          <View style={styles.wellnessGrid}>
            {[
              { label: "Sleep", score: sleepScore, color: "#8B5CF6" },
              { label: "Activity", score: dailyStats.workoutDone ? 85 : 42, color: "#10B981" },
              { label: "Nutrition", score: 72, color: "#F97316" },
              { label: "Recovery", score: 81, color: "#3B82F6" },
            ].map((w) => (
              <View key={w.label} style={styles.wellnessItem}>
                <View style={[styles.wellnessTrack, { backgroundColor: "rgba(255,255,255,0.1)" }]}>
                  <View style={[styles.wellnessFill, { height: `${w.score}%`, backgroundColor: w.color }]} />
                </View>
                <Text style={[styles.wellnessLabel, { color: "rgba(255,255,255,0.6)" }]}>{w.label}</Text>
                <Text style={[styles.wellnessVal, { color: "#fff" }]}>{w.score}</Text>
              </View>
            ))}
          </View>
        </LinearGradient>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: 20, gap: 18 },
  headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  backBtn: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  screenTitle: { fontFamily: "Inter_700Bold", fontSize: 18 },
  vitalsRow: { flexDirection: "row", gap: 10 },
  vitalCard: { flex: 1, borderRadius: 16, borderWidth: 1, padding: 12, alignItems: "center", gap: 4 },
  vitalIcon: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  vitalValue: { fontFamily: "Inter_700Bold", fontSize: 18, marginTop: 4 },
  vitalUnit: { fontFamily: "Inter_400Regular", fontSize: 11 },
  vitalLabel: { fontFamily: "Inter_400Regular", fontSize: 10 },
  card: { borderRadius: 20, borderWidth: 1, padding: 18, gap: 14 },
  cardHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  cardTitleRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  cardTitle: { fontFamily: "Inter_700Bold", fontSize: 17 },
  cardSub: { fontFamily: "Inter_400Regular", fontSize: 13 },
  sleepScorePill: { backgroundColor: "#8B5CF620", borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  sleepScoreText: { fontFamily: "Inter_700Bold", fontSize: 12 },
  sleepHeroRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  sleepHrs: { fontFamily: "Inter_700Bold", fontSize: 38 },
  sleepAvg: { fontFamily: "Inter_400Regular", fontSize: 12, marginTop: 2 },
  sleepQualityRing: { alignItems: "center", gap: 2 },
  sleepQualityPct: { fontFamily: "Inter_700Bold", fontSize: 22 },
  sleepQualityLabel: { fontFamily: "Inter_400Regular", fontSize: 11 },
  sleepBars: { flexDirection: "row", alignItems: "flex-end", gap: 6 },
  sleepBarGroup: { flex: 1, alignItems: "center", gap: 6 },
  sleepBarTrack: { width: "100%", justifyContent: "flex-end" },
  sleepBar: { width: "100%", borderRadius: 6 },
  sleepBarLabel: { fontFamily: "Inter_400Regular", fontSize: 10 },
  sleepPhases: { flexDirection: "row", justifyContent: "space-around" },
  sleepPhase: { alignItems: "center", gap: 4 },
  sleepPhaseDot: { width: 10, height: 10, borderRadius: 5 },
  sleepPhaseLabel: { fontFamily: "Inter_400Regular", fontSize: 10 },
  sleepPhaseHours: { fontFamily: "Inter_600SemiBold", fontSize: 12 },
  waterGlasses: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  waterGlass: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  waterProgress: { height: 6, borderRadius: 3, overflow: "hidden" },
  waterFill: { height: "100%", borderRadius: 3 },
  waterTip: { fontFamily: "Inter_400Regular", fontSize: 12, lineHeight: 17 },
  zoneRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  zoneLeft: { width: 90, gap: 1 },
  zoneName: { fontFamily: "Inter_500Medium", fontSize: 13 },
  zoneRange: { fontFamily: "Inter_400Regular", fontSize: 10 },
  zoneTrack: { flex: 1, height: 8, borderRadius: 4, overflow: "hidden" },
  zoneFill: { height: "100%", borderRadius: 4 },
  zonePct: { fontFamily: "Inter_700Bold", fontSize: 12, width: 32, textAlign: "right" },
  wellnessCard: { borderRadius: 20, borderWidth: 1, padding: 20, gap: 14 },
  wellnessHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  wellnessTitle: { fontFamily: "Inter_700Bold", fontSize: 17 },
  wellnessBadge: { borderRadius: 20, paddingHorizontal: 12, paddingVertical: 5 },
  wellnessBadgeText: { fontFamily: "Inter_700Bold", fontSize: 12 },
  wellnessScore: { fontFamily: "Inter_700Bold", fontSize: 48, color: "#fff" },
  wellnessGrid: { flexDirection: "row", gap: 12, justifyContent: "center" },
  wellnessItem: { alignItems: "center", gap: 6 },
  wellnessTrack: { width: 28, height: 80, borderRadius: 14, overflow: "hidden", justifyContent: "flex-end" },
  wellnessFill: { width: "100%", borderRadius: 14 },
  wellnessLabel: { fontFamily: "Inter_400Regular", fontSize: 10 },
  wellnessVal: { fontFamily: "Inter_700Bold", fontSize: 13 },
});
