import React from "react";
import {
  Alert,
  Linking,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Feather, MaterialIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { TeacherWithStatus } from "@/constants/database";
import { StatusBadge } from "./StatusBadge";

interface Props {
  teacher: TeacherWithStatus;
  onPress: () => void;
  onDelete?: () => void;
}

function CallButton({ phone, label }: { phone: string; label: string }) {
  const colors = useColors();

  const handleCall = async () => {
    if (Platform.OS === "web") return;
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const url = `tel:${phone}`;
    const supported = await Linking.canOpenURL(url);
    if (supported) {
      await Linking.openURL(url);
    } else {
      Alert.alert("لا يمكن الاتصال", `${phone}`);
    }
  };

  return (
    <Pressable
      onPress={handleCall}
      style={({ pressed }) => [
        styles.callBtn,
        { backgroundColor: colors.primary + "18", opacity: pressed ? 0.7 : 1 },
      ]}
    >
      <Feather name="phone-call" size={14} color={colors.primary} />
    </Pressable>
  );
}

export function TeacherCard({ teacher, onPress, onDelete }: Props) {
  const colors = useColors();

  const handleDelete = () => {
    Alert.alert(
      "حذف المعلم",
      `هل تريد حذف المعلم ${teacher.name} وجميع مواعيده؟`,
      [
        { text: "إلغاء", style: "cancel" },
        { text: "حذف", style: "destructive", onPress: onDelete },
      ]
    );
  };

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          opacity: pressed ? 0.92 : 1,
        },
      ]}
    >
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={[styles.avatarText, { color: colors.primary }]}>
            {teacher.name.charAt(0).toUpperCase()}
          </Text>
        </View>
        <View style={styles.info}>
          <Text
            style={[styles.name, { color: colors.foreground }]}
            numberOfLines={1}
          >
            {teacher.name}
          </Text>
          {teacher.subject && (
            <Text
              style={[styles.subject, { color: colors.mutedForeground }]}
              numberOfLines={1}
            >
              {teacher.subject}
            </Text>
          )}
          {teacher.center_name && (
            <View style={styles.centerRow}>
              <MaterialIcons
                name="location-on"
                size={12}
                color={colors.mutedForeground}
              />
              <Text
                style={[styles.center, { color: colors.mutedForeground }]}
                numberOfLines={1}
              >
                {teacher.center_name}
              </Text>
            </View>
          )}
        </View>
        {onDelete && (
          <Pressable onPress={handleDelete} style={styles.deleteBtn}>
            <Feather name="trash-2" size={16} color={colors.mutedForeground} />
          </Pressable>
        )}
      </View>

      <View style={styles.footer}>
        <View style={styles.phones}>
          <View style={styles.phoneRow}>
            <Text
              style={[styles.phone, { color: colors.foreground }]}
              numberOfLines={1}
            >
              {teacher.phone}
            </Text>
            <CallButton phone={teacher.phone} label="Teacher" />
          </View>
          {teacher.assistant_phone && (
            <View style={styles.phoneRow}>
              <Text
                style={[styles.phone, { color: colors.mutedForeground }]}
                numberOfLines={1}
              >
                {teacher.assistant_name
                  ? `مساعد: ${teacher.assistant_name} (${teacher.assistant_phone})`
                  : teacher.assistant_phone}
              </Text>
              <CallButton phone={teacher.assistant_phone} label="Assistant" />
            </View>
          )}
        </View>

        {teacher.status_name && teacher.status_color && (
          <StatusBadge
            name={teacher.status_name}
            color={teacher.status_color}
            small
          />
        )}
      </View>

      {teacher.notes ? (
        <Text
          style={[styles.notes, { color: colors.mutedForeground }]}
          numberOfLines={2}
        >
          {teacher.notes}
        </Text>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 10,
    gap: 12,
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#0EA5E920",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  avatarText: {
    fontSize: 18,
    fontFamily: "Cairo_700Bold",
  },
  info: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: 16,
    fontFamily: "Cairo_600SemiBold",
  },
  subject: {
    fontSize: 13,
    fontFamily: "Cairo_400Regular",
  },
  centerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    marginTop: 1,
  },
  center: {
    fontSize: 12,
    fontFamily: "Cairo_400Regular",
  },
  deleteBtn: {
    padding: 4,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  phones: {
    flex: 1,
    gap: 4,
  },
  phoneRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  phone: {
    fontSize: 13,
    fontFamily: "Cairo_500Medium",
    flex: 1,
  },
  callBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  notes: {
    fontSize: 13,
    fontFamily: "Cairo_400Regular",
    lineHeight: 18,
    paddingTop: 4,
    borderTopWidth: 1,
    borderTopColor: "#ffffff10",
  },
});
