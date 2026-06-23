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

interface Measurement {
  label: string;
  value: string;
  unit: string;
  change: number;
  icon: keyof typeof Feather.glyphMap;
  color: string;
}

const WEIGHT_DATA = [
  { week: "W1", value: 84.5 },
  { week: "W2", value: 83.8 },
  { week: "W3", value: 83.2 },
  { week: "W4", value: 82.7 },
  { week: "W5", value: 82.1 },
  { week: "W6", value: 81.6 },
];

const PERIODS = ["4W", "8W", "3M", "6M", "1Y"];

export default function BodyProgressScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { profile } = useUser();
  const [activePeriod, setActivePeriod] = useState("4W");
  const [editingMeasurement, setEditingMeasurement] = useState<string | null>(null);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const startWeight = WEIGHT_DATA[0].value;
  const currentWeight = WEIGHT_DATA[WEIGHT_DATA.length - 1].value;
  const weightLost = startWeight - currentWeight;

  const bmi = currentWeight / ((profile?.height ?? 175) / 100) ** 2;
  const bmiCategory = bmi < 18.5 ? "Underweight" : bmi < 25 ? "Normal" : bmi < 30 ? "Overweight" : "Obese";
  const bmiColor = bmi < 18.5 ? colors.blue : bmi < 25 ? colors.emerald : bmi < 30 ? colors.orange : colors.red;

  const MEASUREMENTS: Measurement[] = [
    { label: "Chest", value: "102", unit: "cm", change: -2, icon: "heart", color: "#F97316" },
    { label: "Waist", value: "84", unit: "cm", change: -3, icon: "circle", color: "#7C3AED" },
    { label: "Hips", value: "96", unit: "cm", change: -1.5, icon: "minimize-2", color: "#EC4899" },
    { label: "Left Arm", value: "35", unit: "cm", change: +1, icon: "trending-up", color: "#3B82F6" },
    { label: "Right Arm", value: "35.5", unit: "cm", change: +1, icon: "trending-up", color: "#3B82F6" },
    { label: "Left Thigh", value: "58", unit: "cm", change: -2, icon: "trending-down", color: "#10B981" },
    { label: "Right Thigh", value: "58.5", unit: "cm", change: -2, icon: "trending-down", color: "#10B981" },
    { label: "Body Fat %", value: "18.2", unit: "%", change: -1.4, icon: "percent", color: "#EF4444" },
  ];

  const maxVal = Math.max(...WEIGHT_DATA.map((d) => d.value));
  const minVal = Math.min(...WEIGHT_DATA.map((d) => d.value));
  const range = maxVal - minVal || 1;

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
          <Text style={[styles.screenTitle, { color: colors.foreground }]}>Body Progress</Text>
          <TouchableOpacity activeOpacity={0.7}>
            <Feather name="share-2" size={20} color={colors.foreground} />
          </TouchableOpacity>
        </View>

        {/* Hero Stats */}
        <View style={styles.heroRow}>
          <LinearGradient
            colors={[colors.violetDark, colors.primary]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.heroCard}
          >
            <Text style={styles.heroLabel}>Current Weight</Text>
            <Text style={styles.heroValue}>{currentWeight}<Text style={styles.heroUnit}> kg</Text></Text>
            <View style={styles.heroChange}>
              <Feather name="trending-down" size={14} color="#4ADE80" />
              <Text style={styles.heroChangeText}>-{weightLost.toFixed(1)} kg total</Text>
            </View>
          </LinearGradient>

          <View style={[styles.bmiCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.bmiLabel, { color: colors.mutedForeground }]}>BMI</Text>
            <Text style={[styles.bmiValue, { color: bmiColor }]}>{bmi.toFixed(1)}</Text>
            <Text style={[styles.bmiCat, { color: bmiColor }]}>{bmiCategory}</Text>
          </View>
        </View>

        {/* Weight Chart */}
        <View style={[styles.chartCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.chartHeader}>
            <Text style={[styles.chartTitle, { color: colors.foreground }]}>Weight Trend</Text>
            <View style={styles.periodTabs}>
              {PERIODS.map((p) => (
                <TouchableOpacity
                  key={p}
                  onPress={() => { setActivePeriod(p); Haptics.selectionAsync(); }}
                  style={[styles.periodTab, { backgroundColor: activePeriod === p ? colors.primary : "transparent" }]}
                >
                  <Text style={[styles.periodText, { color: activePeriod === p ? "#fff" : colors.mutedForeground }]}>{p}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Bar Chart */}
          <View style={styles.chartArea}>
            {WEIGHT_DATA.map((d, i) => {
              const heightPct = ((d.value - minVal) / range) * 0.7 + 0.15;
              const isLast = i === WEIGHT_DATA.length - 1;
              return (
                <View key={d.week} style={styles.barGroup}>
                  <View style={styles.barContainer}>
                    <LinearGradient
                      colors={isLast ? [colors.primary, colors.violetLight] : [colors.surface, colors.surface]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 0, y: 1 }}
                      style={[styles.bar, { height: `${heightPct * 100}%` }]}
                    />
                  </View>
                  <Text style={[styles.barLabel, { color: colors.mutedForeground }]}>{d.week}</Text>
                  {isLast && (
                    <Text style={[styles.barValue, { color: colors.primary }]}>{d.value}</Text>
                  )}
                </View>
              );
            })}
          </View>

          <View style={[styles.chartFoot, { borderTopColor: colors.border }]}>
            <View style={styles.chartStat}>
              <Text style={[styles.chartStatVal, { color: colors.emerald }]}>-{weightLost.toFixed(1)} kg</Text>
              <Text style={[styles.chartStatLabel, { color: colors.mutedForeground }]}>Lost</Text>
            </View>
            <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
            <View style={styles.chartStat}>
              <Text style={[styles.chartStatVal, { color: colors.foreground }]}>{startWeight}</Text>
              <Text style={[styles.chartStatLabel, { color: colors.mutedForeground }]}>Start</Text>
            </View>
            <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
            <View style={styles.chartStat}>
              <Text style={[styles.chartStatVal, { color: colors.primary }]}>{profile?.targetWeight ?? 78}</Text>
              <Text style={[styles.chartStatLabel, { color: colors.mutedForeground }]}>Goal</Text>
            </View>
          </View>
        </View>

        {/* Measurements */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Measurements</Text>
            <TouchableOpacity activeOpacity={0.8} style={[styles.addBtn, { backgroundColor: colors.primary + "22" }]}>
              <Feather name="plus" size={14} color={colors.primary} />
              <Text style={[styles.addBtnText, { color: colors.primary }]}>Update</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.measureGrid}>
            {MEASUREMENTS.map((m) => (
              <TouchableOpacity
                key={m.label}
                activeOpacity={0.8}
                onPress={() => { setEditingMeasurement(m.label); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
                style={[styles.measureCard, { backgroundColor: colors.card, borderColor: colors.border }]}
              >
                <View style={[styles.measureIcon, { backgroundColor: m.color + "18" }]}>
                  <Feather name={m.icon} size={16} color={m.color} />
                </View>
                <Text style={[styles.measureLabel, { color: colors.mutedForeground }]}>{m.label}</Text>
                <Text style={[styles.measureValue, { color: colors.foreground }]}>
                  {m.value}<Text style={styles.measureUnit}>{m.unit}</Text>
                </Text>
                <View style={styles.measureChange}>
                  <Feather
                    name={m.change < 0 ? "trending-down" : "trending-up"}
                    size={10}
                    color={m.change < 0 ? colors.emerald : colors.orange}
                  />
                  <Text style={[styles.measureChangeText, { color: m.change < 0 ? colors.emerald : colors.orange }]}>
                    {m.change > 0 ? "+" : ""}{m.change}{m.unit}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Progress Photos */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Progress Photos</Text>
            <TouchableOpacity activeOpacity={0.8} style={[styles.addBtn, { backgroundColor: colors.primary + "22" }]}>
              <Feather name="camera" size={14} color={colors.primary} />
              <Text style={[styles.addBtnText, { color: colors.primary }]}>Add</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.photosRow}>
            {["Week 1", "Week 4", "Today"].map((label, i) => (
              <View key={label} style={styles.photoBox}>
                <LinearGradient
                  colors={i === 2 ? [colors.violetDark, colors.primary] : [colors.surface, colors.card]}
                  style={[styles.photoPlaceholder, { borderColor: colors.border }]}
                >
                  <Feather name={i === 2 ? "user" : "image"} size={24} color={i === 2 ? "#fff" : colors.mutedForeground} />
                  {i === 2 && (
                    <View style={styles.photoAddCircle}>
                      <Feather name="plus" size={14} color={colors.primary} />
                    </View>
                  )}
                </LinearGradient>
                <Text style={[styles.photoLabel, { color: colors.mutedForeground }]}>{label}</Text>
              </View>
            ))}
          </View>
          <View style={[styles.compareCTA, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Feather name="layers" size={18} color={colors.primary} />
            <Text style={[styles.compareText, { color: colors.foreground }]}>Before & After Comparison</Text>
            <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
          </View>
        </View>

        {/* Goals */}
        <View style={[styles.goalsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.goalsTitle, { color: colors.foreground }]}>Goals Progress</Text>
          {[
            { label: "Reach 78 kg", progress: 0.68, color: colors.primary },
            { label: "Body fat under 15%", progress: 0.42, color: colors.orange },
            { label: "Waist under 80 cm", progress: 0.57, color: colors.emerald },
          ].map((goal) => (
            <View key={goal.label} style={styles.goalItem}>
              <View style={styles.goalLabelRow}>
                <Text style={[styles.goalLabel, { color: colors.foreground }]}>{goal.label}</Text>
                <Text style={[styles.goalPct, { color: goal.color }]}>{Math.round(goal.progress * 100)}%</Text>
              </View>
              <View style={[styles.goalTrack, { backgroundColor: colors.surface }]}>
                <View style={[styles.goalFill, { width: `${goal.progress * 100}%`, backgroundColor: goal.color }]} />
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: 20, gap: 20 },
  headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  backBtn: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  screenTitle: { fontFamily: "Inter_700Bold", fontSize: 18 },
  heroRow: { flexDirection: "row", gap: 12 },
  heroCard: { flex: 2, borderRadius: 20, padding: 18, gap: 4 },
  heroLabel: { color: "rgba(255,255,255,0.7)", fontFamily: "Inter_400Regular", fontSize: 12 },
  heroValue: { color: "#fff", fontFamily: "Inter_700Bold", fontSize: 34 },
  heroUnit: { fontSize: 16 },
  heroChange: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 4 },
  heroChangeText: { color: "#4ADE80", fontFamily: "Inter_500Medium", fontSize: 13 },
  bmiCard: { flex: 1, borderRadius: 20, borderWidth: 1, padding: 18, alignItems: "center", justifyContent: "center", gap: 2 },
  bmiLabel: { fontFamily: "Inter_400Regular", fontSize: 11 },
  bmiValue: { fontFamily: "Inter_700Bold", fontSize: 26 },
  bmiCat: { fontFamily: "Inter_500Medium", fontSize: 10, textAlign: "center" },
  chartCard: { borderRadius: 20, borderWidth: 1, padding: 18, gap: 16 },
  chartHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  chartTitle: { fontFamily: "Inter_700Bold", fontSize: 16 },
  periodTabs: { flexDirection: "row", gap: 2 },
  periodTab: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
  periodText: { fontFamily: "Inter_500Medium", fontSize: 11 },
  chartArea: { height: 100, flexDirection: "row", alignItems: "flex-end", gap: 8, paddingTop: 8 },
  barGroup: { flex: 1, alignItems: "center", gap: 4 },
  barContainer: { width: "100%", height: 80, justifyContent: "flex-end" },
  bar: { width: "100%", borderRadius: 6 },
  barLabel: { fontFamily: "Inter_400Regular", fontSize: 10 },
  barValue: { fontFamily: "Inter_700Bold", fontSize: 10, position: "absolute", top: -20 },
  chartFoot: { flexDirection: "row", alignItems: "center", borderTopWidth: 1, paddingTop: 12 },
  chartStat: { flex: 1, alignItems: "center", gap: 2 },
  chartStatVal: { fontFamily: "Inter_700Bold", fontSize: 16 },
  chartStatLabel: { fontFamily: "Inter_400Regular", fontSize: 11 },
  statDivider: { width: 1, height: 30 },
  section: { gap: 12 },
  sectionHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  sectionTitle: { fontFamily: "Inter_700Bold", fontSize: 18, letterSpacing: -0.3 },
  addBtn: { flexDirection: "row", alignItems: "center", gap: 4, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6 },
  addBtnText: { fontFamily: "Inter_600SemiBold", fontSize: 12 },
  measureGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  measureCard: {
    width: "47%",
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    gap: 5,
  },
  measureIcon: { width: 32, height: 32, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  measureLabel: { fontFamily: "Inter_400Regular", fontSize: 11, marginTop: 4 },
  measureValue: { fontFamily: "Inter_700Bold", fontSize: 20 },
  measureUnit: { fontFamily: "Inter_400Regular", fontSize: 13 },
  measureChange: { flexDirection: "row", alignItems: "center", gap: 3 },
  measureChangeText: { fontFamily: "Inter_500Medium", fontSize: 10 },
  photosRow: { flexDirection: "row", gap: 10 },
  photoBox: { flex: 1, alignItems: "center", gap: 6 },
  photoPlaceholder: {
    width: "100%",
    aspectRatio: 0.75,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  photoAddCircle: {
    position: "absolute",
    bottom: 8,
    right: 8,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  photoLabel: { fontFamily: "Inter_400Regular", fontSize: 11 },
  compareCTA: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  compareText: { flex: 1, fontFamily: "Inter_500Medium", fontSize: 14 },
  goalsCard: { borderRadius: 20, borderWidth: 1, padding: 18, gap: 14 },
  goalsTitle: { fontFamily: "Inter_700Bold", fontSize: 16 },
  goalItem: { gap: 6 },
  goalLabelRow: { flexDirection: "row", justifyContent: "space-between" },
  goalLabel: { fontFamily: "Inter_400Regular", fontSize: 13 },
  goalPct: { fontFamily: "Inter_700Bold", fontSize: 13 },
  goalTrack: { height: 6, borderRadius: 3, overflow: "hidden" },
  goalFill: { height: "100%", borderRadius: 3 },
});
