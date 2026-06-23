import React, { useState } from "react";
import {
  Dimensions,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useUser, type Goal, type Experience } from "@/context/UserContext";
import { useColors } from "@/hooks/useColors";

const { width } = Dimensions.get("window");

const GOALS: { id: Goal; label: string; desc: string; icon: keyof typeof Feather.glyphMap }[] = [
  { id: "lose_weight", label: "Lose Weight", desc: "Burn fat, get lean", icon: "trending-down" },
  { id: "build_muscle", label: "Build Muscle", desc: "Gain strength and size", icon: "trending-up" },
  { id: "maintain", label: "Stay Fit", desc: "Maintain current shape", icon: "activity" },
  { id: "performance", label: "Performance", desc: "Boost athletic output", icon: "zap" },
];

const EXPERIENCE: { id: Experience; label: string; desc: string }[] = [
  { id: "beginner", label: "Beginner", desc: "Less than 1 year training" },
  { id: "intermediate", label: "Intermediate", desc: "1–3 years training" },
  { id: "advanced", label: "Advanced", desc: "3+ years training" },
];

const DAYS = [2, 3, 4, 5, 6];

export default function OnboardingScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { completeOnboarding } = useUser();

  const [step, setStep] = useState(0);
  const [goal, setGoal] = useState<Goal | null>(null);
  const [experience, setExperience] = useState<Experience | null>(null);
  const [daysPerWeek, setDaysPerWeek] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [weight, setWeight] = useState("");
  const [height, setHeight] = useState("");

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  function nextStep() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setStep((s) => s + 1);
  }

  function prevStep() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setStep((s) => s - 1);
  }

  async function handleFinish() {
    if (!goal || !experience || !daysPerWeek) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    await completeOnboarding({
      name: name.trim() || "Athlete",
      goal,
      experience,
      daysPerWeek,
      weight: parseFloat(weight) || 70,
      height: parseFloat(height) || 170,
      age: parseInt(age) || 25,
      gender: "male",
    });
    router.replace("/(tabs)");
  }

  const canProceed = [
    true,
    goal !== null,
    experience !== null,
    daysPerWeek !== null,
    true,
  ][step];

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <LinearGradient
        colors={[colors.violetDark + "66", "transparent"]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />

      <View style={[styles.header, { paddingTop: topPad + 12 }]}>
        {step > 0 && (
          <TouchableOpacity onPress={prevStep} style={styles.backBtn} activeOpacity={0.7}>
            <Feather name="chevron-left" size={24} color={colors.foreground} />
          </TouchableOpacity>
        )}
        <View style={styles.dots}>
          {[0, 1, 2, 3, 4].map((i) => (
            <View
              key={i}
              style={[styles.dot, { backgroundColor: i === step ? colors.primary : colors.border }]}
            />
          ))}
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: bottomPad + 120 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {step === 0 && (
          <View style={styles.stepContainer}>
            <LinearGradient
              colors={[colors.violet + "30", colors.emerald + "20"]}
              style={styles.iconCircle}
            >
              <Feather name="zap" size={48} color={colors.violetLight} />
            </LinearGradient>
            <Text style={[styles.stepTitle, { color: colors.foreground }]}>Welcome to{"\n"}Nexora Fit AI</Text>
            <Text style={[styles.stepSubtitle, { color: colors.mutedForeground }]}>
              Your AI-powered fitness coach. Let's personalize your experience in 60 seconds.
            </Text>
          </View>
        )}

        {step === 1 && (
          <View style={styles.stepContainer}>
            <Text style={[styles.stepTitle, { color: colors.foreground }]}>What's your{"\n"}main goal?</Text>
            <Text style={[styles.stepSubtitle, { color: colors.mutedForeground }]}>
              We'll tailor your workouts and nutrition plans accordingly.
            </Text>
            <View style={styles.grid}>
              {GOALS.map((g) => {
                const selected = goal === g.id;
                return (
                  <TouchableOpacity
                    key={g.id}
                    onPress={() => { setGoal(g.id); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
                    activeOpacity={0.8}
                    style={[
                      styles.optionCard,
                      {
                        backgroundColor: selected ? colors.primary + "22" : colors.card,
                        borderColor: selected ? colors.primary : colors.border,
                      },
                    ]}
                  >
                    <View style={[styles.optionIcon, { backgroundColor: selected ? colors.primary : colors.surface }]}>
                      <Feather name={g.icon} size={22} color={selected ? "#fff" : colors.mutedForeground} />
                    </View>
                    <Text style={[styles.optionLabel, { color: colors.foreground }]}>{g.label}</Text>
                    <Text style={[styles.optionDesc, { color: colors.mutedForeground }]}>{g.desc}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}

        {step === 2 && (
          <View style={styles.stepContainer}>
            <Text style={[styles.stepTitle, { color: colors.foreground }]}>Your experience{"\n"}level</Text>
            <Text style={[styles.stepSubtitle, { color: colors.mutedForeground }]}>
              Be honest — we'll start you at the right intensity.
            </Text>
            <View style={styles.list}>
              {EXPERIENCE.map((e) => {
                const selected = experience === e.id;
                return (
                  <TouchableOpacity
                    key={e.id}
                    onPress={() => { setExperience(e.id); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
                    activeOpacity={0.8}
                    style={[
                      styles.listOption,
                      {
                        backgroundColor: selected ? colors.primary + "22" : colors.card,
                        borderColor: selected ? colors.primary : colors.border,
                      },
                    ]}
                  >
                    <View style={styles.listOptionContent}>
                      <Text style={[styles.listOptionLabel, { color: colors.foreground }]}>{e.label}</Text>
                      <Text style={[styles.listOptionDesc, { color: colors.mutedForeground }]}>{e.desc}</Text>
                    </View>
                    {selected && <Feather name="check-circle" size={20} color={colors.primary} />}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}

        {step === 3 && (
          <View style={styles.stepContainer}>
            <Text style={[styles.stepTitle, { color: colors.foreground }]}>How many days{"\n"}per week?</Text>
            <Text style={[styles.stepSubtitle, { color: colors.mutedForeground }]}>
              We'll build your training schedule around your availability.
            </Text>
            <View style={styles.daysRow}>
              {DAYS.map((d) => {
                const selected = daysPerWeek === d;
                return (
                  <TouchableOpacity
                    key={d}
                    onPress={() => { setDaysPerWeek(d); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
                    activeOpacity={0.8}
                    style={[
                      styles.dayBtn,
                      {
                        backgroundColor: selected ? colors.primary : colors.card,
                        borderColor: selected ? colors.primary : colors.border,
                      },
                    ]}
                  >
                    <Text style={[styles.dayNum, { color: selected ? "#fff" : colors.foreground }]}>{d}</Text>
                    <Text style={[styles.dayLabel, { color: selected ? "rgba(255,255,255,0.8)" : colors.mutedForeground }]}>days</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}

        {step === 4 && (
          <View style={styles.stepContainer}>
            <Text style={[styles.stepTitle, { color: colors.foreground }]}>Almost there!{"\n"}Tell us about you</Text>
            <Text style={[styles.stepSubtitle, { color: colors.mutedForeground }]}>
              This helps our AI calibrate your personalized plans.
            </Text>
            <View style={styles.form}>
              <View style={styles.inputGroup}>
                <Text style={[styles.inputLabel, { color: colors.mutedForeground }]}>Your name</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
                  value={name}
                  onChangeText={setName}
                  placeholder="e.g. Alex"
                  placeholderTextColor={colors.mutedForeground}
                />
              </View>
              <View style={styles.inputRow}>
                <View style={[styles.inputGroup, { flex: 1 }]}>
                  <Text style={[styles.inputLabel, { color: colors.mutedForeground }]}>Age</Text>
                  <TextInput
                    style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
                    value={age}
                    onChangeText={setAge}
                    placeholder="25"
                    placeholderTextColor={colors.mutedForeground}
                    keyboardType="number-pad"
                  />
                </View>
                <View style={[styles.inputGroup, { flex: 1 }]}>
                  <Text style={[styles.inputLabel, { color: colors.mutedForeground }]}>Weight (kg)</Text>
                  <TextInput
                    style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
                    value={weight}
                    onChangeText={setWeight}
                    placeholder="70"
                    placeholderTextColor={colors.mutedForeground}
                    keyboardType="decimal-pad"
                  />
                </View>
                <View style={[styles.inputGroup, { flex: 1 }]}>
                  <Text style={[styles.inputLabel, { color: colors.mutedForeground }]}>Height (cm)</Text>
                  <TextInput
                    style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
                    value={height}
                    onChangeText={setHeight}
                    placeholder="170"
                    placeholderTextColor={colors.mutedForeground}
                    keyboardType="decimal-pad"
                  />
                </View>
              </View>
            </View>
          </View>
        )}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: bottomPad + 16 }]}>
        <TouchableOpacity
          onPress={step === 4 ? handleFinish : nextStep}
          activeOpacity={0.85}
          disabled={!canProceed}
          style={{ opacity: canProceed ? 1 : 0.4 }}
        >
          <LinearGradient
            colors={[colors.violetDark, colors.primary]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.cta}
          >
            <Text style={styles.ctaText}>{step === 4 ? "Start Training" : "Continue"}</Text>
            <Feather name={step === 4 ? "zap" : "arrow-right"} size={18} color="#fff" />
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    paddingHorizontal: 24,
    paddingBottom: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  backBtn: {
    position: "absolute",
    left: 24,
    padding: 4,
  },
  dots: { flexDirection: "row", gap: 6 },
  dot: { width: 6, height: 6, borderRadius: 3 },
  content: { paddingHorizontal: 24, paddingTop: 24 },
  stepContainer: { gap: 24 },
  iconCircle: {
    width: 100,
    height: 100,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "flex-start",
  },
  stepTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 32,
    lineHeight: 40,
    letterSpacing: -0.5,
  },
  stepSubtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 15,
    lineHeight: 22,
  },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  optionCard: {
    width: (width - 60) / 2,
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 16,
    gap: 10,
  },
  optionIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  optionLabel: { fontFamily: "Inter_600SemiBold", fontSize: 15 },
  optionDesc: { fontFamily: "Inter_400Regular", fontSize: 12 },
  list: { gap: 12 },
  listOption: {
    borderRadius: 14,
    borderWidth: 1.5,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  listOptionContent: { flex: 1, gap: 2 },
  listOptionLabel: { fontFamily: "Inter_600SemiBold", fontSize: 16 },
  listOptionDesc: { fontFamily: "Inter_400Regular", fontSize: 13 },
  daysRow: { flexDirection: "row", gap: 10, flexWrap: "wrap" },
  dayBtn: {
    width: 64,
    height: 80,
    borderRadius: 16,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
  },
  dayNum: { fontFamily: "Inter_700Bold", fontSize: 24 },
  dayLabel: { fontFamily: "Inter_400Regular", fontSize: 11 },
  form: { gap: 16 },
  inputGroup: { gap: 6 },
  inputRow: { flexDirection: "row", gap: 10 },
  inputLabel: { fontFamily: "Inter_500Medium", fontSize: 12, letterSpacing: 0.3 },
  input: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: "Inter_400Regular",
    fontSize: 15,
  },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 24,
  },
  cta: {
    borderRadius: 16,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  ctaText: {
    color: "#fff",
    fontFamily: "Inter_700Bold",
    fontSize: 16,
  },
});
