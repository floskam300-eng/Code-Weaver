import React from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { AppointmentWithTeacher } from "@/constants/database";

interface Props {
  appointment: AppointmentWithTeacher;
  onToggle: () => void;
  onDelete?: () => void;
}

export function AppointmentItem({ appointment, onToggle, onDelete }: Props) {
  const colors = useColors();
  const date = new Date(appointment.appointment_date);
  const isCompleted = appointment.is_completed === 1;

  const dateStr = date.toLocaleDateString("ar-EG", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
  const timeStr = date.toLocaleTimeString("ar-EG", {
    hour: "2-digit",
    minute: "2-digit",
  });

  const handleToggle = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onToggle();
  };

  const handleDelete = () => {
    Alert.alert("حذف الموعد", "هل تريد حذف هذا الموعد؟", [
      { text: "إلغاء", style: "cancel" },
      { text: "حذف", style: "destructive", onPress: onDelete },
    ]);
  };

  return (
    <View
      style={[
        styles.item,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          opacity: isCompleted ? 0.55 : 1,
        },
      ]}
    >
      <Pressable onPress={handleToggle} style={styles.checkWrap}>
        <View
          style={[
            styles.check,
            {
              borderColor: isCompleted ? colors.primary : colors.border,
              backgroundColor: isCompleted ? colors.primary : "transparent",
            },
          ]}
        >
          {isCompleted && (
            <Feather name="check" size={11} color={colors.primaryForeground} />
          )}
        </View>
      </Pressable>

      <View style={styles.content}>
        <Text
          style={[
            styles.title,
            { color: colors.foreground },
            isCompleted && styles.strikethrough,
          ]}
          numberOfLines={1}
        >
          {appointment.title}
        </Text>
        <View style={styles.meta}>
          <Text style={[styles.metaText, { color: colors.primary }]}>
            {dateStr} · {timeStr}
          </Text>
          {appointment.teacher_name && (
            <Text
              style={[styles.metaText, { color: colors.mutedForeground }]}
              numberOfLines={1}
            >
              {appointment.teacher_name}
            </Text>
          )}
        </View>
        {appointment.notes ? (
          <Text
            style={[styles.notes, { color: colors.mutedForeground }]}
            numberOfLines={1}
          >
            {appointment.notes}
          </Text>
        ) : null}
      </View>

      {onDelete && (
        <Pressable onPress={handleDelete} style={styles.deleteBtn}>
          <Feather name="x" size={16} color={colors.mutedForeground} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  item: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 8,
    gap: 12,
  },
  checkWrap: {
    paddingTop: 2,
  },
  check: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    flex: 1,
    gap: 3,
  },
  title: {
    fontSize: 15,
    fontFamily: "Cairo_600SemiBold",
  },
  strikethrough: {
    textDecorationLine: "line-through",
  },
  meta: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  metaText: {
    fontSize: 12,
    fontFamily: "Cairo_500Medium",
  },
  notes: {
    fontSize: 12,
    fontFamily: "Cairo_400Regular",
    marginTop: 2,
  },
  deleteBtn: {
    padding: 2,
    paddingTop: 2,
  },
});
