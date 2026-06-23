import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

export type Goal = "lose_weight" | "build_muscle" | "maintain" | "performance";
export type Experience = "beginner" | "intermediate" | "advanced";

export interface UserProfile {
  name: string;
  goal: Goal;
  experience: Experience;
  daysPerWeek: number;
  weight: number;
  height: number;
  age: number;
  gender: "male" | "female";
}

export interface UserStats {
  xp: number;
  level: number;
  streak: number;
  totalWorkouts: number;
  badges: string[];
}

export interface DailyStats {
  date: string;
  caloriesBurned: number;
  caloriesEaten: number;
  water: number;
  workoutDone: boolean;
}

interface UserContextType {
  profile: UserProfile | null;
  stats: UserStats;
  dailyStats: DailyStats;
  onboardingComplete: boolean;
  isLoading: boolean;
  completeOnboarding: (profile: UserProfile) => Promise<void>;
  addXP: (amount: number) => void;
  addWater: () => void;
  logCalories: (amount: number) => void;
  markWorkoutDone: (caloriesBurned: number) => void;
  levelProgress: number;
  xpToNextLevel: number;
}

const STORAGE_KEY = "nexora_user_data";
const today = () => new Date().toISOString().split("T")[0];

const XP_PER_LEVEL = 500;

function calcLevel(xp: number) {
  return Math.floor(xp / XP_PER_LEVEL) + 1;
}

const defaultStats: UserStats = {
  xp: 1240,
  level: 3,
  streak: 7,
  totalWorkouts: 23,
  badges: ["first_workout", "week_streak", "calorie_crusher"],
};

const defaultDailyStats: DailyStats = {
  date: today(),
  caloriesBurned: 0,
  caloriesEaten: 1450,
  water: 3,
  workoutDone: false,
};

const UserContext = createContext<UserContextType | null>(null);

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [stats, setStats] = useState<UserStats>(defaultStats);
  const [dailyStats, setDailyStats] = useState<DailyStats>(defaultDailyStats);
  const [onboardingComplete, setOnboardingComplete] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        const data = JSON.parse(raw);
        if (data.profile) setProfile(data.profile);
        if (data.stats) setStats(data.stats);
        if (data.onboardingComplete) setOnboardingComplete(data.onboardingComplete);
        const savedDaily = data.dailyStats;
        if (savedDaily && savedDaily.date === today()) {
          setDailyStats(savedDaily);
        }
      }
    } catch (_) {}
    setIsLoading(false);
  }

  async function save(newProfile: UserProfile | null, newStats: UserStats, newDaily: DailyStats, newOnboarding: boolean) {
    try {
      await AsyncStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ profile: newProfile, stats: newStats, dailyStats: newDaily, onboardingComplete: newOnboarding })
      );
    } catch (_) {}
  }

  const completeOnboarding = useCallback(async (p: UserProfile) => {
    setProfile(p);
    setOnboardingComplete(true);
    await save(p, stats, dailyStats, true);
  }, [stats, dailyStats]);

  const addXP = useCallback((amount: number) => {
    setStats((prev) => {
      const newXP = prev.xp + amount;
      const newLevel = calcLevel(newXP);
      const updated = { ...prev, xp: newXP, level: newLevel };
      save(profile, updated, dailyStats, onboardingComplete);
      return updated;
    });
  }, [profile, dailyStats, onboardingComplete]);

  const addWater = useCallback(() => {
    setDailyStats((prev) => {
      const updated = { ...prev, water: prev.water + 1 };
      save(profile, stats, updated, onboardingComplete);
      return updated;
    });
  }, [profile, stats, onboardingComplete]);

  const logCalories = useCallback((amount: number) => {
    setDailyStats((prev) => {
      const updated = { ...prev, caloriesEaten: prev.caloriesEaten + amount };
      save(profile, stats, updated, onboardingComplete);
      return updated;
    });
  }, [profile, stats, onboardingComplete]);

  const markWorkoutDone = useCallback((caloriesBurned: number) => {
    setDailyStats((prev) => {
      const updated = { ...prev, workoutDone: true, caloriesBurned: prev.caloriesBurned + caloriesBurned };
      save(profile, stats, updated, onboardingComplete);
      return updated;
    });
    setStats((prev) => {
      const updated = { ...prev, totalWorkouts: prev.totalWorkouts + 1, streak: prev.streak + (dailyStats.workoutDone ? 0 : 1) };
      save(profile, updated, dailyStats, onboardingComplete);
      return updated;
    });
    addXP(150);
  }, [profile, stats, dailyStats, onboardingComplete, addXP]);

  const xpInCurrentLevel = stats.xp % XP_PER_LEVEL;
  const levelProgress = xpInCurrentLevel / XP_PER_LEVEL;
  const xpToNextLevel = XP_PER_LEVEL - xpInCurrentLevel;

  return (
    <UserContext.Provider
      value={{
        profile,
        stats,
        dailyStats,
        onboardingComplete,
        isLoading,
        completeOnboarding,
        addXP,
        addWater,
        logCalories,
        markWorkoutDone,
        levelProgress,
        xpToNextLevel,
      }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error("useUser must be used inside UserProvider");
  return ctx;
}
