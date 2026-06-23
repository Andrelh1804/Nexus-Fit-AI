import React, { useState } from "react";
import {
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useUser } from "@/context/UserContext";
import { useColors } from "@/hooks/useColors";
import { NutritionRing, MacroBar } from "@/components/NutritionRing";

interface Meal {
  id: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  time: string;
}

const INITIAL_MEALS: Meal[] = [
  { id: "1", name: "Iogurte Grego com Frutas", calories: 280, protein: 22, carbs: 30, fat: 5, time: "08:15" },
  { id: "2", name: "Arroz com Frango", calories: 520, protein: 42, carbs: 58, fat: 10, time: "12:30" },
  { id: "3", name: "Shake de Proteína", calories: 200, protein: 28, carbs: 15, fat: 3, time: "15:00" },
  { id: "4", name: "Salmão com Legumes", calories: 450, protein: 38, carbs: 25, fat: 18, time: "19:00" },
];

const CALORIE_GOAL = 2200;
const PROTEIN_GOAL = 160;
const CARBS_GOAL = 240;
const FAT_GOAL = 65;
const WATER_GOAL = 8;

export default function NutritionScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { dailyStats, addWater, logCalories } = useUser();
  const [meals, setMeals] = useState<Meal[]>(INITIAL_MEALS);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newMealName, setNewMealName] = useState("");
  const [newMealCals, setNewMealCals] = useState("");

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const totalCalories = meals.reduce((s, m) => s + m.calories, 0);
  const totalProtein = meals.reduce((s, m) => s + m.protein, 0);
  const totalCarbs = meals.reduce((s, m) => s + m.carbs, 0);
  const totalFat = meals.reduce((s, m) => s + m.fat, 0);

  function handleAddWater() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    addWater();
  }

  function handleAddMeal() {
    if (!newMealName.trim()) return;
    const cals = parseInt(newMealCals) || 300;
    const meal: Meal = {
      id: Date.now().toString(),
      name: newMealName.trim(),
      calories: cals,
      protein: Math.round(cals * 0.25 / 4),
      carbs: Math.round(cals * 0.45 / 4),
      fat: Math.round(cals * 0.30 / 9),
      time: new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false }),
    };
    setMeals((prev) => [...prev, meal]);
    logCalories(cals);
    setNewMealName("");
    setNewMealCals("");
    setShowAddModal(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }

  function removeMeal(id: string) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setMeals((prev) => prev.filter((m) => m.id !== id));
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scroll, { paddingTop: topPad + 16, paddingBottom: bottomPad + 100 }]}
      >
        {/* Calorie Overview */}
        <View style={[styles.overviewCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.overviewContent}>
            <NutritionRing consumed={totalCalories} goal={CALORIE_GOAL} />
            <View style={styles.overviewStats}>
              <View style={styles.overviewStat}>
                <Text style={[styles.overviewVal, { color: colors.foreground }]}>{totalCalories}</Text>
                <Text style={[styles.overviewLabel, { color: colors.mutedForeground }]}>consumidas</Text>
              </View>
              <View style={[styles.overviewDivider, { backgroundColor: colors.border }]} />
              <View style={styles.overviewStat}>
                <Text style={[styles.overviewVal, { color: colors.emerald }]}>{CALORIE_GOAL - totalCalories}</Text>
                <Text style={[styles.overviewLabel, { color: colors.mutedForeground }]}>restantes</Text>
              </View>
              <View style={[styles.overviewDivider, { backgroundColor: colors.border }]} />
              <View style={styles.overviewStat}>
                <Text style={[styles.overviewVal, { color: colors.orange }]}>{dailyStats.caloriesBurned}</Text>
                <Text style={[styles.overviewLabel, { color: colors.mutedForeground }]}>queimadas</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Macros */}
        <View style={[styles.macrosCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>Macros</Text>
          <View style={styles.macrosList}>
            <MacroBar label="Protein" value={totalProtein} goal={PROTEIN_GOAL} color={colors.primary} />
            <MacroBar label="Carbs" value={totalCarbs} goal={CARBS_GOAL} color={colors.orange} />
            <MacroBar label="Fat" value={totalFat} goal={FAT_GOAL} color={colors.emerald} />
          </View>
        </View>

        {/* Water Tracker */}
        <View style={[styles.waterCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.waterHeader}>
            <View style={styles.waterLeft}>
              <Feather name="droplet" size={18} color={colors.blue} />
              <Text style={[styles.cardTitle, { color: colors.foreground }]}>Hydration</Text>
            </View>
            <Text style={[styles.waterCount, { color: colors.blue }]}>{dailyStats.water}/{WATER_GOAL}</Text>
          </View>
          <View style={styles.waterGlasses}>
            {Array.from({ length: WATER_GOAL }).map((_, i) => (
              <TouchableOpacity
                key={i}
                onPress={i < dailyStats.water ? undefined : handleAddWater}
                activeOpacity={0.8}
                style={[
                  styles.glass,
                  { backgroundColor: i < dailyStats.water ? colors.blue : colors.surface, borderColor: i < dailyStats.water ? colors.blue : colors.border },
                ]}
              >
                <Feather name="droplet" size={14} color={i < dailyStats.water ? "#fff" : colors.border} />
              </TouchableOpacity>
            ))}
          </View>
          <TouchableOpacity onPress={handleAddWater} activeOpacity={0.8} style={[styles.addWaterBtn, { backgroundColor: colors.blue + "18", borderColor: colors.blue + "33" }]}>
            <Feather name="plus" size={15} color={colors.blue} />
            <Text style={[styles.addWaterText, { color: colors.blue }]}>Add glass</Text>
          </TouchableOpacity>
        </View>

        {/* Meals */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Today's Meals</Text>
          <TouchableOpacity
            onPress={() => { setShowAddModal(true); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
            activeOpacity={0.8}
            style={[styles.addBtn, { backgroundColor: colors.primary + "22" }]}
          >
            <Feather name="plus" size={16} color={colors.primary} />
          </TouchableOpacity>
        </View>
        {meals.map((meal) => (
          <View key={meal.id} style={[styles.mealItem, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.mealLeft}>
              <Text style={[styles.mealName, { color: colors.foreground }]}>{meal.name}</Text>
              <Text style={[styles.mealTime, { color: colors.mutedForeground }]}>{meal.time}</Text>
            </View>
            <View style={styles.mealRight}>
              <View style={styles.mealMacros}>
                <Text style={[styles.mealMacro, { color: colors.primary }]}>{meal.protein}g P</Text>
                <Text style={[styles.mealMacro, { color: colors.orange }]}>{meal.carbs}g C</Text>
                <Text style={[styles.mealMacro, { color: colors.emerald }]}>{meal.fat}g F</Text>
              </View>
              <Text style={[styles.mealCals, { color: colors.foreground }]}>{meal.calories} kcal</Text>
            </View>
            <TouchableOpacity onPress={() => removeMeal(meal.id)} style={styles.mealDelete}>
              <Feather name="trash-2" size={14} color={colors.mutedForeground} />
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>

      {/* Add Meal Modal */}
      <Modal visible={showAddModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.modalTitle, { color: colors.foreground }]}>Add Meal</Text>
            <TextInput
              style={[styles.modalInput, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.foreground }]}
              placeholder="Meal name"
              placeholderTextColor={colors.mutedForeground}
              value={newMealName}
              onChangeText={setNewMealName}
            />
            <TextInput
              style={[styles.modalInput, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.foreground }]}
              placeholder="Calories (optional)"
              placeholderTextColor={colors.mutedForeground}
              value={newMealCals}
              onChangeText={setNewMealCals}
              keyboardType="number-pad"
            />
            <View style={styles.modalBtns}>
              <TouchableOpacity onPress={() => setShowAddModal(false)} style={[styles.modalCancelBtn, { borderColor: colors.border }]}>
                <Text style={[styles.modalCancelText, { color: colors.mutedForeground }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleAddMeal} style={[styles.modalConfirmBtn, { backgroundColor: colors.primary }]}>
                <Text style={styles.modalConfirmText}>Add</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: 20, gap: 16 },
  overviewCard: { borderRadius: 18, borderWidth: 1, padding: 20, gap: 16 },
  overviewContent: { flexDirection: "row", alignItems: "center", gap: 20 },
  overviewStats: { flex: 1, gap: 12 },
  overviewStat: { alignItems: "center", gap: 2 },
  overviewVal: { fontFamily: "Inter_700Bold", fontSize: 20 },
  overviewLabel: { fontFamily: "Inter_400Regular", fontSize: 11 },
  overviewDivider: { height: 1 },
  macrosCard: { borderRadius: 16, borderWidth: 1, padding: 16, gap: 14 },
  macrosList: { gap: 12 },
  cardTitle: { fontFamily: "Inter_700Bold", fontSize: 16 },
  waterCard: { borderRadius: 16, borderWidth: 1, padding: 16, gap: 12 },
  waterHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  waterLeft: { flexDirection: "row", alignItems: "center", gap: 8 },
  waterCount: { fontFamily: "Inter_700Bold", fontSize: 16 },
  waterGlasses: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  glass: { width: 36, height: 36, borderRadius: 10, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  addWaterBtn: { borderRadius: 10, borderWidth: 1, paddingVertical: 9, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6 },
  addWaterText: { fontFamily: "Inter_600SemiBold", fontSize: 13 },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  sectionTitle: { fontFamily: "Inter_700Bold", fontSize: 18, letterSpacing: -0.3 },
  addBtn: { width: 32, height: 32, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  mealItem: { borderRadius: 14, borderWidth: 1, padding: 14, flexDirection: "row", alignItems: "center", gap: 10 },
  mealLeft: { flex: 1, gap: 2 },
  mealName: { fontFamily: "Inter_600SemiBold", fontSize: 14 },
  mealTime: { fontFamily: "Inter_400Regular", fontSize: 12 },
  mealRight: { alignItems: "flex-end", gap: 4 },
  mealMacros: { flexDirection: "row", gap: 8 },
  mealMacro: { fontFamily: "Inter_500Medium", fontSize: 11 },
  mealCals: { fontFamily: "Inter_700Bold", fontSize: 14 },
  mealDelete: { padding: 4 },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.6)", justifyContent: "flex-end" },
  modalCard: { borderRadius: 20, borderWidth: 1, padding: 24, gap: 14, margin: 16, marginBottom: 32 },
  modalTitle: { fontFamily: "Inter_700Bold", fontSize: 18 },
  modalInput: { borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 12, fontFamily: "Inter_400Regular", fontSize: 15 },
  modalBtns: { flexDirection: "row", gap: 10 },
  modalCancelBtn: { flex: 1, borderRadius: 12, borderWidth: 1, paddingVertical: 12, alignItems: "center" },
  modalCancelText: { fontFamily: "Inter_600SemiBold", fontSize: 14 },
  modalConfirmBtn: { flex: 1, borderRadius: 12, paddingVertical: 12, alignItems: "center" },
  modalConfirmText: { color: "#fff", fontFamily: "Inter_700Bold", fontSize: 14 },
});
