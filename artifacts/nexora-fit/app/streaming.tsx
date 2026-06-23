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

const CATEGORIES = ["All", "HIIT", "Yoga", "Pilates", "Dance", "Meditation", "Strength"];

interface FitnessClass {
  id: string;
  title: string;
  instructor: string;
  duration: number;
  level: "Beginner" | "Intermediate" | "Advanced";
  category: string;
  isLive: boolean;
  participants?: number;
  colors: [string, string];
  icon: keyof typeof Feather.glyphMap;
}

const CLASSES: FitnessClass[] = [
  { id: "1", title: "Morning Power Flow", instructor: "Carla Santos", duration: 45, level: "Intermediate", category: "Yoga", isLive: true, participants: 247, colors: ["#7C3AED", "#A78BFA"], icon: "wind" },
  { id: "2", title: "HIIT Blitz 30", instructor: "Marcus Green", duration: 30, level: "Advanced", category: "HIIT", isLive: true, participants: 183, colors: ["#F97316", "#FBBF24"], icon: "zap" },
  { id: "3", title: "Core Foundations", instructor: "Julia Park", duration: 25, level: "Beginner", category: "Pilates", isLive: false, colors: ["#10B981", "#34D399"], icon: "activity" },
  { id: "4", title: "Dance Cardio Party", instructor: "Bianca Torres", duration: 40, level: "Beginner", category: "Dance", isLive: false, colors: ["#EC4899", "#F43F5E"], icon: "music" },
  { id: "5", title: "Mindful Meditation", instructor: "David Chen", duration: 20, level: "Beginner", category: "Meditation", isLive: false, colors: ["#3B82F6", "#60A5FA"], icon: "moon" },
  { id: "6", title: "Heavy Lifting 101", instructor: "Jake Thompson", duration: 60, level: "Intermediate", category: "Strength", isLive: false, colors: ["#EF4444", "#F97316"], icon: "trending-up" },
  { id: "7", title: "Evening Wind Down", instructor: "Sara Liu", duration: 30, level: "Beginner", category: "Yoga", isLive: false, colors: ["#8B5CF6", "#C084FC"], icon: "sunset" },
  { id: "8", title: "Tabata Destroyer", instructor: "Marcus Green", duration: 25, level: "Advanced", category: "HIIT", isLive: false, colors: ["#F97316", "#EF4444"], icon: "flame" },
];

const LEVEL_COLOR: Record<string, string> = {
  Beginner: "#10B981",
  Intermediate: "#F97316",
  Advanced: "#EF4444",
};

function ClassCard({ cls, onPress, featured }: { cls: FitnessClass; onPress: () => void; featured?: boolean }) {
  const colors = useColors();

  if (featured) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.85}>
        <LinearGradient colors={cls.colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.featuredCard}>
          {cls.isLive && (
            <View style={styles.liveBadge}>
              <View style={styles.liveDot} />
              <Text style={styles.liveText}>LIVE</Text>
              <Text style={styles.liveCount}>{cls.participants?.toLocaleString()} watching</Text>
            </View>
          )}
          <View style={styles.featuredIconBox}>
            <Feather name={cls.icon} size={36} color="rgba(255,255,255,0.9)" />
          </View>
          <View style={styles.featuredInfo}>
            <Text style={styles.featuredTitle}>{cls.title}</Text>
            <Text style={styles.featuredInstructor}>{cls.instructor}</Text>
            <View style={styles.featuredMeta}>
              <View style={styles.metaTag}>
                <Feather name="clock" size={12} color="rgba(255,255,255,0.8)" />
                <Text style={styles.metaTagText}>{cls.duration} min</Text>
              </View>
              <View style={styles.metaTag}>
                <Feather name="bar-chart" size={12} color="rgba(255,255,255,0.8)" />
                <Text style={styles.metaTagText}>{cls.level}</Text>
              </View>
            </View>
          </View>
          <View style={styles.featuredPlayBtn}>
            <Feather name={cls.isLive ? "radio" : "play"} size={22} color={cls.colors[0]} />
          </View>
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.8} style={{ width: 180 }}>
      <LinearGradient colors={cls.colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.classThumb}>
        {cls.isLive && (
          <View style={styles.liveBadgeSmall}>
            <View style={styles.liveDot} />
            <Text style={styles.liveTextSmall}>LIVE</Text>
          </View>
        )}
        <Feather name={cls.icon} size={28} color="rgba(255,255,255,0.9)" />
        <View style={[styles.playCircle, { backgroundColor: "rgba(255,255,255,0.25)" }]}>
          <Feather name="play" size={16} color="#fff" />
        </View>
      </LinearGradient>
      <Text style={{ fontFamily: "Inter_600SemiBold", fontSize: 13, marginTop: 8 }} numberOfLines={1}>
        {cls.title}
      </Text>
      <Text style={{ fontFamily: "Inter_400Regular", fontSize: 11 }}>
        {cls.instructor} · {cls.duration}m
      </Text>
    </TouchableOpacity>
  );
}

export default function StreamingScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [activeCategory, setActiveCategory] = useState("All");

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const liveclasses = CLASSES.filter((c) => c.isLive);
  const filtered = (activeCategory === "All" ? CLASSES : CLASSES.filter((c) => c.category === activeCategory)).filter((c) => !c.isLive);

  function handlePress(cls: FitnessClass) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }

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
          <Text style={[styles.screenTitle, { color: colors.foreground }]}>Fitness Classes</Text>
          <TouchableOpacity activeOpacity={0.7}>
            <Feather name="search" size={22} color={colors.foreground} />
          </TouchableOpacity>
        </View>

        {/* Live Now */}
        {liveclasses.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.livePulse}>
                <View style={[styles.liveRing, { borderColor: colors.red }]} />
                <View style={[styles.liveDotLg, { backgroundColor: colors.red }]} />
              </View>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Live Now</Text>
            </View>
            {liveclasses.map((cls) => (
              <ClassCard key={cls.id} cls={cls} onPress={() => handlePress(cls)} featured />
            ))}
          </View>
        )}

        {/* Categories */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catList}>
          {CATEGORIES.map((cat) => {
            const active = activeCategory === cat;
            return (
              <TouchableOpacity
                key={cat}
                onPress={() => { setActiveCategory(cat); Haptics.selectionAsync(); }}
                activeOpacity={0.8}
                style={[styles.catPill, { backgroundColor: active ? colors.primary : colors.card, borderColor: active ? colors.primary : colors.border }]}
              >
                <Text style={[styles.catText, { color: active ? "#fff" : colors.mutedForeground }]}>{cat}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* On Demand */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>On Demand</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.classesList}>
            {filtered.map((cls) => (
              <View key={cls.id} style={{ marginRight: 12 }}>
                <ClassCard cls={cls} onPress={() => handlePress(cls)} />
                <Text style={[{ color: colors.foreground }]} />
              </View>
            ))}
          </ScrollView>
        </View>

        {/* Instructors */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Top Instructors</Text>
          <View style={styles.instructorList}>
            {[
              { name: "Carla Santos", specialty: "Yoga · Pilates", classes: 48, color: "#7C3AED" },
              { name: "Marcus Green", specialty: "HIIT · Strength", classes: 62, color: "#F97316" },
              { name: "Julia Park", specialty: "Pilates · Core", classes: 35, color: "#10B981" },
              { name: "Bianca Torres", specialty: "Dance · Cardio", classes: 29, color: "#EC4899" },
            ].map((inst) => (
              <TouchableOpacity
                key={inst.name}
                activeOpacity={0.8}
                style={[styles.instructorItem, { backgroundColor: colors.card, borderColor: colors.border }]}
              >
                <View style={[styles.instAvatar, { backgroundColor: inst.color }]}>
                  <Text style={styles.instAvatarText}>{inst.name.split(" ").map((n) => n[0]).join("")}</Text>
                </View>
                <View style={styles.instInfo}>
                  <Text style={[styles.instName, { color: colors.foreground }]}>{inst.name}</Text>
                  <Text style={[styles.instSpec, { color: colors.mutedForeground }]}>{inst.specialty}</Text>
                </View>
                <View style={[styles.instClassCount, { backgroundColor: inst.color + "20" }]}>
                  <Text style={[styles.instClassCountText, { color: inst.color }]}>{inst.classes} classes</Text>
                </View>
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
  headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  backBtn: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  screenTitle: { fontFamily: "Inter_700Bold", fontSize: 18 },
  section: { gap: 12 },
  sectionHeader: { flexDirection: "row", alignItems: "center", gap: 8 },
  livePulse: { position: "relative", width: 16, height: 16, alignItems: "center", justifyContent: "center" },
  liveRing: { position: "absolute", width: 16, height: 16, borderRadius: 8, borderWidth: 1.5, opacity: 0.5 },
  liveDotLg: { width: 8, height: 8, borderRadius: 4 },
  sectionTitle: { fontFamily: "Inter_700Bold", fontSize: 18, letterSpacing: -0.3 },
  featuredCard: {
    borderRadius: 20,
    padding: 20,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    minHeight: 120,
  },
  liveBadge: {
    position: "absolute",
    top: 14,
    left: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(239,68,68,0.9)",
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: "#fff" },
  liveText: { color: "#fff", fontFamily: "Inter_700Bold", fontSize: 10, letterSpacing: 1 },
  liveCount: { color: "rgba(255,255,255,0.85)", fontFamily: "Inter_400Regular", fontSize: 10 },
  featuredIconBox: {
    width: 72,
    height: 72,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  featuredInfo: { flex: 1, gap: 4 },
  featuredTitle: { color: "#fff", fontFamily: "Inter_700Bold", fontSize: 17, lineHeight: 22 },
  featuredInstructor: { color: "rgba(255,255,255,0.8)", fontFamily: "Inter_400Regular", fontSize: 13 },
  featuredMeta: { flexDirection: "row", gap: 10, marginTop: 4 },
  metaTag: { flexDirection: "row", alignItems: "center", gap: 4 },
  metaTagText: { color: "rgba(255,255,255,0.8)", fontFamily: "Inter_500Medium", fontSize: 12 },
  featuredPlayBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  catList: { gap: 8, paddingVertical: 4 },
  catPill: { borderRadius: 20, paddingHorizontal: 14, paddingVertical: 7, borderWidth: 1 },
  catText: { fontFamily: "Inter_500Medium", fontSize: 13 },
  classesList: { paddingVertical: 4 },
  classThumb: {
    width: 180,
    height: 120,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    gap: 8,
  },
  liveBadgeSmall: {
    position: "absolute",
    top: 10,
    left: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(239,68,68,0.9)",
    borderRadius: 20,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  liveTextSmall: { color: "#fff", fontFamily: "Inter_700Bold", fontSize: 9, letterSpacing: 1 },
  playCircle: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  instructorList: { gap: 10 },
  instructorItem: { flexDirection: "row", alignItems: "center", borderRadius: 14, borderWidth: 1, padding: 14, gap: 12 },
  instAvatar: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
  instAvatarText: { color: "#fff", fontFamily: "Inter_700Bold", fontSize: 16 },
  instInfo: { flex: 1, gap: 2 },
  instName: { fontFamily: "Inter_600SemiBold", fontSize: 14 },
  instSpec: { fontFamily: "Inter_400Regular", fontSize: 12 },
  instClassCount: { borderRadius: 20, paddingHorizontal: 10, paddingVertical: 5 },
  instClassCountText: { fontFamily: "Inter_600SemiBold", fontSize: 12 },
});
