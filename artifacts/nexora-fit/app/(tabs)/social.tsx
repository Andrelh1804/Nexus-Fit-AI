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
import { FeedPost, type FeedPostData } from "@/components/FeedPost";

const FEED: FeedPostData[] = [
  { id: "1", userName: "Marcus R.", userInitials: "MR", userColor: "#7C3AED", type: "workout", title: "Crushed Leg Day", subtitle: "5 exercises · 55 min · 380 kcal burned", likes: 24, timeAgo: "12 min ago", icon: "activity" },
  { id: "2", userName: "Priya S.", userInitials: "PS", userColor: "#10B981", type: "achievement", title: "Badge Unlocked: Iron Will", subtitle: "Completed a 30-day streak — absolutely unstoppable!", likes: 61, timeAgo: "1 hr ago", icon: "award" },
  { id: "3", userName: "Jake T.", userInitials: "JT", userColor: "#F97316", type: "progress", title: "Down 4.5kg in 6 weeks", subtitle: "Consistency is everything. AI meal plan + 4x/week training.", likes: 89, timeAgo: "3 hr ago", icon: "trending-down" },
  { id: "4", userName: "Sofia L.", userInitials: "SL", userColor: "#3B82F6", type: "challenge", title: "Joined 30-Day HIIT Challenge", subtitle: "Who else is in? Let's go — Day 1 starts tomorrow!", likes: 42, timeAgo: "5 hr ago", icon: "zap" },
  { id: "5", userName: "David K.", userInitials: "DK", userColor: "#EC4899", type: "workout", title: "5AM Club — Upper Body", subtitle: "Bench PR today: 100kg x 5. New personal best!", likes: 37, timeAgo: "8 hr ago", icon: "activity" },
];

const LEADERBOARD = [
  { rank: 1, name: "Marcus R.", xp: 4820, streak: 42, color: "#F59E0B" },
  { rank: 2, name: "Priya S.", xp: 4380, streak: 37, color: "#9CA3AF" },
  { rank: 3, name: "Jake T.", xp: 3960, streak: 30, color: "#CD7F32" },
  { rank: 4, name: "You", xp: 1240, streak: 7, color: "#7C3AED" },
  { rank: 5, name: "Sofia L.", xp: 980, streak: 5, color: "#64748B" },
];

const CHALLENGES = [
  { id: "1", title: "30-Day HIIT", desc: "Complete 30 HIIT sessions", progress: 8, total: 30, color: "#F97316", participants: 1247 },
  { id: "2", title: "10K Steps", desc: "Hit 10,000 steps daily for a week", progress: 5, total: 7, color: "#10B981", participants: 3421 },
  { id: "3", title: "Hydration Hero", desc: "Drink 8 glasses every day for 14 days", progress: 7, total: 14, color: "#3B82F6", participants: 892 },
];

export default function SocialScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<"feed" | "challenges" | "leaderboard">("feed");

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scroll, { paddingTop: topPad + 16, paddingBottom: bottomPad + 100 }]}
      >
        <Text style={[styles.screenTitle, { color: colors.foreground }]}>Community</Text>

        {/* Quick Access: Streaming & Marketplace */}
        <View style={styles.quickRow}>
          <TouchableOpacity
            onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.push("/streaming"); }}
            activeOpacity={0.85}
            style={{ flex: 1 }}
          >
            <LinearGradient colors={["#3B0764", "#7C3AED"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.quickCard}>
              <Feather name="play-circle" size={22} color="#fff" />
              <Text style={styles.quickCardTitle}>Live Classes</Text>
              <Text style={styles.quickCardSub}>2 live now</Text>
            </LinearGradient>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.push("/marketplace"); }}
            activeOpacity={0.85}
            style={{ flex: 1 }}
          >
            <LinearGradient colors={["#065F46", "#10B981"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.quickCard}>
              <Feather name="shopping-bag" size={22} color="#fff" />
              <Text style={styles.quickCardTitle}>Shop</Text>
              <Text style={styles.quickCardSub}>Earn XP with orders</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Tab Switcher */}
        <View style={[styles.tabRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {(["feed", "challenges", "leaderboard"] as const).map((t) => {
            const active = activeTab === t;
            return (
              <TouchableOpacity
                key={t}
                onPress={() => { setActiveTab(t); Haptics.selectionAsync(); }}
                activeOpacity={0.8}
                style={[styles.tabBtn, active && { backgroundColor: colors.primary }]}
              >
                <Text style={[styles.tabText, { color: active ? "#fff" : colors.mutedForeground }]}>
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {activeTab === "feed" && (
          <View style={styles.feedList}>
            {FEED.map((post) => (
              <FeedPost key={post.id} post={post} />
            ))}
          </View>
        )}

        {activeTab === "challenges" && (
          <View style={styles.challengeList}>
            {CHALLENGES.map((c) => {
              const progress = c.progress / c.total;
              return (
                <View key={c.id} style={[styles.challengeCard, { backgroundColor: colors.card, borderColor: c.color + "44" }]}>
                  <View style={styles.challengeHeader}>
                    <View>
                      <Text style={[styles.challengeTitle, { color: colors.foreground }]}>{c.title}</Text>
                      <Text style={[styles.challengeDesc, { color: colors.mutedForeground }]}>{c.desc}</Text>
                    </View>
                    <View style={[styles.participantBadge, { backgroundColor: c.color + "20" }]}>
                      <Feather name="users" size={12} color={c.color} />
                      <Text style={[styles.participantText, { color: c.color }]}>{c.participants.toLocaleString()}</Text>
                    </View>
                  </View>
                  <View style={styles.challengeProgressRow}>
                    <View style={[styles.challengeTrack, { backgroundColor: colors.border }]}>
                      <View style={[styles.challengeFill, { backgroundColor: c.color, width: `${progress * 100}%` }]} />
                    </View>
                    <Text style={[styles.challengePct, { color: colors.mutedForeground }]}>{c.progress}/{c.total}</Text>
                  </View>
                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
                    style={[styles.joinBtn, { borderColor: c.color + "66", backgroundColor: c.color + "15" }]}
                  >
                    <Text style={[styles.joinBtnText, { color: c.color }]}>Continue Challenge</Text>
                  </TouchableOpacity>
                </View>
              );
            })}
          </View>
        )}

        {activeTab === "leaderboard" && (
          <View style={styles.leaderboardList}>
            <LinearGradient
              colors={["#3B0764", "#7C3AED"]}
              style={styles.leaderboardHeader}
            >
              <Feather name="award" size={22} color="rgba(255,255,255,0.9)" />
              <Text style={styles.leaderboardTitle}>Weekly Leaderboard</Text>
              <Text style={styles.leaderboardSubtitle}>Reset in 3 days</Text>
            </LinearGradient>
            {LEADERBOARD.map((entry) => {
              const isYou = entry.name === "You";
              return (
                <View
                  key={entry.rank}
                  style={[
                    styles.leaderboardRow,
                    {
                      backgroundColor: isYou ? colors.primary + "18" : colors.card,
                      borderColor: isYou ? colors.primary + "44" : colors.border,
                    },
                  ]}
                >
                  <Text style={[styles.rankNum, { color: entry.rank <= 3 ? entry.color : colors.mutedForeground }]}>
                    #{entry.rank}
                  </Text>
                  <View style={[styles.leaderAvatar, { backgroundColor: entry.color }]}>
                    <Text style={styles.leaderAvatarText}>{entry.name[0]}</Text>
                  </View>
                  <View style={styles.leaderInfo}>
                    <Text style={[styles.leaderName, { color: isYou ? colors.primary : colors.foreground }]}>
                      {entry.name}{isYou ? " (You)" : ""}
                    </Text>
                    <View style={styles.leaderMeta}>
                      <Text style={[styles.leaderXP, { color: colors.mutedForeground }]}>{entry.xp.toLocaleString()} XP</Text>
                      <Text style={[styles.leaderStreak, { color: colors.orange }]}>
                        <Feather name="flame" size={11} /> {entry.streak}d
                      </Text>
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: 20, gap: 16 },
  screenTitle: { fontFamily: "Inter_700Bold", fontSize: 26, letterSpacing: -0.5 },
  quickRow: { flexDirection: "row", gap: 10 },
  quickCard: { borderRadius: 16, padding: 14, gap: 4 },
  quickCardTitle: { color: "#fff", fontFamily: "Inter_700Bold", fontSize: 14, marginTop: 4 },
  quickCardSub: { color: "rgba(255,255,255,0.7)", fontFamily: "Inter_400Regular", fontSize: 11 },
  tabRow: { flexDirection: "row", borderRadius: 14, borderWidth: 1, padding: 4, gap: 4 },
  tabBtn: { flex: 1, borderRadius: 10, paddingVertical: 8, alignItems: "center" },
  tabText: { fontFamily: "Inter_600SemiBold", fontSize: 13 },
  feedList: { gap: 12 },
  challengeList: { gap: 14 },
  challengeCard: { borderRadius: 18, borderWidth: 1.5, padding: 18, gap: 14 },
  challengeHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", gap: 12 },
  challengeTitle: { fontFamily: "Inter_700Bold", fontSize: 16 },
  challengeDesc: { fontFamily: "Inter_400Regular", fontSize: 13, marginTop: 2 },
  participantBadge: { flexDirection: "row", alignItems: "center", gap: 4, borderRadius: 20, paddingHorizontal: 8, paddingVertical: 4 },
  participantText: { fontFamily: "Inter_600SemiBold", fontSize: 11 },
  challengeProgressRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  challengeTrack: { flex: 1, height: 6, borderRadius: 3, overflow: "hidden" },
  challengeFill: { height: "100%", borderRadius: 3 },
  challengePct: { fontFamily: "Inter_500Medium", fontSize: 12, width: 30, textAlign: "right" },
  joinBtn: { borderRadius: 12, borderWidth: 1, paddingVertical: 11, alignItems: "center" },
  joinBtnText: { fontFamily: "Inter_600SemiBold", fontSize: 14 },
  leaderboardList: { gap: 10 },
  leaderboardHeader: { borderRadius: 16, padding: 18, alignItems: "center", gap: 4 },
  leaderboardTitle: { color: "#fff", fontFamily: "Inter_700Bold", fontSize: 18 },
  leaderboardSubtitle: { color: "rgba(255,255,255,0.6)", fontFamily: "Inter_400Regular", fontSize: 12 },
  leaderboardRow: { flexDirection: "row", alignItems: "center", borderRadius: 14, borderWidth: 1, padding: 14, gap: 12 },
  rankNum: { fontFamily: "Inter_700Bold", fontSize: 15, width: 28 },
  leaderAvatar: { width: 38, height: 38, borderRadius: 19, alignItems: "center", justifyContent: "center" },
  leaderAvatarText: { color: "#fff", fontFamily: "Inter_700Bold", fontSize: 14 },
  leaderInfo: { flex: 1, gap: 3 },
  leaderName: { fontFamily: "Inter_600SemiBold", fontSize: 14 },
  leaderMeta: { flexDirection: "row", alignItems: "center", gap: 10 },
  leaderXP: { fontFamily: "Inter_400Regular", fontSize: 12 },
  leaderStreak: { fontFamily: "Inter_500Medium", fontSize: 12 },
});
