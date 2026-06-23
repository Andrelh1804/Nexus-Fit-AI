import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";

interface MetricCardProps {
  icon: keyof typeof Feather.glyphMap;
  value: string;
  label: string;
  color?: string;
  small?: boolean;
}

export function MetricCard({ icon, value, label, color, small }: MetricCardProps) {
  const colors = useColors();
  const iconColor = color ?? colors.primary;

  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={[styles.iconContainer, { backgroundColor: iconColor + "22" }]}>
        <Feather name={icon} size={small ? 14 : 18} color={iconColor} />
      </View>
      <Text style={[styles.value, { color: colors.foreground, fontSize: small ? 16 : 20 }]}>{value}</Text>
      <Text style={[styles.label, { color: colors.mutedForeground, fontSize: small ? 10 : 11 }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: 14,
    padding: 14,
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  value: {
    fontFamily: "Inter_700Bold",
    lineHeight: 24,
  },
  label: {
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
});
