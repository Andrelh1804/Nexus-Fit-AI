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
  { id: "1", name: "Construtor de Força", type: "Força", duration: 45, exercises: 6, difficulty: "intermediate", calories: 320, accentColor: "#7C3AED" },
  { id: "2", name: "HIIT Queima Gordura", type: "HIIT", duration: 30, exercises: 8, difficulty: "advanced", calories: 450, accentColor: "#F97316" },
  { id: "3", name: "Circuito Corpo Todo", type: "Circuito", duration: 40, exercises: 7, difficulty: "beginner", calories: 280, accentColor: "#10B981" },
  { id: "4", name: "Foco Membros Superiores", type: "Força", duration: 50, exercises: 8, difficulty: "intermediate", calories: 350, accentColor: "#3B82F6" },
  { id: "5", name: "Dia de Pernas", type: "Força", duration: 55, exercises: 7, difficulty: "advanced", calories: 380, accentColor: "#EF4444" },
  { id: "6", name: "Recuperação Ativa", type: "Mobilidade", duration: 25, exercises: 6, difficulty: "beginner", calories: 120, accentColor: "#F59E0B" },
];

const CATEGORIES = ["Todos", "Força", "HIIT", "Circuito", "Mobilidade"];

const EXERCISES = [
  { id: "1", name: "Agachamento com Barra", muscle: "Quadríceps", icon: "trending-up" as const },
  { id: "2", name: "Levantamento Terra Romano", muscle: "Isquiotibiais", icon: "trending-down" as const },
  { id: "3", name: "Supino Reto", muscle: "Peitoral", icon: "activity" as const },
  { id: "4", name: "Barra Fixa", muscle: "Costas", icon: "arrow-up" as const },
  { id: "5", name: "Desenvolvimento com Barra", muscle: "Ombros", icon: "chevrons-up" as const },
  { id: "6", name: "Mergulho (Dips)", muscle: "Tríceps", icon: "corner-right-down" as const },
];

const AI_TIPS = [
  "Com sua sequência atual, tente aumentar a carga em 2,5kg hoje.",
  "Sua recuperação está ótima — pronto para maior intensidade.",
  "Você treinou ombros 3x essa semana. Que tal um dia de pernas?",
  "Semana ideal para um deload — seu corpo precisa descansar.",
];

export default function TrainScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [activeCategory, setActiveCategory] = useState("All");
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiWorkout, setAiWorkout] = useState<WorkoutPlan | null>(null);

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const filtered = activeCategory === "Todos"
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
      name: "IA: Pico de Potência",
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
                <Text style={styles.aiTitle}>Gerador de Treino IA</Text>
                <Text style={styles.aiSubtitle}>Personalizado para seus objetivos</Text>
              </View>
            </View>
            <Text style={styles.aiTip}>{randomTip}</Text>
            <View style={styles.aiRow}>
              <View style={styles.aiButton}>
                {aiGenerating ? (
                  <Text style={styles.aiButtonText}>Gerando...</Text>
                ) : (
                  <>
                    <Feather name="zap" size={15} color="#7C3AED" />
                    <Text style={styles.aiButtonText}>Gerar Meu Treino</Text>
                  </>
                )}
              </View>
              <TouchableOpacity onPress={handleAICoach} activeOpacity={0.85} style={styles.coachBtn}>
                <Feather name="message-circle" size={16} color="rgba(255,255,255,0.9)" />
                <Text style={styles.coachBtnText}>Perguntar ao Coach</Text>
              </TouchableOpacity>
            </View>
          </LinearGradient>
        </TouchableOpacity>

        {/* AI Generated Result */}
        {aiWorkout && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Gerado Para Você</Text>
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
                <Text style={styles.startBtnText}>Iniciar Este Treino</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        )}

        {/* Category Filters */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Explorar Planos</Text>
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
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Biblioteca de Exercícios</Text>
            <TouchableOpacity>
              <Text style={[styles.seeAll, { color: colors.primary }]}>Ver todos</Text>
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
