import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useColors } from "@/hooks/useColors";

export interface WorkoutPlan {
  id: string;
  name: string;
  type: string;
  duration: number;
  exercises: number;
  difficulty: "beginner" | "intermediate" | "advanced";
  calories: number;
  accentColor: string;
}

interface WorkoutCardProps {
  workout: WorkoutPlan;
  onPress?: () => void;
  featured?: boolean;
}

const DIFFICULTY_LABEL: Record<string, string> = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
};

export function WorkoutCard({ workout, onPress, featured }: WorkoutCardProps) {
  const colors = useColors();

  if (featured) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.85}>
        <LinearGradient
          colors={[workout.accentColor, workout.accentColor + "99"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.featured}
        >
          <View style={styles.featuredTopRow}>
            <View style={styles.pill}>
              <Text style={styles.pillText}>{workout.type.toUpperCase()}</Text>
            </View>
            <Feather name="chevron-right" size={20} color="rgba(255,255,255,0.7)" />
          </View>
          <Text style={styles.featuredName}>{workout.name}</Text>
          <View style={styles.featuredStats}>
            <View style={styles.statItem}>
              <Feather name="clock" size={14} color="rgba(255,255,255,0.8)" />
              <Text style={styles.statText}>{workout.duration} min</Text>
            </View>
            <View style={styles.statItem}>
              <Feather name="zap" size={14} color="rgba(255,255,255,0.8)" />
              <Text style={styles.statText}>{workout.calories} kcal</Text>
            </View>
            <View style={styles.statItem}>
              <Feather name="list" size={14} color="rgba(255,255,255,0.8)" />
              <Text style={styles.statText}>{workout.exercises} exercises</Text>
            </View>
          </View>
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
    >
      <View style={[styles.colorBar, { backgroundColor: workout.accentColor }]} />
      <View style={styles.cardContent}>
        <Text style={[styles.cardName, { color: colors.foreground }]} numberOfLines={1}>{workout.name}</Text>
        <Text style={[styles.cardType, { color: colors.mutedForeground }]}>{DIFFICULTY_LABEL[workout.difficulty]}</Text>
        <View style={styles.cardStats}>
          <Text style={[styles.cardStat, { color: colors.mutedForeground }]}>
            <Feather name="clock" size={11} /> {workout.duration}m
          </Text>
          <Text style={[styles.cardStat, { color: colors.mutedForeground }]}>
            <Feather name="zap" size={11} /> {workout.calories}
          </Text>
        </View>
      </View>
      <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  featured: {
    borderRadius: 18,
    padding: 20,
    gap: 10,
    minHeight: 140,
    justifyContent: "space-between",
  },
  featuredTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  pill: {
    backgroundColor: "rgba(255,255,255,0.25)",
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  pillText: {
    color: "#fff",
    fontFamily: "Inter_600SemiBold",
    fontSize: 10,
    letterSpacing: 1,
  },
  featuredName: {
    color: "#fff",
    fontFamily: "Inter_700Bold",
    fontSize: 22,
    lineHeight: 28,
  },
  featuredStats: {
    flexDirection: "row",
    gap: 16,
  },
  statItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  statText: {
    color: "rgba(255,255,255,0.9)",
    fontFamily: "Inter_500Medium",
    fontSize: 13,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
    paddingRight: 14,
    gap: 12,
  },
  colorBar: {
    width: 4,
    alignSelf: "stretch",
    borderTopLeftRadius: 14,
    borderBottomLeftRadius: 14,
  },
  cardContent: {
    flex: 1,
    paddingVertical: 14,
    gap: 2,
  },
  cardName: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
  },
  cardType: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
  },
  cardStats: {
    flexDirection: "row",
    gap: 12,
    marginTop: 4,
  },
  cardStat: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
  },
});
