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

const ARABIC_MONTHS = [
  "يناير","فبراير","مارس","أبريل","مايو","يونيو",
  "يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر",
];

function formatDisplayDate(date: Date): string {
  const day = date.getDate();
  const month = ARABIC_MONTHS[date.getMonth()];
  const year = date.getFullYear();
  const hours = String(date.getHours()).padStart(2, "0");
  const mins = String(date.getMinutes()).padStart(2, "0");
  return `${day} ${month} ${year} - ${hours}:${mins}`;
}

function padTwo(n: number) {
  return String(n).padStart(2, "0");
}

function buildDateTimeStr(
  year: string,
  month: string,
  day: string,
  hour: string,
  minute: string
): string {
  return `${year}-${padTwo(Number(month))}-${padTwo(Number(day))}T${padTwo(Number(hour))}:${padTwo(Number(minute))}`;
}

function isValidDateParts(y: string, m: string, d: string, h: string, min: string): boolean {
  const yn = Number(y), mn = Number(m), dn = Number(d), hn = Number(h), minn = Number(min);
  if (isNaN(yn) || isNaN(mn) || isNaN(dn) || isNaN(hn) || isNaN(minn)) return false;
  if (yn < 2020 || yn > 2100) return false;
  if (mn < 1 || mn > 12) return false;
  if (dn < 1 || dn > 31) return false;
  if (hn < 0 || hn > 23) return false;
  if (minn < 0 || minn > 59) return false;
  const d2 = new Date(yn, mn - 1, dn);
  if (d2.getMonth() !== mn - 1) return false;
  return true;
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
  const [titleError, setTitleError] = useState("");

  const [year, setYear] = useState(String(initDate.getFullYear()));
  const [month, setMonth] = useState(String(initDate.getMonth() + 1));
  const [day, setDay] = useState(String(initDate.getDate()));
  const [hour, setHour] = useState(String(initDate.getHours()));
  const [minute, setMinute] = useState(String(initDate.getMinutes()));
  const [dateError, setDateError] = useState("");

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
    try {
      const { status } = await Notifications.requestPermissionsAsync();
      setNotifStatus(status);
    } catch {
      setNotifStatus("denied");
    }
  };

  const validateAndGetDate = (): Date | null => {
    if (!isValidDateParts(year, month, day, hour, minute)) {
      setDateError("تاريخ أو وقت غير صالح. تحقق من الأرقام المدخلة.");
      return null;
    }
    const d = new Date(
      Number(year),
      Number(month) - 1,
      Number(day),
      Number(hour),
      Number(minute),
      0,
      0
    );
    if (isNaN(d.getTime())) {
      setDateError("تاريخ أو وقت غير صالح.");
      return null;
    }
    setDateError("");
    return d;
  };

  const handleSave = async () => {
    let valid = true;

    if (!title.trim()) {
      setTitleError("عنوان الاجتماع مطلوب");
      valid = false;
    } else {
      setTitleError("");
    }

    const date = validateAndGetDate();
    if (!date) valid = false;

    if (!valid) return;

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
          appointment_date: date!.toISOString(),
          is_completed: 0,
          notes: notes.trim() || null,
        },
        notifEnabled ? (selectedTeacher?.name ?? null) : null
      );
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.back();
    } catch (err: any) {
      Alert.alert("خطأ", err?.message ?? "فشل حفظ الاجتماع. حاول مجدداً.");
    } finally {
      setSaving(false);
    }
  };

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : insets.bottom;

  const previewDate = isValidDateParts(year, month, day, hour, minute)
    ? new Date(Number(year), Number(month) - 1, Number(day), Number(hour), Number(minute))
    : null;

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
          onChangeText={(t) => {
            setTitle(t);
            if (t.trim()) setTitleError("");
          }}
          placeholder="مثال: اجتماع أول، مكالمة متابعة"
          autoCapitalize="sentences"
          error={titleError}
          maxLength={100}
        />

        <View style={styles.fieldGroup}>
          <Text style={[styles.label, { color: colors.mutedForeground }]}>
            التاريخ والوقت <Text style={{ color: colors.destructive }}>*</Text>
          </Text>

          <View style={styles.dateRow}>
            <View style={[styles.dateField, { flex: 1.5 }]}>
              <Text style={[styles.dateLabel, { color: colors.mutedForeground }]}>
                السنة
              </Text>
              <TextInput
                value={year}
                onChangeText={(v) => { setYear(v); setDateError(""); }}
                keyboardType="numeric"
                maxLength={4}
                placeholder="2026"
                placeholderTextColor={colors.mutedForeground}
                style={[styles.dateInput, {
                  backgroundColor: colors.secondary,
                  color: colors.foreground,
                  borderColor: dateError ? colors.destructive : colors.border,
                }]}
              />
            </View>
            <View style={[styles.dateField, { flex: 1 }]}>
              <Text style={[styles.dateLabel, { color: colors.mutedForeground }]}>
                الشهر
              </Text>
              <TextInput
                value={month}
                onChangeText={(v) => { setMonth(v); setDateError(""); }}
                keyboardType="numeric"
                maxLength={2}
                placeholder="5"
                placeholderTextColor={colors.mutedForeground}
                style={[styles.dateInput, {
                  backgroundColor: colors.secondary,
                  color: colors.foreground,
                  borderColor: dateError ? colors.destructive : colors.border,
                }]}
              />
            </View>
            <View style={[styles.dateField, { flex: 1 }]}>
              <Text style={[styles.dateLabel, { color: colors.mutedForeground }]}>
                اليوم
              </Text>
              <TextInput
                value={day}
                onChangeText={(v) => { setDay(v); setDateError(""); }}
                keyboardType="numeric"
                maxLength={2}
                placeholder="25"
                placeholderTextColor={colors.mutedForeground}
                style={[styles.dateInput, {
                  backgroundColor: colors.secondary,
                  color: colors.foreground,
                  borderColor: dateError ? colors.destructive : colors.border,
                }]}
              />
            </View>
          </View>

          <View style={styles.dateRow}>
            <View style={[styles.dateField, { flex: 1 }]}>
              <Text style={[styles.dateLabel, { color: colors.mutedForeground }]}>
                الساعة (0-23)
              </Text>
              <TextInput
                value={hour}
                onChangeText={(v) => { setHour(v); setDateError(""); }}
                keyboardType="numeric"
                maxLength={2}
                placeholder="14"
                placeholderTextColor={colors.mutedForeground}
                style={[styles.dateInput, {
                  backgroundColor: colors.secondary,
                  color: colors.foreground,
                  borderColor: dateError ? colors.destructive : colors.border,
                }]}
              />
            </View>
            <View style={[styles.dateField, { flex: 1 }]}>
              <Text style={[styles.dateLabel, { color: colors.mutedForeground }]}>
                الدقيقة (0-59)
              </Text>
              <TextInput
                value={minute}
                onChangeText={(v) => { setMinute(v); setDateError(""); }}
                keyboardType="numeric"
                maxLength={2}
                placeholder="30"
                placeholderTextColor={colors.mutedForeground}
                style={[styles.dateInput, {
                  backgroundColor: colors.secondary,
                  color: colors.foreground,
                  borderColor: dateError ? colors.destructive : colors.border,
                }]}
              />
            </View>
          </View>

          {dateError ? (
            <Text style={[styles.errorText, { color: colors.destructive }]}>
              {dateError}
            </Text>
          ) : previewDate ? (
            <View style={[styles.datePreview, { backgroundColor: colors.primary + "15", borderColor: colors.primary + "40" }]}>
              <Feather name="calendar" size={13} color={colors.primary} />
              <Text style={[styles.datePreviewText, { color: colors.primary }]}>
                {formatDisplayDate(previewDate)}
              </Text>
            </View>
          ) : null}
        </View>

        <View style={styles.fieldGroup}>
          <Text style={[styles.label, { color: colors.mutedForeground }]}>
            المعلم (اختياري)
          </Text>
          {teachers.length === 0 ? (
            <Text style={[styles.emptyHint, { color: colors.mutedForeground }]}>
              لا يوجد معلمون مضافون بعد
            </Text>
          ) : (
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
                      selectedTeacherId === null ? colors.primary : colors.secondary,
                    borderColor:
                      selectedTeacherId === null ? colors.primary : colors.border,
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
                  بدون معلم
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
                        selectedTeacherId === t.id ? colors.primary : colors.secondary,
                      borderColor:
                        selectedTeacherId === t.id ? colors.primary : colors.border,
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
          )}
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
            maxLength={500}
          />
          <Text style={[styles.charCount, { color: colors.mutedForeground }]}>
            {notes.length}/500
          </Text>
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
              <Text style={[styles.notifSub, { color: colors.mutedForeground }]}>
                {notifStatus === "granted"
                  ? "سيصلك تنبيه في وقت الاجتماع"
                  : notifStatus === "denied"
                  ? "تم رفض الإذن - تحقق من إعدادات الجهاز"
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
  dateRow: { flexDirection: "row", gap: 8 },
  dateField: { gap: 4 },
  dateLabel: { fontSize: 11, fontFamily: "Cairo_400Regular" },
  dateInput: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    fontFamily: "Cairo_500Medium",
    textAlign: "center",
  },
  errorText: { fontSize: 12, fontFamily: "Cairo_400Regular" },
  datePreview: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  datePreviewText: { fontSize: 13, fontFamily: "Cairo_500Medium" },
  emptyHint: { fontSize: 13, fontFamily: "Cairo_400Regular" },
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
  charCount: { fontSize: 11, fontFamily: "Cairo_400Regular", textAlign: "right" },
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
