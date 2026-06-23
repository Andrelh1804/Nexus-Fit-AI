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
import { WorkoutCard, type WorkoutPlan } from "@/components/WorkoutCard";

const WORKOUT_PLANS: WorkoutPlan[] = [
  { id: "1", name: "Strength Builder", type: "Strength", duration: 45, exercises: 6, difficulty: "intermediate", calories: 320, accentColor: "#7C3AED" },
  { id: "2", name: "Fat Burn HIIT", type: "HIIT", duration: 30, exercises: 8, difficulty: "advanced", calories: 450, accentColor: "#F97316" },
  { id: "3", name: "Full Body Circuit", type: "Circuit", duration: 40, exercises: 7, difficulty: "beginner", calories: 280, accentColor: "#10B981" },
  { id: "4", name: "Upper Body Focus", type: "Strength", duration: 50, exercises: 8, difficulty: "intermediate", calories: 350, accentColor: "#3B82F6" },
  { id: "5", name: "Leg Day", type: "Strength", duration: 55, exercises: 7, difficulty: "advanced", calories: 380, accentColor: "#EF4444" },
  { id: "6", name: "Active Recovery", type: "Mobility", duration: 25, exercises: 6, difficulty: "beginner", calories: 120, accentColor: "#F59E0B" },
];

const CATEGORIES = ["All", "Strength", "HIIT", "Circuit", "Mobility"];

const EXERCISES = [
  { id: "1", name: "Barbell Squat", muscle: "Quadriceps", icon: "trending-up" as const },
  { id: "2", name: "Romanian Deadlift", muscle: "Hamstrings", icon: "trending-down" as const },
  { id: "3", name: "Bench Press", muscle: "Chest", icon: "activity" as const },
  { id: "4", name: "Pull-ups", muscle: "Back", icon: "arrow-up" as const },
  { id: "5", name: "Overhead Press", muscle: "Shoulders", icon: "chevrons-up" as const },
  { id: "6", name: "Dips", muscle: "Triceps", icon: "corner-right-down" as const },
];

const AI_TIPS = [
  "Based on your streak, try increasing weight by 2.5kg today.",
  "Your recovery looks good — ready for higher intensity.",
  "You've hit shoulders 3x this week. Consider leg day.",
  "Perfect week for a deload — your body needs it.",
];

export default function TrainScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [activeCategory, setActiveCategory] = useState("All");
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiWorkout, setAiWorkout] = useState<WorkoutPlan | null>(null);

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const filtered = activeCategory === "All"
    ? WORKOUT_PLANS
    : WORKOUT_PLANS.filter((w) => w.type === activeCategory);

  const randomTip = AI_TIPS[Math.floor(Date.now() / 1000) % AI_TIPS.length];

  async function handleGenerateWorkout() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    setAiGenerating(true);
    setAiWorkout(null);
    await new Promise((r) => setTimeout(r, 1800));
    const generated: WorkoutPlan = {
      id: "ai",
      name: "AI: Power Surge",
      type: "Strength",
      duration: 42,
      exercises: 7,
      difficulty: "intermediate",
      calories: 340,
      accentColor: "#7C3AED",
    };
    setAiWorkout(generated);
    setAiGenerating(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }

  function handleOpenWorkout(workout: WorkoutPlan) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push(`/workout-session?id=${workout.id}`);
  }

  function handleAICoach() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push("/ai-coach");
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scroll, { paddingTop: topPad + 16, paddingBottom: 100 }]}
      >
        {/* AI Generator */}
        <TouchableOpacity onPress={handleGenerateWorkout} activeOpacity={0.85} disabled={aiGenerating}>
          <LinearGradient
            colors={["#3B0764", "#7C3AED", "#A78BFA"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.aiCard}
          >
            <View style={styles.aiTop}>
              <View style={styles.aiIconBox}>
                <Feather name="cpu" size={24} color="#fff" />
              </View>
              <View style={styles.aiTextBox}>
                <Text style={styles.aiTitle}>AI Workout Generator</Text>
                <Text style={styles.aiSubtitle}>Personalized for your goals</Text>
              </View>
            </View>
            <Text style={styles.aiTip}>{randomTip}</Text>
            <View style={styles.aiRow}>
              <View style={styles.aiButton}>
                {aiGenerating ? (
                  <Text style={styles.aiButtonText}>Generating...</Text>
                ) : (
                  <>
                    <Feather name="zap" size={15} color="#7C3AED" />
                    <Text style={styles.aiButtonText}>Generate My Workout</Text>
                  </>
                )}
              </View>
              <TouchableOpacity onPress={handleAICoach} activeOpacity={0.85} style={styles.coachBtn}>
                <Feather name="message-circle" size={16} color="rgba(255,255,255,0.9)" />
                <Text style={styles.coachBtnText}>Ask Coach</Text>
              </TouchableOpacity>
            </View>
          </LinearGradient>
        </TouchableOpacity>

        {/* AI Generated Result */}
        {aiWorkout && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Generated for You</Text>
              <View style={[styles.newBadge, { backgroundColor: colors.primary + "22" }]}>
                <Text style={[styles.newBadgeText, { color: colors.primary }]}>NEW</Text>
              </View>
            </View>
            <WorkoutCard workout={aiWorkout} featured onPress={() => handleOpenWorkout(aiWorkout)} />
            <TouchableOpacity onPress={() => handleOpenWorkout(aiWorkout)} activeOpacity={0.85}>
              <LinearGradient
                colors={[colors.violetDark, colors.primary]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.startBtn}
              >
                <Feather name="play" size={16} color="#fff" />
                <Text style={styles.startBtnText}>Start This Workout</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        )}

        {/* Category Filters */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Browse Plans</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categories}>
            {CATEGORIES.map((cat) => {
              const active = activeCategory === cat;
              return (
                <TouchableOpacity
                  key={cat}
                  onPress={() => { setActiveCategory(cat); Haptics.selectionAsync(); }}
                  activeOpacity={0.8}
                  style={[
                    styles.categoryPill,
                    { backgroundColor: active ? colors.primary : colors.card, borderColor: active ? colors.primary : colors.border },
                  ]}
                >
                  <Text style={[styles.categoryText, { color: active ? "#fff" : colors.mutedForeground }]}>{cat}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
          <View style={styles.workoutList}>
            {filtered.map((w) => (
              <WorkoutCard key={w.id} workout={w} onPress={() => handleOpenWorkout(w)} />
            ))}
          </View>
        </View>

        {/* Exercise Library */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Exercise Library</Text>
            <TouchableOpacity>
              <Text style={[styles.seeAll, { color: colors.primary }]}>See all</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.exerciseList}>
            {EXERCISES.map((ex) => (
              <TouchableOpacity
                key={ex.id}
                activeOpacity={0.8}
                style={[styles.exerciseItem, { backgroundColor: colors.card, borderColor: colors.border }]}
              >
                <View style={[styles.exerciseIcon, { backgroundColor: colors.surface }]}>
                  <Feather name={ex.icon} size={18} color={colors.primary} />
                </View>
                <View style={styles.exerciseInfo}>
                  <Text style={[styles.exerciseName, { color: colors.foreground }]}>{ex.name}</Text>
                  <Text style={[styles.exerciseMuscle, { color: colors.mutedForeground }]}>{ex.muscle}</Text>
                </View>
                <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: 20, gap: 20 },
  aiCard: { borderRadius: 20, padding: 20, gap: 14 },
  aiTop: { flexDirection: "row", alignItems: "center", gap: 12 },
  aiIconBox: { width: 48, height: 48, borderRadius: 14, backgroundColor: "rgba(255,255,255,0.2)", alignItems: "center", justifyContent: "center" },
  aiTextBox: { flex: 1, gap: 2 },
  aiTitle: { color: "#fff", fontFamily: "Inter_700Bold", fontSize: 17 },
  aiSubtitle: { color: "rgba(255,255,255,0.7)", fontFamily: "Inter_400Regular", fontSize: 13 },
  aiTip: { color: "rgba(255,255,255,0.85)", fontFamily: "Inter_400Regular", fontSize: 13, lineHeight: 19 },
  aiRow: { flexDirection: "row", gap: 10, alignItems: "center" },
  aiButton: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingVertical: 11,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  aiButtonText: { color: "#7C3AED", fontFamily: "Inter_700Bold", fontSize: 14 },
  coachBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(255,255,255,0.18)",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 11,
  },
  coachBtnText: { color: "rgba(255,255,255,0.9)", fontFamily: "Inter_600SemiBold", fontSize: 13 },
  section: { gap: 12 },
  sectionHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  sectionTitle: { fontFamily: "Inter_700Bold", fontSize: 18, letterSpacing: -0.3 },
  newBadge: { borderRadius: 20, paddingHorizontal: 8, paddingVertical: 3 },
  newBadgeText: { fontFamily: "Inter_700Bold", fontSize: 10, letterSpacing: 0.5 },
  seeAll: { fontFamily: "Inter_500Medium", fontSize: 13 },
  startBtn: {
    borderRadius: 14,
    paddingVertical: 13,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  startBtnText: { color: "#fff", fontFamily: "Inter_700Bold", fontSize: 15 },
  categories: { gap: 8, paddingVertical: 2 },
  categoryPill: { borderRadius: 20, paddingHorizontal: 14, paddingVertical: 7, borderWidth: 1 },
  categoryText: { fontFamily: "Inter_500Medium", fontSize: 13 },
  workoutList: { gap: 10 },
  exerciseList: { gap: 8 },
  exerciseItem: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    gap: 12,
  },
  exerciseIcon: { width: 40, height: 40, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  exerciseInfo: { flex: 1, gap: 2 },
  exerciseName: { fontFamily: "Inter_600SemiBold", fontSize: 14 },
  exerciseMuscle: { fontFamily: "Inter_400Regular", fontSize: 12 },
});
