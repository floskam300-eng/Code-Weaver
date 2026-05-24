import React, { useMemo } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useKPIStats } from "@/hooks/useKPIStats";
import { useAppointments } from "@/hooks/useAppointments";
import { KPICard } from "@/components/KPICard";
import { AppointmentItem } from "@/components/AppointmentItem";

export default function DashboardScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { stats, totalTeachers, loading: statsLoading } = useKPIStats();
  const {
    appointments,
    loading: aptsLoading,
    error: aptsError,
    toggleCompleted,
    deleteAppointment,
  } = useAppointments({ weekOnly: true });

  const today = new Date();
  const dateLabel = today.toLocaleDateString("ar-EG", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  const weekEndDate = new Date(today);
  weekEndDate.setDate(today.getDate() + 7);
  const weekEndLabel = weekEndDate.toLocaleDateString("ar-EG", {
    month: "long",
    day: "numeric",
  });

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : 0;

  const pairs = useMemo(() => {
    const result: typeof stats[] = [];
    for (let i = 0; i < stats.length; i += 2) {
      result.push(stats.slice(i, i + 2) as typeof stats);
    }
    return result;
  }, [stats]);

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          { paddingTop: topPadding + 16, backgroundColor: colors.background },
        ]}
      >
        <View>
          <Text style={[styles.greeting, { color: colors.mutedForeground }]}>
            {dateLabel}
          </Text>
          <Text style={[styles.title, { color: colors.foreground }]}>
            لوحة التحكم
          </Text>
        </View>
        <Pressable
          onPress={() => router.push("/teacher/new")}
          style={({ pressed }) => [
            styles.addBtn,
            { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 },
          ]}
        >
          <Feather name="plus" size={22} color={colors.primaryForeground} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: bottomPadding + 100 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              مسار المتابعة
            </Text>
            <View
              style={[
                styles.totalPill,
                { backgroundColor: colors.primary + "22" },
              ]}
            >
              <Text style={[styles.totalText, { color: colors.primary }]}>
                الإجمالي: {totalTeachers}
              </Text>
            </View>
          </View>

          {statsLoading ? (
            <ActivityIndicator color={colors.primary} />
          ) : stats.length === 0 ? (
            <View
              style={[
                styles.emptyCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <Feather name="users" size={28} color={colors.mutedForeground} />
              <Text style={[styles.empty, { color: colors.mutedForeground }]}>
                لا توجد حالات بعد. أضف معلماً للبدء.
              </Text>
              <Pressable
                onPress={() => router.push("/teacher/new")}
                style={({ pressed }) => [
                  styles.emptyBtn,
                  { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 },
                ]}
              >
                <Text style={[styles.emptyBtnText, { color: colors.primaryForeground }]}>
                  إضافة معلم
                </Text>
              </Pressable>
            </View>
          ) : (
            pairs.map((pair, idx) => (
              <View key={idx} style={styles.kpiRow}>
                {pair.map((stat) => (
                  <KPICard
                    key={stat.status_id}
                    label={stat.status_name}
                    value={stat.count}
                    color={stat.status_color}
                    onPress={() =>
                      router.push({
                        pathname: "/(tabs)/teachers",
                        params: { statusId: stat.status_id },
                      })
                    }
                  />
                ))}
                {pair.length === 1 && <View style={{ flex: 1 }} />}
              </View>
            ))
          )}
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                الأيام السبعة القادمة
              </Text>
              <Text style={[styles.sectionSub, { color: colors.mutedForeground }]}>
                حتى {weekEndLabel}
              </Text>
            </View>
            <Pressable onPress={() => router.push("/(tabs)/calendar")}>
              <Text style={[styles.seeAll, { color: colors.primary }]}>
                عرض التقويم
              </Text>
            </Pressable>
          </View>

          {aptsLoading ? (
            <ActivityIndicator color={colors.primary} />
          ) : aptsError ? (
            <View
              style={[
                styles.emptyCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <Feather name="alert-circle" size={24} color={colors.destructive} />
              <Text style={[styles.empty, { color: colors.destructive }]}>
                {aptsError}
              </Text>
            </View>
          ) : appointments.length === 0 ? (
            <View
              style={[
                styles.emptyCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <Feather name="calendar" size={28} color={colors.mutedForeground} />
              <Text style={[styles.empty, { color: colors.mutedForeground }]}>
                لا توجد اجتماعات في الأيام السبعة القادمة
              </Text>
              <Pressable
                onPress={() => router.push("/appointment/new")}
                style={({ pressed }) => [
                  styles.emptyBtn,
                  { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 },
                ]}
              >
                <Text style={[styles.emptyBtnText, { color: colors.primaryForeground }]}>
                  إضافة اجتماع
                </Text>
              </Pressable>
            </View>
          ) : (
            appointments.map((apt) => (
              <AppointmentItem
                key={apt.id}
                appointment={apt}
                onToggle={() => toggleCompleted(apt.id, apt.is_completed)}
                onDelete={() => deleteAppointment(apt.id)}
              />
            ))
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  greeting: {
    fontSize: 13,
    fontFamily: "Cairo_500Medium",
    marginBottom: 2,
  },
  title: {
    fontSize: 28,
    fontFamily: "Cairo_700Bold",
  },
  addBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  scroll: {
    paddingHorizontal: 20,
    gap: 24,
  },
  section: {
    gap: 12,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: "Cairo_700Bold",
  },
  sectionSub: {
    fontSize: 12,
    fontFamily: "Cairo_400Regular",
    marginTop: 2,
  },
  totalPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  totalText: {
    fontSize: 12,
    fontFamily: "Cairo_600SemiBold",
  },
  seeAll: {
    fontSize: 13,
    fontFamily: "Cairo_500Medium",
    paddingTop: 4,
  },
  kpiRow: {
    flexDirection: "row",
    gap: 10,
  },
  emptyCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 32,
    alignItems: "center",
    gap: 10,
  },
  empty: {
    fontSize: 14,
    fontFamily: "Cairo_400Regular",
    textAlign: "center",
  },
  emptyBtn: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
    marginTop: 4,
  },
  emptyBtnText: {
    fontSize: 14,
    fontFamily: "Cairo_600SemiBold",
  },
});
