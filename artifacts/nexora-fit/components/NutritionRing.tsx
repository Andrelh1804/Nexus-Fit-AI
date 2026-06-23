import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { useColors } from "@/hooks/useColors";

interface NutritionRingProps {
  consumed: number;
  goal: number;
  size?: number;
}

export function NutritionRing({ consumed, goal, size = 140 }: NutritionRingProps) {
  const colors = useColors();
  const radius = (size - 20) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.min(consumed / goal, 1);
  const strokeDashoffset = circumference * (1 - progress);
  const remaining = Math.max(goal - consumed, 0);
  const pct = Math.round(progress * 100);

  return (
    <View style={styles.container}>
      <Svg width={size} height={size}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={colors.border}
          strokeWidth={10}
          fill="transparent"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={consumed >= goal ? colors.emerald : colors.primary}
          strokeWidth={10}
          fill="transparent"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          rotation="-90"
          origin={`${size / 2}, ${size / 2}`}
        />
      </Svg>
      <View style={[styles.center, { width: size, height: size }]}>
        <Text style={[styles.pct, { color: colors.foreground }]}>{pct}%</Text>
        <Text style={[styles.remaining, { color: colors.mutedForeground }]}>{remaining} kcal left</Text>
      </View>
    </View>
  );
}

interface MacroBarProps {
  label: string;
  value: number;
  goal: number;
  color: string;
}

export function MacroBar({ label, value, goal, color }: MacroBarProps) {
  const colors = useColors();
  const progress = Math.min(value / goal, 1);

  return (
    <View style={styles.macroRow}>
      <View style={styles.macroLabelRow}>
        <Text style={[styles.macroLabel, { color: colors.foreground }]}>{label}</Text>
        <Text style={[styles.macroValue, { color: colors.mutedForeground }]}>{value}g / {goal}g</Text>
      </View>
      <View style={[styles.macroTrack, { backgroundColor: colors.border }]}>
        <View style={[styles.macroFill, { backgroundColor: color, width: `${progress * 100}%` }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
  },
  center: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
  },
  pct: {
    fontFamily: "Inter_700Bold",
    fontSize: 24,
  },
  remaining: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    marginTop: 2,
  },
  macroRow: {
    gap: 6,
  },
  macroLabelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  macroLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
  },
  macroValue: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
  },
  macroTrack: {
    height: 6,
    borderRadius: 3,
    overflow: "hidden",
  },
  macroFill: {
    height: "100%",
    borderRadius: 3,
  },
});
