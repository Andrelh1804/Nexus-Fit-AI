import React, { useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";

export interface FeedPostData {
  id: string;
  userName: string;
  userInitials: string;
  userColor: string;
  type: "workout" | "achievement" | "progress" | "challenge";
  title: string;
  subtitle: string;
  likes: number;
  timeAgo: string;
  icon: keyof typeof Feather.glyphMap;
}

interface FeedPostProps {
  post: FeedPostData;
}

export function FeedPost({ post }: FeedPostProps) {
  const colors = useColors();
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(post.likes);

  function handleLike() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setLiked((prev) => !prev);
    setLikeCount((prev) => (liked ? prev - 1 : prev + 1));
  }

  const typeColor: Record<string, string> = {
    workout: colors.primary,
    achievement: colors.gold,
    progress: colors.emerald,
    challenge: colors.orange,
  };

  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={styles.header}>
        <View style={[styles.avatar, { backgroundColor: post.userColor }]}>
          <Text style={styles.avatarText}>{post.userInitials}</Text>
        </View>
        <View style={styles.userInfo}>
          <Text style={[styles.userName, { color: colors.foreground }]}>{post.userName}</Text>
          <Text style={[styles.timeAgo, { color: colors.mutedForeground }]}>{post.timeAgo}</Text>
        </View>
        <View style={[styles.typeTag, { backgroundColor: typeColor[post.type] + "20" }]}>
          <Feather name={post.icon} size={12} color={typeColor[post.type]} />
        </View>
      </View>
      <View style={styles.body}>
        <Text style={[styles.title, { color: colors.foreground }]}>{post.title}</Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>{post.subtitle}</Text>
      </View>
      <View style={styles.footer}>
        <TouchableOpacity style={styles.likeBtn} onPress={handleLike} activeOpacity={0.7}>
          <Feather name="heart" size={16} color={liked ? colors.red : colors.mutedForeground} />
          <Text style={[styles.likeCount, { color: liked ? colors.red : colors.mutedForeground }]}>{likeCount}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.likeBtn} activeOpacity={0.7}>
          <Feather name="message-circle" size={16} color={colors.mutedForeground} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: "#fff",
    fontFamily: "Inter_700Bold",
    fontSize: 13,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
  },
  timeAgo: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
  },
  typeTag: {
    width: 30,
    height: 30,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  body: {
    gap: 3,
  },
  title: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    lineHeight: 20,
  },
  subtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    lineHeight: 18,
  },
  footer: {
    flexDirection: "row",
    gap: 16,
  },
  likeBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  likeCount: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
  },
});
