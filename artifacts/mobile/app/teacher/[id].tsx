import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { useColors } from "@/hooks/useColors";
import { useTeachers } from "@/hooks/useTeachers";
import { useStatuses } from "@/hooks/useStatuses";
import { useAppointments } from "@/hooks/useAppointments";
import { TeacherWithStatus } from "@/constants/database";
import { StatusBadge } from "@/components/StatusBadge";
import { AppointmentItem } from "@/components/AppointmentItem";
import { FormField } from "@/components/FormField";

export default function TeacherDetailScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const teacherId = Number(id);

  const { getTeacher, updateTeacher, deleteTeacher } = useTeachers();
  const { statuses } = useStatuses();
  const {
    appointments,
    toggleCompleted,
    deleteAppointment,
  } = useAppointments({ teacherId });

  const [teacher, setTeacher] = useState<TeacherWithStatus | null>(null);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState("");
  const [subject, setSubject] = useState("");
  const [centerName, setCenterName] = useState("");
  const [phone, setPhone] = useState("");
  const [assistantName, setAssistantName] = useState("");
  const [assistantPhone, setAssistantPhone] = useState("");
  const [statusId, setStatusId] = useState<number | null>(null);
  const [notes, setNotes] = useState("");

  useEffect(() => {
    async function load() {
      setLoading(true);
      const t = await getTeacher(teacherId);
      if (t) {
        setTeacher(t);
        setName(t.name);
        setSubject(t.subject ?? "");
        setCenterName(t.center_name ?? "");
        setPhone(t.phone);
        setAssistantName(t.assistant_name ?? "");
        setAssistantPhone(t.assistant_phone ?? "");
        setStatusId(t.status_id);
        setNotes(t.notes ?? "");
      }
      setLoading(false);
    }
    load();
  }, [teacherId]);

  const handleSave = async () => {
    if (!name.trim() || !phone.trim()) {
      Alert.alert("خطأ في التحقق", "الاسم ورقم الهاتف مطلوبان.");
      return;
    }
    setSaving(true);
    try {
      await updateTeacher(teacherId, {
        name: name.trim(),
        subject: subject.trim() || null,
        center_name: centerName.trim() || null,
        phone: phone.trim(),
        assistant_name: assistantName.trim() || null,
        assistant_phone: assistantPhone.trim() || null,
        status_id: statusId,
        notes: notes.trim() || null,
      });
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      const updated = await getTeacher(teacherId);
      setTeacher(updated);
      setEditing(false);
    } catch {
      Alert.alert("خطأ", "فشل حفظ التعديلات.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      "حذف المعلم",
      `هل تريد حذف المعلم ${teacher?.name} وجميع مواعيده؟`,
      [
        { text: "إلغاء", style: "cancel" },
        {
          text: "حذف",
          style: "destructive",
          onPress: async () => {
            await deleteTeacher(teacherId);
            router.back();
          },
        },
      ]
    );
  };

  const handleCall = async (p: string) => {
    if (Platform.OS === "web") return;
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await Linking.openURL(`tel:${p}`);
  };

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : insets.bottom;

  if (loading) {
    return (
      <View
        style={[
          styles.center,
          { flex: 1, backgroundColor: colors.background },
        ]}
      >
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (!teacher) {
    return (
      <View
        style={[
          styles.center,
          { flex: 1, backgroundColor: colors.background },
        ]}
      >
        <Text style={{ color: colors.foreground }}>المعلم غير موجود</Text>
      </View>
    );
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          { paddingTop: topPadding + 12, backgroundColor: colors.background },
        ]}
      >
        <Pressable onPress={() => router.back()} style={styles.iconBtn}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </Pressable>
        <Text
          style={[styles.title, { color: colors.foreground }]}
          numberOfLines={1}
        >
          {teacher.name}
        </Text>
        <View style={styles.headerActions}>
          {!editing ? (
            <>
              <Pressable
                onPress={() => setEditing(true)}
                style={styles.iconBtn}
              >
                <Feather name="edit-2" size={20} color={colors.foreground} />
              </Pressable>
              <Pressable onPress={handleDelete} style={styles.iconBtn}>
                <Feather
                  name="trash-2"
                  size={20}
                  color={colors.destructive}
                />
              </Pressable>
            </>
          ) : (
            <>
              <Pressable
                onPress={() => setEditing(false)}
                style={styles.iconBtn}
              >
                <Feather name="x" size={22} color={colors.foreground} />
              </Pressable>
              <Pressable
                onPress={handleSave}
                disabled={saving}
                style={({ pressed }) => [
                  styles.saveBtn,
                  {
                    backgroundColor: colors.primary,
                    opacity: pressed || saving ? 0.75 : 1,
                  },
                ]}
              >
                {saving ? (
                  <ActivityIndicator
                    size="small"
                    color={colors.primaryForeground}
                  />
                ) : (
                  <Feather
                    name="check"
                    size={18}
                    color={colors.primaryForeground}
                  />
                )}
              </Pressable>
            </>
          )}
        </View>
      </View>

      {editing ? (
        <KeyboardAwareScrollView
          contentContainerStyle={[
            styles.form,
            { paddingBottom: bottomPadding + 40 },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          bottomOffset={20}
        >
          <FormField
            label="الاسم الكامل"
            required
            value={name}
            onChangeText={setName}
            placeholder="الاسم"
            autoCapitalize="words"
          />
          <FormField
            label="المادة الدراسية"
            value={subject}
            onChangeText={setSubject}
            placeholder="المادة"
            autoCapitalize="words"
          />
          <FormField
            label="اسم السنتر / المركز"
            value={centerName}
            onChangeText={setCenterName}
            placeholder="السنتر"
            autoCapitalize="words"
          />
          <FormField
            label="الهاتف"
            required
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
          />
          <FormField
            label="اسم المساعد"
            value={assistantName}
            onChangeText={setAssistantName}
            placeholder="اختياري"
            autoCapitalize="words"
          />
          <FormField
            label="هاتف المساعد"
            value={assistantPhone}
            onChangeText={setAssistantPhone}
            keyboardType="phone-pad"
          />

          <View style={{ gap: 8 }}>
            <Text style={[styles.label, { color: colors.mutedForeground }]}>
              الحالة
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 8 }}
            >
              {statuses.map((s) => (
                <Pressable
                  key={s.id}
                  onPress={() => setStatusId(s.id)}
                  style={[
                    styles.statusPill,
                    {
                      backgroundColor:
                        statusId === s.id ? s.color : s.color + "18",
                      borderColor:
                        statusId === s.id ? s.color : s.color + "40",
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.statusPillText,
                      { color: statusId === s.id ? "#fff" : s.color },
                    ]}
                  >
                    {s.name}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>

          <View style={{ gap: 8 }}>
            <Text style={[styles.label, { color: colors.mutedForeground }]}>
              ملاحظات
            </Text>
            <TextInput
              value={notes}
              onChangeText={setNotes}
              multiline
              numberOfLines={4}
              style={[
                styles.notesInput,
                {
                  backgroundColor: colors.secondary,
                  color: colors.foreground,
                  borderColor: colors.border,
                },
              ]}
              textAlignVertical="top"
              placeholderTextColor={colors.mutedForeground}
              placeholder="ملاحظات إضافية..."
            />
          </View>
        </KeyboardAwareScrollView>
      ) : (
        <ScrollView
          contentContainerStyle={[
            styles.detail,
            { paddingBottom: bottomPadding + 40 },
          ]}
          showsVerticalScrollIndicator={false}
        >
          <View
            style={[
              styles.infoCard,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View style={styles.avatar}>
              <Text style={[styles.avatarText, { color: colors.primary }]}>
                {teacher.name.charAt(0).toUpperCase()}
              </Text>
            </View>
            <Text style={[styles.detailName, { color: colors.foreground }]}>
              {teacher.name}
            </Text>
            {teacher.subject && (
              <Text
                style={[styles.detailSub, { color: colors.mutedForeground }]}
              >
                {teacher.subject}
              </Text>
            )}
            {teacher.status_name && teacher.status_color && (
              <StatusBadge
                name={teacher.status_name}
                color={teacher.status_color}
              />
            )}
          </View>

          {teacher.center_name && (
            <InfoRow
              icon="map-pin"
              label="السنتر / المركز"
              value={teacher.center_name}
              colors={colors}
            />
          )}

          <Pressable
            onPress={() => handleCall(teacher.phone)}
            style={[
              styles.callRow,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <Feather name="phone" size={16} color={colors.primary} />
            <Text style={[styles.callText, { color: colors.foreground }]}>
              {teacher.phone}
            </Text>
            <View
              style={[
                styles.callBadge,
                { backgroundColor: colors.primary + "18" },
              ]}
            >
              <Feather name="phone-call" size={13} color={colors.primary} />
            </View>
          </Pressable>

          {teacher.assistant_phone && (
            <Pressable
              onPress={() => handleCall(teacher.assistant_phone!)}
              style={[
                styles.callRow,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <Feather
                name="user"
                size={16}
                color={colors.mutedForeground}
              />
              <View style={{ flex: 1 }}>
                {teacher.assistant_name && (
                  <Text
                    style={[
                      styles.assistantName,
                      { color: colors.mutedForeground },
                    ]}
                  >
                    مساعد: {teacher.assistant_name}
                  </Text>
                )}
                <Text
                  style={[styles.callText, { color: colors.foreground }]}
                >
                  {teacher.assistant_phone}
                </Text>
              </View>
              <View
                style={[
                  styles.callBadge,
                  { backgroundColor: colors.primary + "18" },
                ]}
              >
                <Feather name="phone-call" size={13} color={colors.primary} />
              </View>
            </Pressable>
          )}

          {teacher.notes && (
            <View
              style={[
                styles.notesCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.notesLabel, { color: colors.mutedForeground }]}>
                ملاحظات
              </Text>
              <Text style={[styles.notesText, { color: colors.foreground }]}>
                {teacher.notes}
              </Text>
            </View>
          )}

          <View style={styles.aptsSection}>
            <View style={styles.aptsSectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                الاجتماعات
              </Text>
              <Pressable
                onPress={() =>
                  router.push({
                    pathname: "/appointment/new",
                    params: { teacherId: teacherId },
                  })
                }
                style={({ pressed }) => [
                  styles.addAptBtn,
                  { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 },
                ]}
              >
                <Feather name="plus" size={16} color={colors.primaryForeground} />
              </Pressable>
            </View>

            {appointments.length === 0 ? (
              <Text style={[styles.noApts, { color: colors.mutedForeground }]}>
                لا توجد اجتماعات مجدولة
              </Text>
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
      )}
    </View>
  );
}

function InfoRow({
  icon,
  label,
  value,
  colors,
}: {
  icon: string;
  label: string;
  value: string;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <View
      style={[
        styles.infoRow,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      <Feather name={icon as any} size={16} color={colors.mutedForeground} />
      <View style={{ flex: 1 }}>
        <Text style={[styles.infoRowLabel, { color: colors.mutedForeground }]}>
          {label}
        </Text>
        <Text style={[styles.infoRowValue, { color: colors.foreground }]}>
          {value}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  center: { alignItems: "center", justifyContent: "center" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 16,
    gap: 10,
  },
  iconBtn: { padding: 6 },
  title: {
    flex: 1,
    fontSize: 20,
    fontFamily: "Cairo_700Bold",
  },
  headerActions: { flexDirection: "row", gap: 4, alignItems: "center" },
  saveBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  form: { paddingHorizontal: 20, gap: 20, paddingTop: 8 },
  detail: { paddingHorizontal: 20, gap: 10, paddingTop: 8 },
  infoCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 24,
    alignItems: "center",
    gap: 8,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#0EA5E920",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  avatarText: { fontSize: 28, fontFamily: "Cairo_700Bold" },
  detailName: { fontSize: 22, fontFamily: "Cairo_700Bold" },
  detailSub: { fontSize: 14, fontFamily: "Cairo_400Regular" },
  infoRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  infoRowLabel: { fontSize: 11, fontFamily: "Cairo_400Regular" },
  infoRowValue: { fontSize: 15, fontFamily: "Cairo_500Medium" },
  callRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  callText: { flex: 1, fontSize: 15, fontFamily: "Cairo_500Medium" },
  callBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  assistantName: { fontSize: 11, fontFamily: "Cairo_400Regular" },
  notesCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    gap: 6,
  },
  notesLabel: { fontSize: 11, fontFamily: "Cairo_500Medium" },
  notesText: { fontSize: 14, fontFamily: "Cairo_400Regular", lineHeight: 20 },
  aptsSection: { gap: 10, marginTop: 6 },
  aptsSectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sectionTitle: { fontSize: 18, fontFamily: "Cairo_700Bold" },
  addAptBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  noApts: { fontSize: 14, fontFamily: "Cairo_400Regular" },
  label: { fontSize: 13, fontFamily: "Cairo_500Medium" },
  statusPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  statusPillText: { fontSize: 13, fontFamily: "Cairo_500Medium" },
  notesInput: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    fontFamily: "Cairo_400Regular",
    minHeight: 100,
  },
});
