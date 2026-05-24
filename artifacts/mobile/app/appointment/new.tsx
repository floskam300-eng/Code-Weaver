import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Feather } from "@expo/vector-icons";
import * as Notifications from "expo-notifications";
import * as Haptics from "expo-haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useAppointments } from "@/hooks/useAppointments";
import { useTeachers } from "@/hooks/useTeachers";
import { FormField } from "@/components/FormField";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

function formatDateTimeLocal(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default function NewAppointmentScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ teacherId?: string; date?: string }>();
  const { addAppointment } = useAppointments();
  const { teachers } = useTeachers();

  const initDate = params.date
    ? new Date(params.date)
    : (() => {
        const d = new Date();
        d.setMinutes(0, 0, 0);
        d.setHours(d.getHours() + 1);
        return d;
      })();

  const [title, setTitle] = useState("");
  const [dateTimeStr, setDateTimeStr] = useState(formatDateTimeLocal(initDate));
  const [selectedTeacherId, setSelectedTeacherId] = useState<number | null>(
    params.teacherId ? Number(params.teacherId) : null
  );
  const [notes, setNotes] = useState("");
  const [notifEnabled, setNotifEnabled] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notifStatus, setNotifStatus] = useState<string>("unknown");

  useEffect(() => {
    if (Platform.OS === "web") return;
    Notifications.getPermissionsAsync().then(({ status }) => {
      setNotifStatus(status);
    });
  }, []);

  const requestNotifPermission = async () => {
    if (Platform.OS === "web") return;
    const { status } = await Notifications.requestPermissionsAsync();
    setNotifStatus(status);
  };

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert("خطأ في التحقق", "عنوان الاجتماع مطلوب.");
      return;
    }

    const date = new Date(dateTimeStr);
    if (isNaN(date.getTime())) {
      Alert.alert("خطأ في التحقق", "تاريخ أو وقت غير صالح.");
      return;
    }

    if (notifEnabled && notifStatus !== "granted" && Platform.OS !== "web") {
      await requestNotifPermission();
    }

    setSaving(true);
    try {
      const selectedTeacher = teachers.find((t) => t.id === selectedTeacherId);
      await addAppointment(
        {
          teacher_id: selectedTeacherId,
          title: title.trim(),
          appointment_date: date.toISOString(),
          is_completed: 0,
          notes: notes.trim() || null,
        },
        notifEnabled ? (selectedTeacher?.name ?? null) : null
      );
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.back();
    } catch {
      Alert.alert("خطأ", "فشل حفظ الاجتماع.");
    } finally {
      setSaving(false);
    }
  };

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : insets.bottom;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          { paddingTop: topPadding + 12, backgroundColor: colors.background },
        ]}
      >
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.title, { color: colors.foreground }]}>
          اجتماع جديد
        </Text>
        <Pressable
          onPress={handleSave}
          disabled={saving}
          style={({ pressed }) => [
            styles.saveBtn,
            { backgroundColor: colors.primary, opacity: pressed || saving ? 0.75 : 1 },
          ]}
        >
          {saving ? (
            <ActivityIndicator size="small" color={colors.primaryForeground} />
          ) : (
            <Feather name="check" size={20} color={colors.primaryForeground} />
          )}
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.form,
          { paddingBottom: bottomPadding + 40 },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <FormField
          label="عنوان الاجتماع"
          required
          value={title}
          onChangeText={setTitle}
          placeholder="مثال: اجتماع أول، مكالمة متابعة"
          autoCapitalize="sentences"
        />

        <View style={styles.fieldGroup}>
          <Text style={[styles.label, { color: colors.mutedForeground }]}>
            التاريخ والوقت
          </Text>
          {Platform.OS === "web" ? (
            <TextInput
              value={dateTimeStr}
              onChangeText={setDateTimeStr}
              placeholder="YYYY-MM-DDTHH:MM"
              placeholderTextColor={colors.mutedForeground}
              style={[
                styles.input,
                {
                  backgroundColor: colors.secondary,
                  color: colors.foreground,
                  borderColor: colors.border,
                },
              ]}
            />
          ) : (
            <TextInput
              value={dateTimeStr}
              onChangeText={setDateTimeStr}
              placeholder="YYYY-MM-DDTHH:MM"
              placeholderTextColor={colors.mutedForeground}
              style={[
                styles.input,
                {
                  backgroundColor: colors.secondary,
                  color: colors.foreground,
                  borderColor: colors.border,
                },
              ]}
            />
          )}
          <Text style={[styles.hint, { color: colors.mutedForeground }]}>
            الصيغة: YYYY-MM-DDTHH:MM (مثال: 2026-05-25T14:30)
          </Text>
        </View>

        <View style={styles.fieldGroup}>
          <Text style={[styles.label, { color: colors.mutedForeground }]}>
            المعلم (اختياري)
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.teacherPills}
          >
            <Pressable
              onPress={() => setSelectedTeacherId(null)}
              style={[
                styles.teacherPill,
                {
                  backgroundColor:
                    selectedTeacherId === null
                      ? colors.primary
                      : colors.secondary,
                  borderColor:
                    selectedTeacherId === null
                      ? colors.primary
                      : colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.teacherPillText,
                  {
                    color:
                      selectedTeacherId === null
                        ? colors.primaryForeground
                        : colors.mutedForeground,
                  },
                ]}
              >
                لا يوجد
              </Text>
            </Pressable>
            {teachers.map((t) => (
              <Pressable
                key={t.id}
                onPress={() =>
                  setSelectedTeacherId(
                    selectedTeacherId === t.id ? null : t.id
                  )
                }
                style={[
                  styles.teacherPill,
                  {
                    backgroundColor:
                      selectedTeacherId === t.id
                        ? colors.primary
                        : colors.secondary,
                    borderColor:
                      selectedTeacherId === t.id
                        ? colors.primary
                        : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.teacherPillText,
                    {
                      color:
                        selectedTeacherId === t.id
                          ? colors.primaryForeground
                          : colors.foreground,
                    },
                  ]}
                  numberOfLines={1}
                >
                  {t.name}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        <View style={styles.fieldGroup}>
          <Text style={[styles.label, { color: colors.mutedForeground }]}>
            ملاحظات
          </Text>
          <TextInput
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={3}
            placeholder="ملاحظات اختيارية..."
            placeholderTextColor={colors.mutedForeground}
            style={[
              styles.notesInput,
              {
                backgroundColor: colors.secondary,
                color: colors.foreground,
                borderColor: colors.border,
              },
            ]}
            textAlignVertical="top"
          />
        </View>

        {Platform.OS !== "web" && (
          <View
            style={[
              styles.notifRow,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View style={{ flex: 1 }}>
              <Text style={[styles.notifLabel, { color: colors.foreground }]}>
                تنبيه للتذكير
              </Text>
              <Text
                style={[styles.notifSub, { color: colors.mutedForeground }]}
              >
                {notifStatus === "granted"
                  ? "تنبيه في وقت الاجتماع"
                  : "اضغط لتفعيل التنبيهات"}
              </Text>
            </View>
            <Switch
              value={notifEnabled}
              onValueChange={async (v) => {
                if (v && notifStatus !== "granted") {
                  await requestNotifPermission();
                }
                setNotifEnabled(v);
              }}
              trackColor={{
                false: colors.border,
                true: colors.primary + "80",
              }}
              thumbColor={notifEnabled ? colors.primary : colors.mutedForeground}
            />
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 16,
    gap: 12,
  },
  backBtn: { padding: 4 },
  title: { flex: 1, fontSize: 22, fontFamily: "Cairo_700Bold" },
  saveBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  form: { paddingHorizontal: 20, gap: 20, paddingTop: 8 },
  fieldGroup: { gap: 8 },
  label: { fontSize: 13, fontFamily: "Cairo_500Medium" },
  input: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    fontFamily: "Cairo_400Regular",
  },
  hint: { fontSize: 11, fontFamily: "Cairo_400Regular" },
  teacherPills: { gap: 8 },
  teacherPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    maxWidth: 160,
  },
  teacherPillText: { fontSize: 13, fontFamily: "Cairo_500Medium" },
  notesInput: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    fontFamily: "Cairo_400Regular",
    minHeight: 80,
  },
  notifRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    gap: 12,
  },
  notifLabel: { fontSize: 15, fontFamily: "Cairo_600SemiBold" },
  notifSub: { fontSize: 12, fontFamily: "Cairo_400Regular", marginTop: 2 },
});
