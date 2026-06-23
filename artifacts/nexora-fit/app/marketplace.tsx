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

const CATEGORIES = ["All", "Supplements", "Equipment", "Apparel", "Courses", "Recovery"];

interface Product {
  id: string;
  name: string;
  brand: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviews: number;
  category: string;
  badge?: string;
  colors: [string, string];
  icon: keyof typeof Feather.glyphMap;
}

const PRODUCTS: Product[] = [
  { id: "1", name: "Whey Protein Pro", brand: "NexoraNutrition", price: 89.90, originalPrice: 119.90, rating: 4.8, reviews: 1240, category: "Supplements", badge: "Best Seller", colors: ["#7C3AED", "#A78BFA"], icon: "package" },
  { id: "2", name: "Creatine Monohydrate", brand: "NexoraNutrition", price: 49.90, rating: 4.9, reviews: 893, category: "Supplements", badge: "Top Rated", colors: ["#10B981", "#34D399"], icon: "droplet" },
  { id: "3", name: "Resistance Bands Set", brand: "FlexGear", price: 64.90, originalPrice: 79.90, rating: 4.7, reviews: 502, category: "Equipment", colors: ["#F97316", "#FBBF24"], icon: "activity" },
  { id: "4", name: "Lifting Straps Pro", brand: "PowerGrip", price: 34.90, rating: 4.6, reviews: 318, category: "Equipment", colors: ["#3B82F6", "#60A5FA"], icon: "anchor" },
  { id: "5", name: "Performance Shirt", brand: "NexoraWear", price: 79.90, originalPrice: 99.90, rating: 4.5, reviews: 214, category: "Apparel", badge: "New", colors: ["#EC4899", "#F43F5E"], icon: "wind" },
  { id: "6", name: "Compression Shorts", brand: "NexoraWear", price: 69.90, rating: 4.7, reviews: 167, category: "Apparel", colors: ["#1D4ED8", "#3B82F6"], icon: "layers" },
  { id: "7", name: "Muscle Building 12-Week", brand: "Coach Marcus", price: 199.90, originalPrice: 299.90, rating: 4.9, reviews: 738, category: "Courses", badge: "Popular", colors: ["#7C3AED", "#EC4899"], icon: "trending-up" },
  { id: "8", name: "Foam Roller Pro", brand: "RecoverPro", price: 44.90, rating: 4.6, reviews: 429, category: "Recovery", colors: ["#0891B2", "#22D3EE"], icon: "circle" },
  { id: "9", name: "BCAA Complex", brand: "NexoraNutrition", price: 59.90, originalPrice: 74.90, rating: 4.7, reviews: 622, category: "Supplements", colors: ["#F59E0B", "#FBBF24"], icon: "zap" },
  { id: "10", name: "Yoga Mat Premium", brand: "FlexGear", price: 89.90, rating: 4.8, reviews: 341, category: "Equipment", colors: ["#8B5CF6", "#C084FC"], icon: "square" },
];

const FEATURED: Product[] = PRODUCTS.filter((p) => p.badge);

export default function MarketplaceScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [activeCategory, setActiveCategory] = useState("All");
  const [cart, setCart] = useState<string[]>([]);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const filtered = activeCategory === "All"
    ? PRODUCTS
    : PRODUCTS.filter((p) => p.category === activeCategory);

  function addToCart(id: string) {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setCart((prev) => prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]);
  }

  function renderStars(rating: number) {
    return "★".repeat(Math.floor(rating)) + (rating % 1 >= 0.5 ? "½" : "");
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
          <Text style={[styles.screenTitle, { color: colors.foreground }]}>Marketplace</Text>
          <TouchableOpacity activeOpacity={0.7} style={styles.cartBtn}>
            <Feather name="shopping-bag" size={22} color={colors.foreground} />
            {cart.length > 0 && (
              <View style={[styles.cartBadge, { backgroundColor: colors.primary }]}>
                <Text style={styles.cartBadgeText}>{cart.length}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <TouchableOpacity
          activeOpacity={0.8}
          style={[styles.searchBar, { backgroundColor: colors.card, borderColor: colors.border }]}
        >
          <Feather name="search" size={16} color={colors.mutedForeground} />
          <Text style={[styles.searchPlaceholder, { color: colors.mutedForeground }]}>Search products...</Text>
          <View style={[styles.searchFilter, { backgroundColor: colors.surface }]}>
            <Feather name="sliders" size={14} color={colors.foreground} />
          </View>
        </TouchableOpacity>

        {/* Featured Banner */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.featuredList}>
          {FEATURED.map((p) => (
            <TouchableOpacity key={p.id} activeOpacity={0.85} style={{ width: 280 }}>
              <LinearGradient colors={p.colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.featuredBanner}>
                <View style={styles.featuredBadge}>
                  <Text style={styles.featuredBadgeText}>{p.badge}</Text>
                </View>
                <View style={styles.featuredIconBox}>
                  <Feather name={p.icon} size={32} color="rgba(255,255,255,0.9)" />
                </View>
                <View style={styles.featuredInfo}>
                  <Text style={styles.featuredBrand}>{p.brand}</Text>
                  <Text style={styles.featuredName}>{p.name}</Text>
                  <View style={styles.featuredPriceRow}>
                    {p.originalPrice && (
                      <Text style={styles.featuredOriginal}>R${p.originalPrice.toFixed(2)}</Text>
                    )}
                    <Text style={styles.featuredPrice}>R${p.price.toFixed(2)}</Text>
                  </View>
                </View>
              </LinearGradient>
            </TouchableOpacity>
          ))}
        </ScrollView>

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

        {/* Products Grid */}
        <View style={styles.productGrid}>
          {filtered.map((product) => {
            const inCartItem = cart.includes(product.id);
            const discount = product.originalPrice
              ? Math.round((1 - product.price / product.originalPrice) * 100)
              : null;

            return (
              <TouchableOpacity
                key={product.id}
                activeOpacity={0.85}
                style={[styles.productCard, { backgroundColor: colors.card, borderColor: colors.border }]}
              >
                {/* Thumb */}
                <LinearGradient
                  colors={product.colors}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.productThumb}
                >
                  {discount && (
                    <View style={styles.discountBadge}>
                      <Text style={styles.discountText}>-{discount}%</Text>
                    </View>
                  )}
                  <Feather name={product.icon} size={28} color="rgba(255,255,255,0.9)" />
                </LinearGradient>

                {/* Info */}
                <View style={styles.productInfo}>
                  <Text style={[styles.productBrand, { color: colors.mutedForeground }]}>{product.brand}</Text>
                  <Text style={[styles.productName, { color: colors.foreground }]} numberOfLines={2}>{product.name}</Text>

                  <View style={styles.productRating}>
                    <Text style={[styles.ratingStars, { color: colors.orange }]}>{renderStars(product.rating)}</Text>
                    <Text style={[styles.ratingCount, { color: colors.mutedForeground }]}>({product.reviews})</Text>
                  </View>

                  <View style={styles.productPriceRow}>
                    <View>
                      {product.originalPrice && (
                        <Text style={[styles.originalPrice, { color: colors.mutedForeground }]}>R${product.originalPrice.toFixed(2)}</Text>
                      )}
                      <Text style={[styles.currentPrice, { color: colors.foreground }]}>R${product.price.toFixed(2)}</Text>
                    </View>
                    <TouchableOpacity
                      onPress={() => addToCart(product.id)}
                      activeOpacity={0.8}
                      style={[styles.addToCart, { backgroundColor: inCartItem ? colors.emerald : colors.primary }]}
                    >
                      <Feather name={inCartItem ? "check" : "shopping-bag"} size={14} color="#fff" />
                    </TouchableOpacity>
                  </View>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* XP Promo Banner */}
        <LinearGradient
          colors={[colors.violetDark, colors.primary]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.promoBanner}
        >
          <View style={styles.promoLeft}>
            <Feather name="star" size={22} color="#FBBF24" />
            <View>
              <Text style={styles.promoTitle}>Earn XP with purchases</Text>
              <Text style={styles.promoSub}>Get 10 XP for every R$10 spent</Text>
            </View>
          </View>
          <Feather name="chevron-right" size={18} color="rgba(255,255,255,0.7)" />
        </LinearGradient>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: 20, gap: 18 },
  headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  backBtn: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  screenTitle: { fontFamily: "Inter_700Bold", fontSize: 18 },
  cartBtn: { width: 40, height: 40, alignItems: "center", justifyContent: "center", position: "relative" },
  cartBadge: { position: "absolute", top: 4, right: 4, width: 16, height: 16, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  cartBadgeText: { color: "#fff", fontFamily: "Inter_700Bold", fontSize: 9 },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 10,
  },
  searchPlaceholder: { flex: 1, fontFamily: "Inter_400Regular", fontSize: 14 },
  searchFilter: { width: 32, height: 32, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  featuredList: { gap: 12, paddingVertical: 4 },
  featuredBanner: {
    borderRadius: 20,
    padding: 18,
    gap: 10,
    height: 160,
    justifyContent: "flex-end",
    position: "relative",
  },
  featuredBadge: {
    position: "absolute",
    top: 14,
    right: 14,
    backgroundColor: "rgba(255,255,255,0.25)",
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  featuredBadgeText: { color: "#fff", fontFamily: "Inter_700Bold", fontSize: 10, letterSpacing: 0.5 },
  featuredIconBox: {
    position: "absolute",
    top: 14,
    left: 18,
    width: 60,
    height: 60,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  featuredInfo: { gap: 3 },
  featuredBrand: { color: "rgba(255,255,255,0.7)", fontFamily: "Inter_400Regular", fontSize: 11 },
  featuredName: { color: "#fff", fontFamily: "Inter_700Bold", fontSize: 15 },
  featuredPriceRow: { flexDirection: "row", alignItems: "baseline", gap: 8, marginTop: 2 },
  featuredOriginal: { color: "rgba(255,255,255,0.5)", fontFamily: "Inter_400Regular", fontSize: 12, textDecorationLine: "line-through" },
  featuredPrice: { color: "#fff", fontFamily: "Inter_700Bold", fontSize: 18 },
  catList: { gap: 8, paddingVertical: 4 },
  catPill: { borderRadius: 20, paddingHorizontal: 14, paddingVertical: 7, borderWidth: 1 },
  catText: { fontFamily: "Inter_500Medium", fontSize: 13 },
  productGrid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  productCard: {
    width: "47%",
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
  },
  productThumb: {
    width: "100%",
    aspectRatio: 1.2,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  discountBadge: {
    position: "absolute",
    top: 8,
    left: 8,
    backgroundColor: "#EF4444",
    borderRadius: 6,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  discountText: { color: "#fff", fontFamily: "Inter_700Bold", fontSize: 10 },
  productInfo: { padding: 12, gap: 4 },
  productBrand: { fontFamily: "Inter_400Regular", fontSize: 10 },
  productName: { fontFamily: "Inter_600SemiBold", fontSize: 13, lineHeight: 18 },
  productRating: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 2 },
  ratingStars: { fontFamily: "Inter_400Regular", fontSize: 11 },
  ratingCount: { fontFamily: "Inter_400Regular", fontSize: 10 },
  productPriceRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 4 },
  originalPrice: { fontFamily: "Inter_400Regular", fontSize: 10, textDecorationLine: "line-through" },
  currentPrice: { fontFamily: "Inter_700Bold", fontSize: 16 },
  addToCart: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  promoBanner: {
    borderRadius: 16,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  promoLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  promoTitle: { color: "#fff", fontFamily: "Inter_700Bold", fontSize: 14 },
  promoSub: { color: "rgba(255,255,255,0.75)", fontFamily: "Inter_400Regular", fontSize: 12 },
});
