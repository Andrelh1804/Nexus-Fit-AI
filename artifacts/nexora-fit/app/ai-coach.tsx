import React, { useRef, useState } from "react";
import {
  KeyboardAvoidingView,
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
import { useUser } from "@/context/UserContext";
import { useColors } from "@/hooks/useColors";

interface Message {
  id: string;
  role: "assistant" | "user";
  content: string;
  timestamp: Date;
}

const QUICK_QUESTIONS = [
  "How do I build muscle faster?",
  "What should I eat before training?",
  "Help me break a plateau",
  "How many rest days do I need?",
  "Best exercises for fat loss?",
  "How to improve my recovery?",
];

function getCoachResponse(question: string, goal: string, experience: string, streak: number): string {
  const q = question.toLowerCase();

  if (q.includes("muscle") || q.includes("build") || q.includes("gain")) {
    return `To maximize muscle growth for your ${experience} level:\n\n• **Progressive overload** is king — add 2.5kg or 1 rep each week\n• Aim for **1.6–2.2g of protein per kg** of bodyweight daily\n• Train each muscle group **2× per week** with sufficient volume (10–20 sets)\n• Sleep 7–9 hours — growth happens during recovery, not in the gym\n• Consider a slight caloric surplus (+200–300 kcal/day)\n\nWith your ${streak}-day streak, you're building great habits. Keep it consistent and results will follow!`;
  }

  if (q.includes("fat") || q.includes("lose") || q.includes("weight") || q.includes("cut")) {
    return `For effective fat loss at your level:\n\n• Create a **moderate caloric deficit** of 300–500 kcal/day — don't go too aggressive\n• **Keep protein high** (1.8–2.2g/kg) to preserve muscle mass\n• Combine **strength training + HIIT** — this is the most efficient combination\n• Track your meals for 2 weeks to understand your patterns\n• Prioritize sleep — poor sleep increases cortisol and makes fat loss harder\n\nYour current goal aligns perfectly. The HIIT workouts in your plan are great for this!`;
  }

  if (q.includes("eat") || q.includes("food") || q.includes("nutrition") || q.includes("diet") || q.includes("before")) {
    if (q.includes("before") || q.includes("pre")) {
      return `**Pre-workout nutrition** (60–90 min before training):\n\n• **Carbs + Protein** is the ideal combo\n• Try: oatmeal + banana + protein shake, or rice + chicken\n• Avoid high-fat meals right before training (slows digestion)\n• Stay hydrated — drink 400–600ml of water beforehand\n\n**Quick options (30 min before):**\n• Banana + protein bar\n• Rice cake + peanut butter\n• Greek yogurt + honey\n\nTrack your meals in the Nutrition tab to optimize your timing!`;
    }
    return `**Nutrition fundamentals** for your goal:\n\n• **Calories first** — get your total intake right before worrying about timing\n• **Protein**: 1.6–2.2g per kg bodyweight (prioritize this)\n• **Carbs**: fuel for training — don't fear them\n• **Fats**: essential for hormones — 0.8–1g per kg minimum\n• Eat whole foods 80% of the time, leave 20% for flexibility\n\nUse the Nutrition tab to track your macros — consistency over perfection is the goal!`;
  }

  if (q.includes("plateau") || q.includes("stuck") || q.includes("progress") || q.includes("stagna")) {
    return `Plateaus are normal and actually a sign of progress! Here's how to break through:\n\n**Training adjustments:**\n• Increase weight by even 1–2.5kg\n• Change rep ranges (if doing 8-10, try 12-15)\n• Add a new exercise variation\n• Try a different training split for 4 weeks\n\n**Recovery check:**\n• Are you sleeping 7–9 hours?\n• Are you stressed? Cortisol kills progress\n• Try a **1-week deload** — reduce volume by 50%\n\n**Nutrition:**\n• Recount your calories — needs change as you progress\n• Make sure protein is high enough\n\nWith ${streak} days of consistency, a 1-week deload followed by a new program could be exactly what you need!`;
  }

  if (q.includes("rest") || q.includes("recovery") || q.includes("sleep")) {
    return `**Recovery is where gains actually happen** — this is often overlooked:\n\n• **For ${experience}s**: ${experience === "beginner" ? "2–3 rest days per week is ideal" : experience === "intermediate" ? "1–2 full rest days, plus active recovery days" : "1 full rest day minimum, with 1–2 active recovery days"}\n• Sleep 7–9 hours — GH is released during deep sleep\n• Manage stress — high cortisol = poor recovery\n\n**Active recovery options:**\n• Light walking, yoga, or swimming\n• Foam rolling and stretching\n• Cold shower contrast therapy\n\n**Signs you're under-recovered:**\n• Performance is dropping\n• Mood is consistently low\n• You feel \"heavy\" in workouts\n\nCheck the Progress tab — your HRV and sleep correlation can guide this!`;
  }

  if (q.includes("hiit") || q.includes("cardio") || q.includes("interval")) {
    return `**HIIT for fat loss** is extremely effective — here's how to do it right:\n\n• **Frequency**: 2–3× per week maximum (it's taxing on the CNS)\n• **Session length**: 20–30 minutes is enough — quality over quantity\n• **Work:Rest ratio**: 20s on / 40s off for beginners, 30s/30s for intermediate+\n\n**Best HIIT exercises:**\n• Burpees, battle ropes, sprint intervals\n• Kettlebell swings, box jumps\n• Cycling or rowing sprints\n\n**Don't neglect strength training** — combining both gives the best body composition results.\n\nYour Fat Burn HIIT workout in the Train tab is perfectly structured for this!`;
  }

  // Default response based on goal
  const goalResponses: Record<string, string> = {
    lose_weight: `As your AI coach focused on **fat loss**, here are my top recommendations:\n\n• Prioritize a **caloric deficit of 300–500 kcal** daily — sustainable and muscle-preserving\n• **Strength train 3–4×/week** — muscle burns more calories at rest\n• Add 1–2 HIIT sessions per week for extra calorie burn\n• Track your meals consistently in the Nutrition tab\n• Walk 8,000–10,000 steps daily — it adds up significantly\n\nWith your current ${streak}-day streak, you're building momentum. Keep going — fat loss is a marathon, not a sprint!`,
    build_muscle: `As your AI coach focused on **muscle building**, here are my top recommendations:\n\n• Train with **progressive overload** — log your weights and beat them next session\n• Eat at a **caloric surplus** (+200–300 kcal/day) with high protein\n• Get **7–9 hours of sleep** — GH peaks during deep sleep\n• Use the compound lifts as your foundation: squat, deadlift, bench, overhead press\n• Be patient — natural muscle gain is 1–2 lbs/month when optimized\n\nYour ${streak}-day streak shows great dedication. Consistency is your biggest advantage!`,
    maintain: `As your AI coach focused on **maintaining fitness**, here are my top recommendations:\n\n• Keep training **3–4×/week** with a mix of strength and cardio\n• Eat at maintenance calories — use the Nutrition tab to stay on track\n• Focus on performance improvements: more reps, better form, new PRs\n• Introduce variety every 8–12 weeks to prevent mental and physical stagnation\n• Track your body composition, not just weight\n\nMaintaining is underrated — you're building a lifetime of health!`,
    performance: `As your AI coach focused on **athletic performance**, here are my top recommendations:\n\n• Periodize your training: mesocycles of **accumulation → intensification → realization**\n• Prioritize **sport-specific movements** alongside strength work\n• Nutrition timing matters more at your level — carb around training\n• Track **HRV daily** — it's the best indicator of recovery readiness\n• Add mobility and movement quality work — this pays dividends long-term\n\nYour ${streak}-day streak is excellent. Performance athletes need consistency above all!`,
  };

  return goalResponses[goal] ?? `I'm here to help you with your fitness journey! Ask me about training, nutrition, recovery, or anything else related to your goals. I have your profile and stats — I can give personalized advice based on where you are right now.`;
}

function formatTime(date: Date) {
  return date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false });
}

export default function AICoachScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { profile, stats } = useUser();
  const scrollRef = useRef<ScrollView>(null);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content: `Hey ${profile?.name?.split(" ")[0] ?? "there"}! I'm your Nexora AI Coach.\n\nI know you're ${profile ? `${profile.experience} level with a goal to ${profile.goal.replace("_", " ")}` : "working on your fitness"}, and you're on a ${stats.streak}-day streak — impressive!\n\nHow can I help you today? Ask me anything about training, nutrition, or recovery.`,
      timestamp: new Date(),
    },
  ]);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  async function sendMessage(text: string) {
    if (!text.trim()) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    const userMsg: Message = { id: Date.now().toString(), role: "user", content: text.trim(), timestamp: new Date() };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);

    // Simulate typing delay
    const delay = 800 + Math.random() * 600;
    await new Promise((r) => setTimeout(r, delay));

    const response = getCoachResponse(
      text,
      profile?.goal ?? "build_muscle",
      profile?.experience ?? "intermediate",
      stats.streak
    );

    const assistantMsg: Message = {
      id: (Date.now() + 1).toString(),
      role: "assistant",
      content: response,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, assistantMsg]);
    setIsTyping(false);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
  }

  function renderContent(text: string) {
    const parts = text.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return (
          <Text key={i} style={{ fontFamily: "Inter_700Bold" }}>
            {part.slice(2, -2)}
          </Text>
        );
      }
      return <Text key={i}>{part}</Text>;
    });
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Header */}
      <LinearGradient
        colors={["#1A0A3D", colors.background]}
        style={[styles.header, { paddingTop: topPad + 8 }]}
      >
        <TouchableOpacity onPress={() => router.back()} activeOpacity={0.7} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <View style={[styles.coachDot, { backgroundColor: colors.emerald }]} />
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>AI Coach</Text>
        </View>
        <View style={styles.coachAvatar}>
          <LinearGradient colors={[colors.violetDark, colors.primary]} style={styles.coachAvatarGrad}>
            <Feather name="cpu" size={16} color="#fff" />
          </LinearGradient>
        </View>
      </LinearGradient>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={0}
      >
        {/* Messages */}
        <ScrollView
          ref={scrollRef}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.messages, { paddingBottom: 12 }]}
          onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: false })}
        >
          {messages.map((msg) => {
            const isUser = msg.role === "user";
            return (
              <View key={msg.id} style={[styles.messageRow, isUser && styles.messageRowUser]}>
                {!isUser && (
                  <LinearGradient colors={[colors.violetDark, colors.primary]} style={styles.msgAvatar}>
                    <Feather name="cpu" size={14} color="#fff" />
                  </LinearGradient>
                )}
                <View style={[styles.bubble, isUser
                  ? { backgroundColor: colors.primary, borderRadius: 20, borderBottomRightRadius: 4 }
                  : { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderRadius: 20, borderBottomLeftRadius: 4 }
                ]}>
                  <Text style={[styles.bubbleText, { color: isUser ? "#fff" : colors.foreground }]}>
                    {renderContent(msg.content)}
                  </Text>
                  <Text style={[styles.bubbleTime, { color: isUser ? "rgba(255,255,255,0.6)" : colors.mutedForeground }]}>
                    {formatTime(msg.timestamp)}
                  </Text>
                </View>
              </View>
            );
          })}

          {isTyping && (
            <View style={styles.messageRow}>
              <LinearGradient colors={[colors.violetDark, colors.primary]} style={styles.msgAvatar}>
                <Feather name="cpu" size={14} color="#fff" />
              </LinearGradient>
              <View style={[styles.bubble, styles.typingBubble, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={styles.typingDots}>
                  {[0, 1, 2].map((i) => (
                    <View key={i} style={[styles.typingDot, { backgroundColor: colors.primary }]} />
                  ))}
                </View>
              </View>
            </View>
          )}
        </ScrollView>

        {/* Quick Questions */}
        {messages.length <= 1 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.quickList}
          >
            {QUICK_QUESTIONS.map((q) => (
              <TouchableOpacity
                key={q}
                onPress={() => sendMessage(q)}
                activeOpacity={0.8}
                style={[styles.quickPill, { backgroundColor: colors.card, borderColor: colors.border }]}
              >
                <Text style={[styles.quickPillText, { color: colors.foreground }]}>{q}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}

        {/* Input */}
        <View style={[styles.inputBar, { backgroundColor: colors.card, borderTopColor: colors.border, paddingBottom: bottomPad + 8 }]}>
          <TextInput
            style={[styles.input, { backgroundColor: colors.surface, color: colors.foreground, borderColor: colors.border }]}
            value={input}
            onChangeText={setInput}
            placeholder="Ask your AI coach..."
            placeholderTextColor={colors.mutedForeground}
            multiline
            maxLength={500}
            onSubmitEditing={() => sendMessage(input)}
          />
          <TouchableOpacity
            onPress={() => sendMessage(input)}
            activeOpacity={0.8}
            disabled={!input.trim() || isTyping}
            style={{ opacity: input.trim() && !isTyping ? 1 : 0.4 }}
          >
            <LinearGradient colors={[colors.violetDark, colors.primary]} style={styles.sendBtn}>
              <Feather name="send" size={18} color="#fff" />
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 16,
    gap: 12,
  },
  backBtn: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  headerCenter: { flex: 1, flexDirection: "row", alignItems: "center", gap: 8 },
  coachDot: { width: 8, height: 8, borderRadius: 4 },
  headerTitle: { fontFamily: "Inter_700Bold", fontSize: 18 },
  coachAvatar: { width: 38, height: 38, borderRadius: 19, overflow: "hidden" },
  coachAvatarGrad: { flex: 1, alignItems: "center", justifyContent: "center" },
  messages: { paddingHorizontal: 16, paddingTop: 16, gap: 12 },
  messageRow: { flexDirection: "row", alignItems: "flex-end", gap: 8, maxWidth: "100%" },
  messageRowUser: { flexDirection: "row-reverse" },
  msgAvatar: { width: 30, height: 30, borderRadius: 15, alignItems: "center", justifyContent: "center", flexShrink: 0 },
  bubble: { maxWidth: "80%", padding: 14, gap: 6 },
  bubbleText: { fontFamily: "Inter_400Regular", fontSize: 14, lineHeight: 20 },
  bubbleTime: { fontFamily: "Inter_400Regular", fontSize: 10, textAlign: "right" },
  typingBubble: { borderWidth: 1, borderRadius: 20, borderBottomLeftRadius: 4 },
  typingDots: { flexDirection: "row", gap: 4, paddingVertical: 4 },
  typingDot: { width: 8, height: 8, borderRadius: 4, opacity: 0.6 },
  quickList: { paddingHorizontal: 16, paddingVertical: 10, gap: 8 },
  quickPill: { borderRadius: 20, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 8 },
  quickPillText: { fontFamily: "Inter_500Medium", fontSize: 13 },
  inputBar: { flexDirection: "row", alignItems: "flex-end", gap: 10, paddingHorizontal: 16, paddingTop: 12, borderTopWidth: 1 },
  input: {
    flex: 1,
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    maxHeight: 100,
  },
  sendBtn: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
});
