import React from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Redirect, router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useUser } from "@/context/UserContext";
import { useColors } from "@/hooks/useColors";
import { MetricCard } from "@/components/MetricCard";
import { WorkoutCard, type WorkoutPlan } from "@/components/WorkoutCard";

const TODAY_WORKOUT: WorkoutPlan = {
  id: "1",
  name: "Strength Builder",
  type: "Strength",
  duration: 45,
  exercises: 6,
  difficulty: "intermediate",
  calories: 320,
  accentColor: "#7C3AED",
};

const LEVEL_NAMES = ["", "Ferro", "Bronze", "Prata", "Ouro", "Platina", "Diamante", "Elite"];

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const {
    profile, stats, dailyStats,
    addWater, markWorkoutDone,
    levelProgress, xpToNextLevel,
    onboardingComplete, isLoading,
  } = useUser();

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  if (isLoading) return null;
  if (!onboardingComplete) return <Redirect href="/onboarding" />;

  const firstName = (profile?.name ?? "Athlete").split(" ")[0];
  const initials = (profile?.name ?? "A").split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2);
  const levelName = LEVEL_NAMES[Math.min(stats.level, LEVEL_NAMES.length - 1)] ?? "Elite";
  const waterGoal = 8;

  function handleWater() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    addWater();
  }

  function handleStartWorkout() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push("/workout-session?id=1");
  }

  function handleAICoach() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push("/ai-coach");
  }

  function handleProfile() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push("/profile");
  }

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Bom dia" : hour < 17 ? "Boa tarde" : "Boa noite";

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scroll, { paddingTop: topPad + 16, paddingBottom: bottomPad + 100 }]}
      >
        {/* Header */}
        <View style={styles.headerRow}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.greeting, { color: colors.mutedForeground }]}>{greeting}</Text>
            <Text style={[styles.name, { color: colors.foreground }]}>{firstName}</Text>
          </View>
          <View style={styles.headerRight}>
            <View style={[styles.streakBadge, { backgroundColor: colors.orange + "22", borderColor: colors.orange + "44" }]}>
              <Feather name="flame" size={14} color={colors.orange} />
              <Text style={[styles.streakNum, { color: colors.orange }]}>{stats.streak}</Text>
            </View>
            <TouchableOpacity onPress={handleProfile} activeOpacity={0.8}>
              <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
                <Text style={styles.avatarText}>{initials}</Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {/* Level Progress */}
        <View style={[styles.levelCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.levelRow}>
            <View>
              <Text style={[styles.levelLabel, { color: colors.mutedForeground }]}>Nível {stats.level} · {levelName}</Text>
              <Text style={[styles.levelXP, { color: colors.foreground }]}>{stats.xp} XP</Text>
            </View>
            <Text style={[styles.xpToNext, { color: colors.mutedForeground }]}>{xpToNextLevel} para o próximo</Text>
          </View>
          <View style={[styles.xpTrack, { backgroundColor: colors.border }]}>
            <LinearGradient
              colors={[colors.violetDark, colors.primary, colors.violetLight]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[styles.xpFill, { width: `${levelProgress * 100}%` }]}
            />
          </View>
        </View>

        {/* Daily Stats */}
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Hoje</Text>
        <View style={styles.metricsRow}>
          <MetricCard icon="flame" value={`${dailyStats.caloriesBurned}`} label="kcal queimadas" color={colors.orange} />
          <MetricCard icon="droplet" value={`${dailyStats.water}/${waterGoal}`} label="copos d'água" color={colors.blue} />
          <MetricCard
            icon="check-circle"
            value={dailyStats.workoutDone ? "Feito" : "0/1"}
            label="treino"
            color={dailyStats.workoutDone ? colors.emerald : colors.mutedForeground}
          />
        </View>

        {/* Today's Workout */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Treino de Hoje</Text>
          {dailyStats.workoutDone && (
            <View style={[styles.donePill, { backgroundColor: colors.emerald + "22" }]}>
              <Feather name="check" size={12} color={colors.emerald} />
              <Text style={[styles.donePillText, { color: colors.emerald }]}>Concluído</Text>
            </View>
          )}
        </View>
        <WorkoutCard workout={TODAY_WORKOUT} onPress={handleStartWorkout} featured />
        {!dailyStats.workoutDone && (
          <TouchableOpacity onPress={handleStartWorkout} activeOpacity={0.85}>
            <LinearGradient
              colors={[colors.violetDark, colors.primary]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.startBtnInner}
            >
              <Feather name="play" size={18} color="#fff" />
              <Text style={styles.startBtnText}>Iniciar Treino</Text>
            </LinearGradient>
          </TouchableOpacity>
        )}

        {/* AI Coach Banner */}
        <TouchableOpacity onPress={handleAICoach} activeOpacity={0.85}>
          <LinearGradient
            colors={["#0D0521", "#1E0A45", "#2D1265"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={[styles.aiCoachBanner, { borderColor: colors.primary + "44" }]}
          >
            <View style={[styles.aiIconBox, { backgroundColor: colors.primary + "33" }]}>
              <Feather name="cpu" size={22} color={colors.violetLight} />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={[styles.aiTitle, { color: colors.foreground }]}>Fale com seu Coach IA</Text>
              <Text style={[styles.aiSubtitle, { color: colors.mutedForeground }]}>
                Conselhos personalizados para seus objetivos
              </Text>
            </View>
            <Feather name="chevron-right" size={18} color={colors.primary} />
          </LinearGradient>
        </TouchableOpacity>

        {/* Quick Actions */}
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Ações Rápidas</Text>
        <View style={styles.quickActions}>
          <TouchableOpacity
            onPress={handleWater}
            activeOpacity={0.8}
            style={[styles.quickAction, { backgroundColor: colors.blue + "18", borderColor: colors.blue + "33" }]}
          >
            <Feather name="droplet" size={20} color={colors.blue} />
            <Text style={[styles.quickActionText, { color: colors.foreground }]}>Registrar Água</Text>
          </TouchableOpacity>
          <TouchableOpacity
            activeOpacity={0.8}
            style={[styles.quickAction, { backgroundColor: colors.emerald + "18", borderColor: colors.emerald + "33" }]}
          >
            <Feather name="camera" size={20} color={colors.emerald} />
            <Text style={[styles.quickActionText, { color: colors.foreground }]}>Registrar Refeição</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleProfile}
            activeOpacity={0.8}
            style={[styles.quickAction, { backgroundColor: colors.orange + "18", borderColor: colors.orange + "33" }]}
          >
            <Feather name="bar-chart-2" size={20} color={colors.orange} />
            <Text style={[styles.quickActionText, { color: colors.foreground }]}>Medidas Corporais</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleAICoach}
            activeOpacity={0.8}
            style={[styles.quickAction, { backgroundColor: colors.primary + "18", borderColor: colors.primary + "33" }]}
          >
            <Feather name="cpu" size={20} color={colors.primary} />
            <Text style={[styles.quickActionText, { color: colors.foreground }]}>Coach IA</Text>
          </TouchableOpacity>
        </View>

        {/* Weekly Summary */}
        <View style={[styles.summaryCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.summaryTitle, { color: colors.foreground }]}>Esta Semana</Text>
          <View style={styles.summaryStats}>
            <View style={styles.summaryStat}>
              <Text style={[styles.summaryStatVal, { color: colors.foreground }]}>{stats.totalWorkouts}</Text>
              <Text style={[styles.summaryStatLabel, { color: colors.mutedForeground }]}>Treinos</Text>
            </View>
            <View style={[styles.summaryDivider, { backgroundColor: colors.border }]} />
            <View style={styles.summaryStat}>
              <Text style={[styles.summaryStatVal, { color: colors.foreground }]}>{stats.streak}</Text>
              <Text style={[styles.summaryStatLabel, { color: colors.mutedForeground }]}>Sequência</Text>
            </View>
            <View style={[styles.summaryDivider, { backgroundColor: colors.border }]} />
            <View style={styles.summaryStat}>
              <Text style={[styles.summaryStatVal, { color: colors.foreground }]}>{stats.xp}</Text>
              <Text style={[styles.summaryStatLabel, { color: colors.mutedForeground }]}>XP Total</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: 20, gap: 16 },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  greeting: { fontFamily: "Inter_400Regular", fontSize: 13 },
  name: { fontFamily: "Inter_700Bold", fontSize: 26, letterSpacing: -0.5 },
  headerRight: { flexDirection: "row", alignItems: "center", gap: 10 },
  streakBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderWidth: 1,
  },
  streakNum: { fontFamily: "Inter_700Bold", fontSize: 13 },
  avatar: { width: 38, height: 38, borderRadius: 19, alignItems: "center", justifyContent: "center" },
  avatarText: { color: "#fff", fontFamily: "Inter_700Bold", fontSize: 15 },
  levelCard: { borderRadius: 16, borderWidth: 1, padding: 16, gap: 10 },
  levelRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  levelLabel: { fontFamily: "Inter_400Regular", fontSize: 12 },
  levelXP: { fontFamily: "Inter_700Bold", fontSize: 18 },
  xpToNext: { fontFamily: "Inter_400Regular", fontSize: 12 },
  xpTrack: { height: 6, borderRadius: 3, overflow: "hidden" },
  xpFill: { height: "100%", borderRadius: 3 },
  sectionTitle: { fontFamily: "Inter_700Bold", fontSize: 18, letterSpacing: -0.3 },
  sectionHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  donePill: { flexDirection: "row", alignItems: "center", gap: 4, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  donePillText: { fontFamily: "Inter_600SemiBold", fontSize: 12 },
  metricsRow: { flexDirection: "row", gap: 10 },
  startBtnInner: {
    borderRadius: 14,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: -4,
  },
  startBtnText: { color: "#fff", fontFamily: "Inter_700Bold", fontSize: 15 },
  aiCoachBanner: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  aiIconBox: { width: 44, height: 44, borderRadius: 13, alignItems: "center", justifyContent: "center" },
  aiTitle: { fontFamily: "Inter_600SemiBold", fontSize: 15 },
  aiSubtitle: { fontFamily: "Inter_400Regular", fontSize: 12 },
  quickActions: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  quickAction: {
    flex: 1,
    minWidth: "45%",
    borderRadius: 14,
    borderWidth: 1,
    paddingVertical: 14,
    alignItems: "center",
    gap: 8,
  },
  quickActionText: { fontFamily: "Inter_500Medium", fontSize: 12 },
  summaryCard: { borderRadius: 16, borderWidth: 1, padding: 16, gap: 14 },
  summaryTitle: { fontFamily: "Inter_700Bold", fontSize: 16 },
  summaryStats: { flexDirection: "row", alignItems: "center" },
  summaryStat: { flex: 1, alignItems: "center", gap: 3 },
  summaryStatVal: { fontFamily: "Inter_700Bold", fontSize: 22 },
  summaryStatLabel: { fontFamily: "Inter_400Regular", fontSize: 12 },
  summaryDivider: { width: 1, height: 36 },
});
