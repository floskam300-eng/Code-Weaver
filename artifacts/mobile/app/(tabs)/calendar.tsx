import React, { useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useAppointments } from "@/hooks/useAppointments";
import { AppointmentItem } from "@/components/AppointmentItem";

const DAYS = ["أحد", "إثنين", "ثلاثاء", "أربعاء", "خميس", "جمعة", "سبت"];
const MONTHS = [
  "يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
  "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"
];

function isSameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function getMonthDays(year: number, month: number) {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (Date | null)[] = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));
  return cells;
}

export default function CalendarScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const today = new Date();

  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDate, setSelectedDate] = useState<Date>(today);

  const { appointments, loading, toggleCompleted, deleteAppointment } =
    useAppointments();

  const cells = useMemo(
    () => getMonthDays(viewYear, viewMonth),
    [viewYear, viewMonth]
  );

  const appointmentDates = useMemo(() => {
    return new Set(
      appointments.map((a) =>
        new Date(a.appointment_date).toDateString()
      )
    );
  }, [appointments]);

  const selectedAppointments = useMemo(() => {
    return appointments.filter((a) =>
      isSameDay(new Date(a.appointment_date), selectedDate)
    );
  }, [appointments, selectedDate]);

  const goPrev = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNext = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : 0;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          { paddingTop: topPadding + 16, backgroundColor: colors.background },
        ]}
      >
        <View style={styles.titleRow}>
          <Text style={[styles.title, { color: colors.foreground }]}>
            التقويم
          </Text>
          <Pressable
            onPress={() =>
              router.push({
                pathname: "/appointment/new",
                params: { date: selectedDate.toISOString() },
              })
            }
            style={({ pressed }) => [
              styles.addBtn,
              { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 },
            ]}
          >
            <Feather name="plus" size={20} color={colors.primaryForeground} />
          </Pressable>
        </View>

        <View
          style={[
            styles.calCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={styles.monthNav}>
            <Pressable onPress={goPrev} style={styles.navBtn}>
              <Feather name="chevron-left" size={20} color={colors.foreground} />
            </Pressable>
            <Text style={[styles.monthLabel, { color: colors.foreground }]}>
              {MONTHS[viewMonth]} {viewYear}
            </Text>
            <Pressable onPress={goNext} style={styles.navBtn}>
              <Feather name="chevron-right" size={20} color={colors.foreground} />
            </Pressable>
          </View>

          <View style={styles.dayHeaders}>
            {DAYS.map((d) => (
              <Text
                key={d}
                style={[styles.dayHeader, { color: colors.mutedForeground }]}
              >
                {d}
              </Text>
            ))}
          </View>

          <View style={styles.grid}>
            {cells.map((date, idx) => {
              if (!date) {
                return <View key={`empty-${idx}`} style={styles.cell} />;
              }
              const isToday = isSameDay(date, today);
              const isSelected = isSameDay(date, selectedDate);
              const hasDot = appointmentDates.has(date.toDateString());

              return (
                <Pressable
                  key={date.toDateString()}
                  onPress={() => setSelectedDate(date)}
                  style={[
                    styles.cell,
                    isSelected && {
                      backgroundColor: colors.primary,
                      borderRadius: 20,
                    },
                    !isSelected && isToday && {
                      backgroundColor: colors.primary + "22",
                      borderRadius: 20,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.cellText,
                      {
                        color: isSelected
                          ? colors.primaryForeground
                          : isToday
                          ? colors.primary
                          : colors.foreground,
                        fontFamily: isToday
                          ? "Inter_700Bold"
                          : "Inter_400Regular",
                      },
                    ]}
                  >
                    {date.getDate()}
                  </Text>
                  {hasDot && !isSelected && (
                    <View
                      style={[
                        styles.dot,
                        { backgroundColor: colors.primary },
                      ]}
                    />
                  )}
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>

      <View style={styles.agendaHeader}>
        <Text style={[styles.agendaDate, { color: colors.foreground }]}>
          {selectedDate.toLocaleDateString("ar-EG", {
            weekday: "long",
            month: "long",
            day: "numeric",
          })}
        </Text>
        <Text style={[styles.aptsCount, { color: colors.mutedForeground }]}>
          {selectedAppointments.length === 0
            ? "لا توجد اجتماعات"
            : selectedAppointments.length === 1
            ? "اجتماع واحد"
            : selectedAppointments.length === 2
            ? "اجتماعان"
            : `${selectedAppointments.length} اجتماعات`}
        </Text>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : selectedAppointments.length === 0 ? (
        <View style={styles.center}>
          <Feather name="calendar" size={28} color={colors.mutedForeground} />
          <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
            لا توجد اجتماعات في هذا اليوم
          </Text>
        </View>
      ) : (
        <FlatList
          data={selectedAppointments}
          keyExtractor={(a) => String(a.id)}
          renderItem={({ item }) => (
            <AppointmentItem
              appointment={item}
              onToggle={() => toggleCompleted(item.id, item.is_completed)}
              onDelete={() => deleteAppointment(item.id)}
            />
          )}
          contentContainerStyle={[
            styles.list,
            { paddingBottom: bottomPadding + 100 },
          ]}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 0,
    gap: 12,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
    fontSize: 28,
    fontFamily: "Cairo_700Bold",
  },
  addBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  calCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  monthNav: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  navBtn: {
    padding: 4,
  },
  monthLabel: {
    fontSize: 16,
    fontFamily: "Cairo_700Bold",
  },
  dayHeaders: {
    flexDirection: "row",
  },
  dayHeader: {
    flex: 1,
    textAlign: "center",
    fontSize: 11,
    fontFamily: "Cairo_500Medium",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  cell: {
    width: "14.28%",
    aspectRatio: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
  },
  cellText: {
    fontSize: 14,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  agendaHeader: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  agendaDate: {
    fontSize: 15,
    fontFamily: "Cairo_600SemiBold",
  },
  aptsCount: {
    fontSize: 13,
    fontFamily: "Cairo_500Medium",
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  emptyText: {
    fontSize: 14,
    fontFamily: "Cairo_400Regular",
  },
  list: {
    paddingHorizontal: 20,
  },
});
