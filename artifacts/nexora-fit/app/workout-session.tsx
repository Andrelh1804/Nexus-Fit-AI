import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useUser } from "@/context/UserContext";
import { useColors } from "@/hooks/useColors";

interface Exercise {
  id: string;
  name: string;
  muscle: string;
  sets: number;
  reps: string;
  rest: number;
  weight?: string;
}

const WORKOUTS: Record<string, { name: string; calories: number; accentColor: string; exercises: Exercise[] }> = {
  "1": {
    name: "Strength Builder",
    calories: 320,
    accentColor: "#7C3AED",
    exercises: [
      { id: "1", name: "Barbell Squat", muscle: "Quadriceps", sets: 4, reps: "8-10", rest: 90, weight: "80 kg" },
      { id: "2", name: "Romanian Deadlift", muscle: "Hamstrings", sets: 3, reps: "10-12", rest: 90, weight: "70 kg" },
      { id: "3", name: "Bench Press", muscle: "Chest", sets: 4, reps: "8-10", rest: 90, weight: "60 kg" },
      { id: "4", name: "Pull-ups", muscle: "Back", sets: 3, reps: "6-8", rest: 60 },
      { id: "5", name: "Overhead Press", muscle: "Shoulders", sets: 3, reps: "10-12", rest: 75, weight: "40 kg" },
      { id: "6", name: "Dips", muscle: "Triceps", sets: 3, reps: "12-15", rest: 60 },
    ],
  },
  "2": {
    name: "Fat Burn HIIT",
    calories: 450,
    accentColor: "#F97316",
    exercises: [
      { id: "1", name: "Burpees", muscle: "Full Body", sets: 4, reps: "15", rest: 30 },
      { id: "2", name: "Jump Squats", muscle: "Legs", sets: 4, reps: "20", rest: 30 },
      { id: "3", name: "Mountain Climbers", muscle: "Core", sets: 3, reps: "30s", rest: 20 },
      { id: "4", name: "Box Jumps", muscle: "Legs", sets: 4, reps: "12", rest: 45 },
      { id: "5", name: "Kettlebell Swings", muscle: "Glutes", sets: 4, reps: "20", rest: 30 },
      { id: "6", name: "Battle Rope Waves", muscle: "Arms", sets: 3, reps: "30s", rest: 30 },
      { id: "7", name: "Sprint Intervals", muscle: "Cardio", sets: 6, reps: "20s on/40s off", rest: 0 },
      { id: "8", name: "Cool Down Stretch", muscle: "Full Body", sets: 1, reps: "5 min", rest: 0 },
    ],
  },
  default: {
    name: "AI Generated Workout",
    calories: 340,
    accentColor: "#7C3AED",
    exercises: [
      { id: "1", name: "Warm-up Jog", muscle: "Cardio", sets: 1, reps: "5 min", rest: 0 },
      { id: "2", name: "Goblet Squat", muscle: "Quadriceps", sets: 4, reps: "12", rest: 60, weight: "20 kg" },
      { id: "3", name: "Push-ups", muscle: "Chest", sets: 4, reps: "15-20", rest: 45 },
      { id: "4", name: "Dumbbell Row", muscle: "Back", sets: 3, reps: "12 each", rest: 60, weight: "15 kg" },
      { id: "5", name: "Lunges", muscle: "Legs", sets: 3, reps: "10 each", rest: 60 },
      { id: "6", name: "Plank Hold", muscle: "Core", sets: 3, reps: "45s", rest: 30 },
      { id: "7", name: "Cool Down Stretch", muscle: "Full Body", sets: 1, reps: "5 min", rest: 0 },
    ],
  },
};

function pad(n: number) {
  return String(n).padStart(2, "0");
}

export default function WorkoutSessionScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ id?: string }>();
  const { markWorkoutDone, addXP } = useUser();

  const workoutId = params.id ?? "default";
  const workout = WORKOUTS[workoutId] ?? WORKOUTS.default;

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const [currentExercise, setCurrentExercise] = useState(0);
  const [currentSet, setCurrentSet] = useState(1);
  const [completedSets, setCompletedSets] = useState<Record<string, number[]>>({});
  const [phase, setPhase] = useState<"exercise" | "rest" | "done">("exercise");
  const [restSeconds, setRestSeconds] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const elapsedRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const restRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    elapsedRef.current = setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => { if (elapsedRef.current) clearInterval(elapsedRef.current); };
  }, []);

  const startRest = useCallback((seconds: number) => {
    setPhase("rest");
    setRestSeconds(seconds);
    if (restRef.current) clearInterval(restRef.current);
    restRef.current = setInterval(() => {
      setRestSeconds((s) => {
        if (s <= 1) {
          clearInterval(restRef.current!);
          setPhase("exercise");
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  }, []);

  useEffect(() => () => { if (restRef.current) clearInterval(restRef.current); }, []);

  const ex = workout.exercises[currentExercise];

  function handleCompleteSet() {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const exSets = completedSets[ex.id] ?? [];
    const updatedSets = [...exSets, currentSet];
    setCompletedSets((prev) => ({ ...prev, [ex.id]: updatedSets }));

    if (currentSet < ex.sets) {
      setCurrentSet((s) => s + 1);
      if (ex.rest > 0) startRest(ex.rest);
    } else {
      if (currentExercise < workout.exercises.length - 1) {
        setCurrentExercise((i) => i + 1);
        setCurrentSet(1);
        if (ex.rest > 0) startRest(ex.rest);
      } else {
        setPhase("done");
        if (elapsedRef.current) clearInterval(elapsedRef.current);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        markWorkoutDone(workout.calories);
      }
    }
  }

  function handleSkip() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (currentExercise < workout.exercises.length - 1) {
      setCurrentExercise((i) => i + 1);
      setCurrentSet(1);
      if (restRef.current) clearInterval(restRef.current);
      setPhase("exercise");
    } else {
      setPhase("done");
      if (elapsedRef.current) clearInterval(elapsedRef.current);
      markWorkoutDone(workout.calories);
    }
  }

  function handleFinish() {
    router.back();
  }

  const totalSetsCompleted = Object.values(completedSets).reduce((a, b) => a + b.length, 0);
  const totalSets = workout.exercises.reduce((a, ex) => a + ex.sets, 0);
  const overallProgress = totalSets > 0 ? totalSetsCompleted / totalSets : 0;

  if (phase === "done") {
    return (
      <View style={[styles.root, { backgroundColor: colors.background }]}>
        <LinearGradient
          colors={["#0D0521", "#1A0A3D", "#08090F"]}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />
        <View style={[styles.doneContainer, { paddingTop: topPad + 40, paddingBottom: bottomPad + 40 }]}>
          <LinearGradient
            colors={[workout.accentColor + "44", workout.accentColor + "11"]}
            style={styles.doneIconCircle}
          >
            <Feather name="check-circle" size={60} color={workout.accentColor} />
          </LinearGradient>
          <Text style={[styles.doneTitle, { color: colors.foreground }]}>Workout{"\n"}Complete!</Text>
          <View style={styles.doneSummary}>
            {[
              { icon: "clock" as const, label: "Duration", value: `${Math.floor(elapsed / 60)}m ${elapsed % 60}s` },
              { icon: "zap" as const, label: "Calories", value: `${workout.calories} kcal` },
              { icon: "award" as const, label: "XP Earned", value: "+150 XP" },
            ].map(({ icon, label, value }) => (
              <View key={label} style={[styles.doneStat, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Feather name={icon} size={20} color={workout.accentColor} />
                <Text style={[styles.doneStatVal, { color: colors.foreground }]}>{value}</Text>
                <Text style={[styles.doneStatLabel, { color: colors.mutedForeground }]}>{label}</Text>
              </View>
            ))}
          </View>
          <TouchableOpacity onPress={handleFinish} activeOpacity={0.85}>
            <LinearGradient
              colors={[workout.accentColor + "CC", workout.accentColor]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.doneBtn}
            >
              <Text style={styles.doneBtnText}>Back to Home</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.topBar, { paddingTop: topPad + 8 }]}>
        <TouchableOpacity onPress={() => router.back()} activeOpacity={0.7} style={styles.closeBtn}>
          <Feather name="x" size={22} color={colors.mutedForeground} />
        </TouchableOpacity>
        <View style={styles.timerRow}>
          <Feather name="clock" size={14} color={colors.mutedForeground} />
          <Text style={[styles.timerText, { color: colors.foreground }]}>
            {pad(Math.floor(elapsed / 60))}:{pad(elapsed % 60)}
          </Text>
        </View>
        <TouchableOpacity onPress={handleSkip} activeOpacity={0.7} style={styles.skipBtn}>
          <Text style={[styles.skipText, { color: colors.mutedForeground }]}>Skip</Text>
          <Feather name="chevron-right" size={15} color={colors.mutedForeground} />
        </TouchableOpacity>
      </View>

      {/* Overall Progress */}
      <View style={[styles.progressBar, { backgroundColor: colors.border }]}>
        <View style={[styles.progressFill, { backgroundColor: workout.accentColor, width: `${overallProgress * 100}%` }]} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scroll, { paddingBottom: bottomPad + 120 }]}
      >
        {/* Exercise Header */}
        <View style={[styles.exerciseHeader, { paddingHorizontal: 20 }]}>
          <Text style={[styles.exerciseCount, { color: colors.mutedForeground }]}>
            Exercise {currentExercise + 1} of {workout.exercises.length}
          </Text>
          <View style={[styles.musclePill, { backgroundColor: workout.accentColor + "22" }]}>
            <Text style={[styles.musclePillText, { color: workout.accentColor }]}>{ex.muscle}</Text>
          </View>
        </View>
        <Text style={[styles.exerciseName, { color: colors.foreground, paddingHorizontal: 20 }]}>{ex.name}</Text>

        {/* Set & Reps */}
        <LinearGradient
          colors={[workout.accentColor + "33", workout.accentColor + "11"]}
          style={styles.repCard}
        >
          <View style={styles.repRow}>
            <View style={styles.repBlock}>
              <Text style={[styles.repNum, { color: workout.accentColor }]}>{ex.reps}</Text>
              <Text style={[styles.repLabel, { color: colors.mutedForeground }]}>Reps</Text>
            </View>
            <View style={[styles.repDivider, { backgroundColor: workout.accentColor + "33" }]} />
            <View style={styles.repBlock}>
              <Text style={[styles.repNum, { color: workout.accentColor }]}>{currentSet}/{ex.sets}</Text>
              <Text style={[styles.repLabel, { color: colors.mutedForeground }]}>Set</Text>
            </View>
            {ex.weight && (
              <>
                <View style={[styles.repDivider, { backgroundColor: workout.accentColor + "33" }]} />
                <View style={styles.repBlock}>
                  <Text style={[styles.repNum, { color: workout.accentColor }]}>{ex.weight}</Text>
                  <Text style={[styles.repLabel, { color: colors.mutedForeground }]}>Weight</Text>
                </View>
              </>
            )}
          </View>
        </LinearGradient>

        {/* Rest Timer */}
        {phase === "rest" && (
          <View style={[styles.restCard, { backgroundColor: colors.card, borderColor: colors.border, marginHorizontal: 20 }]}>
            <Feather name="coffee" size={22} color={colors.emerald} />
            <Text style={[styles.restTitle, { color: colors.foreground }]}>Rest</Text>
            <Text style={[styles.restSeconds, { color: colors.emerald }]}>{restSeconds}s</Text>
          </View>
        )}

        {/* Set Checkboxes */}
        <View style={[styles.setsContainer, { paddingHorizontal: 20 }]}>
          <Text style={[styles.setsLabel, { color: colors.mutedForeground }]}>Sets</Text>
          <View style={styles.setsRow}>
            {Array.from({ length: ex.sets }).map((_, i) => {
              const done = (completedSets[ex.id] ?? []).includes(i + 1);
              const active = i + 1 === currentSet && phase === "exercise";
              return (
                <View
                  key={i}
                  style={[
                    styles.setDot,
                    {
                      backgroundColor: done ? workout.accentColor : active ? workout.accentColor + "33" : colors.surface,
                      borderColor: active || done ? workout.accentColor : colors.border,
                      borderWidth: active ? 2 : 1,
                    },
                  ]}
                >
                  {done && <Feather name="check" size={12} color="#fff" />}
                  {!done && <Text style={[styles.setDotText, { color: active ? workout.accentColor : colors.mutedForeground }]}>{i + 1}</Text>}
                </View>
              );
            })}
          </View>
        </View>

        {/* Upcoming Exercises */}
        {workout.exercises.length > currentExercise + 1 && (
          <View style={{ paddingHorizontal: 20, gap: 8 }}>
            <Text style={[styles.upcomingLabel, { color: colors.mutedForeground }]}>Up Next</Text>
            {workout.exercises.slice(currentExercise + 1, currentExercise + 3).map((uEx, idx) => (
              <View key={uEx.id} style={[styles.upcomingItem, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Text style={[styles.upcomingIdx, { color: colors.mutedForeground }]}>{currentExercise + idx + 2}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.upcomingName, { color: colors.foreground }]}>{uEx.name}</Text>
                  <Text style={[styles.upcomingMeta, { color: colors.mutedForeground }]}>{uEx.sets} sets · {uEx.reps} reps</Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Complete Set CTA */}
      <View style={[styles.ctaContainer, { paddingBottom: bottomPad + 16 }]}>
        <TouchableOpacity
          onPress={handleCompleteSet}
          activeOpacity={0.85}
          disabled={phase === "rest"}
          style={{ opacity: phase === "rest" ? 0.5 : 1 }}
        >
          <LinearGradient
            colors={[workout.accentColor + "CC", workout.accentColor]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.completeBtn}
          >
            <Feather name="check" size={20} color="#fff" />
            <Text style={styles.completeBtnText}>
              {phase === "rest" ? `Resting... ${restSeconds}s` : "Set Complete"}
            </Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  topBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingBottom: 12 },
  closeBtn: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  timerRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  timerText: { fontFamily: "Inter_700Bold", fontSize: 18, fontVariant: ["tabular-nums"] },
  skipBtn: { flexDirection: "row", alignItems: "center", gap: 2 },
  skipText: { fontFamily: "Inter_500Medium", fontSize: 13 },
  progressBar: { height: 3, marginHorizontal: 0 },
  progressFill: { height: "100%", borderRadius: 2 },
  scroll: { paddingTop: 24, gap: 20 },
  exerciseHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  exerciseCount: { fontFamily: "Inter_400Regular", fontSize: 13 },
  musclePill: { borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  musclePillText: { fontFamily: "Inter_600SemiBold", fontSize: 12 },
  exerciseName: { fontFamily: "Inter_700Bold", fontSize: 28, letterSpacing: -0.5, lineHeight: 34 },
  repCard: { marginHorizontal: 20, borderRadius: 18, padding: 24 },
  repRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-around" },
  repBlock: { alignItems: "center", gap: 4 },
  repNum: { fontFamily: "Inter_700Bold", fontSize: 32 },
  repLabel: { fontFamily: "Inter_400Regular", fontSize: 13 },
  repDivider: { width: 1, height: 50 },
  restCard: { borderRadius: 16, borderWidth: 1, padding: 20, alignItems: "center", gap: 8, flexDirection: "row", justifyContent: "center" },
  restTitle: { fontFamily: "Inter_700Bold", fontSize: 18 },
  restSeconds: { fontFamily: "Inter_700Bold", fontSize: 32, fontVariant: ["tabular-nums"] },
  setsContainer: { gap: 10 },
  setsLabel: { fontFamily: "Inter_500Medium", fontSize: 13 },
  setsRow: { flexDirection: "row", gap: 8 },
  setDot: { width: 44, height: 44, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  setDotText: { fontFamily: "Inter_700Bold", fontSize: 16 },
  upcomingLabel: { fontFamily: "Inter_500Medium", fontSize: 13 },
  upcomingItem: { flexDirection: "row", alignItems: "center", borderRadius: 12, borderWidth: 1, padding: 12, gap: 12 },
  upcomingIdx: { fontFamily: "Inter_700Bold", fontSize: 16, width: 24 },
  upcomingName: { fontFamily: "Inter_600SemiBold", fontSize: 14 },
  upcomingMeta: { fontFamily: "Inter_400Regular", fontSize: 12 },
  ctaContainer: { position: "absolute", bottom: 0, left: 0, right: 0, paddingHorizontal: 20 },
  completeBtn: {
    borderRadius: 16,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  completeBtnText: { color: "#fff", fontFamily: "Inter_700Bold", fontSize: 17 },
  doneContainer: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 32, gap: 28 },
  doneIconCircle: { width: 120, height: 120, borderRadius: 40, alignItems: "center", justifyContent: "center" },
  doneTitle: { fontFamily: "Inter_700Bold", fontSize: 36, textAlign: "center", letterSpacing: -1, lineHeight: 44 },
  doneSummary: { flexDirection: "row", gap: 12, width: "100%" },
  doneStat: { flex: 1, borderRadius: 16, borderWidth: 1, padding: 16, alignItems: "center", gap: 6 },
  doneStatVal: { fontFamily: "Inter_700Bold", fontSize: 16 },
  doneStatLabel: { fontFamily: "Inter_400Regular", fontSize: 11 },
  doneBtn: { borderRadius: 16, paddingVertical: 16, paddingHorizontal: 48, alignItems: "center" },
  doneBtnText: { color: "#fff", fontFamily: "Inter_700Bold", fontSize: 17 },
});
