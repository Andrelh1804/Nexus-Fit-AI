import React, { useState } from "react";
import {
  Alert,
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
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useUser } from "@/context/UserContext";
import { useColors } from "@/hooks/useColors";

const LEVEL_NAMES = ["", "Iron", "Bronze", "Silver", "Gold", "Platinum", "Diamond", "Elite"];
const GOAL_LABELS: Record<string, string> = {
  lose_weight: "Lose Weight",
  build_muscle: "Build Muscle",
  maintain: "Stay Fit",
  performance: "Performance",
};
const EXP_LABELS: Record<string, string> = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
};

interface SettingRowProps {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  value?: string;
  color?: string;
  onPress?: () => void;
  destructive?: boolean;
}

function SettingRow({ icon, label, value, color, onPress, destructive }: SettingRowProps) {
  const colors = useColors();
  const iconColor = destructive ? colors.red : (color ?? colors.primary);
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      style={[styles.settingRow, { borderBottomColor: colors.border }]}
    >
      <View style={[styles.settingIcon, { backgroundColor: iconColor + "20" }]}>
        <Feather name={icon} size={17} color={iconColor} />
      </View>
      <Text style={[styles.settingLabel, { color: destructive ? colors.red : colors.foreground }]}>{label}</Text>
      {value ? (
        <Text style={[styles.settingValue, { color: colors.mutedForeground }]}>{value}</Text>
      ) : null}
      {!destructive && <Feather name="chevron-right" size={16} color={colors.mutedForeground} />}
    </TouchableOpacity>
  );
}

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { profile, stats, dailyStats, levelProgress } = useUser();
  const [notifications, setNotifications] = useState(true);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const firstName = (profile?.name ?? "Athlete").split(" ")[0];
  const initials = (profile?.name ?? "A").split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
  const levelName = LEVEL_NAMES[Math.min(stats.level, LEVEL_NAMES.length - 1)] ?? "Elite";
  const bmi = profile ? (profile.weight / ((profile.height / 100) ** 2)).toFixed(1) : "--";

  async function handleReset() {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    if (Platform.OS === "web") {
      await AsyncStorage.clear();
      router.replace("/onboarding");
      return;
    }
    Alert.alert(
      "Reset Progress",
      "This will clear all your data and restart onboarding. Are you sure?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reset",
          style: "destructive",
          onPress: async () => {
            await AsyncStorage.clear();
            router.replace("/onboarding");
          },
        },
      ]
    );
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scroll, { paddingTop: topPad + 12, paddingBottom: bottomPad + 100 }]}
      >
        {/* Header */}
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()} activeOpacity={0.7} style={styles.backBtn}>
            <Feather name="arrow-left" size={24} color={colors.foreground} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>Profile</Text>
          <View style={{ width: 40 }} />
        </View>

        {/* Avatar & Level */}
        <LinearGradient
          colors={["#2E1065", "#7C3AED", "#A78BFA"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroCard}
        >
          <View style={styles.avatarLarge}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <Text style={styles.heroName}>{profile?.name ?? "Athlete"}</Text>
          <View style={styles.heroMeta}>
            <View style={styles.heroBadge}>
              <Feather name="award" size={12} color="rgba(255,255,255,0.9)" />
              <Text style={styles.heroBadgeText}>Lv {stats.level} · {levelName}</Text>
            </View>
            <View style={styles.heroBadge}>
              <Feather name="flame" size={12} color="rgba(255,255,255,0.9)" />
              <Text style={styles.heroBadgeText}>{stats.streak} day streak</Text>
            </View>
          </View>
          <View style={styles.xpRow}>
            <Text style={styles.xpLabel}>{stats.xp} XP</Text>
            <View style={styles.xpTrack}>
              <View style={[styles.xpFill, { width: `${levelProgress * 100}%` }]} />
            </View>
          </View>
        </LinearGradient>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          {[
            { label: "Workouts", value: stats.totalWorkouts },
            { label: "Badges", value: stats.badges.length },
            { label: "Streak", value: stats.streak },
          ].map(({ label, value }) => (
            <View key={label} style={[styles.statBlock, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.statVal, { color: colors.foreground }]}>{value}</Text>
              <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{label}</Text>
            </View>
          ))}
        </View>

        {/* Goal & Training */}
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>My Plan</Text>
          <SettingRow icon="target" label="Goal" value={GOAL_LABELS[profile?.goal ?? ""] ?? "—"} color={colors.primary} />
          <SettingRow icon="bar-chart" label="Experience" value={EXP_LABELS[profile?.experience ?? ""] ?? "—"} color={colors.emerald} />
          <SettingRow icon="calendar" label="Training Days" value={`${profile?.daysPerWeek ?? "—"}x / week`} color={colors.orange} />
        </View>

        {/* Body Stats */}
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Body Stats</Text>
          <View style={styles.bodyGrid}>
            {[
              { label: "Weight", value: `${profile?.weight ?? "--"} kg`, icon: "trending-down" as const, color: colors.blue },
              { label: "Height", value: `${profile?.height ?? "--"} cm`, icon: "arrow-up" as const, color: colors.emerald },
              { label: "BMI", value: bmi, icon: "activity" as const, color: colors.orange },
              { label: "Age", value: `${profile?.age ?? "--"} yrs`, icon: "user" as const, color: colors.primary },
            ].map(({ label, value, icon, color }) => (
              <View key={label} style={[styles.bodyCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <View style={[styles.bodyIcon, { backgroundColor: color + "22" }]}>
                  <Feather name={icon} size={16} color={color} />
                </View>
                <Text style={[styles.bodyVal, { color: colors.foreground }]}>{value}</Text>
                <Text style={[styles.bodyLabel, { color: colors.mutedForeground }]}>{label}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Today */}
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Today</Text>
          <SettingRow icon="zap" label="Calories Burned" value={`${dailyStats.caloriesBurned} kcal`} color={colors.orange} />
          <SettingRow icon="droplet" label="Water Intake" value={`${dailyStats.water} glasses`} color={colors.blue} />
          <SettingRow icon="check-circle" label="Workout" value={dailyStats.workoutDone ? "Completed" : "Pending"} color={dailyStats.workoutDone ? colors.emerald : colors.mutedForeground} />
        </View>

        {/* Settings */}
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Settings</Text>
          <SettingRow
            icon="bell"
            label="Notifications"
            value={notifications ? "On" : "Off"}
            onPress={() => { setNotifications((v) => !v); Haptics.selectionAsync(); }}
          />
          <SettingRow icon="shield" label="Privacy & Data" color={colors.primary} />
          <SettingRow icon="help-circle" label="Help & Support" color={colors.primary} />
          <SettingRow icon="info" label="About Nexora Fit" value="v1.0.0" color={colors.primary} />
        </View>

        {/* Reset */}
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <SettingRow icon="refresh-cw" label="Restart Onboarding" onPress={handleReset} destructive />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: 20, gap: 16 },
  headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  backBtn: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  headerTitle: { fontFamily: "Inter_700Bold", fontSize: 18 },
  heroCard: { borderRadius: 22, padding: 24, alignItems: "center", gap: 10 },
  avatarLarge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "rgba(255,255,255,0.25)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: "rgba(255,255,255,0.4)",
  },
  avatarText: { color: "#fff", fontFamily: "Inter_700Bold", fontSize: 28 },
  heroName: { color: "#fff", fontFamily: "Inter_700Bold", fontSize: 22 },
  heroMeta: { flexDirection: "row", gap: 10 },
  heroBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(255,255,255,0.18)",
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  heroBadgeText: { color: "rgba(255,255,255,0.9)", fontFamily: "Inter_500Medium", fontSize: 12 },
  xpRow: { flexDirection: "row", alignItems: "center", gap: 10, width: "100%" },
  xpLabel: { color: "rgba(255,255,255,0.8)", fontFamily: "Inter_600SemiBold", fontSize: 12, width: 60 },
  xpTrack: { flex: 1, height: 5, backgroundColor: "rgba(255,255,255,0.2)", borderRadius: 3, overflow: "hidden" },
  xpFill: { height: "100%", backgroundColor: "#fff", borderRadius: 3 },
  statsRow: { flexDirection: "row", gap: 10 },
  statBlock: { flex: 1, borderRadius: 14, borderWidth: 1, padding: 14, alignItems: "center", gap: 4 },
  statVal: { fontFamily: "Inter_700Bold", fontSize: 22 },
  statLabel: { fontFamily: "Inter_400Regular", fontSize: 12 },
  section: { borderRadius: 16, borderWidth: 1, paddingHorizontal: 16, paddingVertical: 8, gap: 0 },
  sectionTitle: { fontFamily: "Inter_700Bold", fontSize: 15, paddingVertical: 10 },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 13,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  settingIcon: { width: 34, height: 34, borderRadius: 9, alignItems: "center", justifyContent: "center" },
  settingLabel: { flex: 1, fontFamily: "Inter_500Medium", fontSize: 14 },
  settingValue: { fontFamily: "Inter_400Regular", fontSize: 13 },
  bodyGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10, paddingVertical: 8 },
  bodyCard: { width: "47%", borderRadius: 12, borderWidth: 1, padding: 12, alignItems: "center", gap: 6 },
  bodyIcon: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  bodyVal: { fontFamily: "Inter_700Bold", fontSize: 18 },
  bodyLabel: { fontFamily: "Inter_400Regular", fontSize: 12 },
});
