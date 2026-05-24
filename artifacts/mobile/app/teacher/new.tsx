import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { router } from "expo-router";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { useColors } from "@/hooks/useColors";
import { useTeachers } from "@/hooks/useTeachers";
import { useStatuses } from "@/hooks/useStatuses";
import { FormField } from "@/components/FormField";

export default function NewTeacherScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { addTeacher } = useTeachers();
  const { statuses } = useStatuses();

  const [name, setName] = useState("");
  const [subject, setSubject] = useState("");
  const [centerName, setCenterName] = useState("");
  const [phone, setPhone] = useState("");
  const [assistantName, setAssistantName] = useState("");
  const [assistantPhone, setAssistantPhone] = useState("");
  const [statusId, setStatusId] = useState<number | null>(
    statuses[0]?.id ?? null
  );
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!name.trim()) e.name = "الاسم مطلوب";
    if (!phone.trim()) e.phone = "رقم الهاتف مطلوب";
    return e;
  };

  const handleSave = async () => {
    const e = validate();
    if (Object.keys(e).length > 0) {
      setErrors(e);
      return;
    }
    setSaving(true);
    try {
      await addTeacher({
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
      router.back();
    } catch (err) {
      Alert.alert("خطأ", "فشل حفظ بيانات المعلم.");
    } finally {
      setSaving(false);
    }
  };

  const topPadding = Platform.OS === "web" ? 67 : insets.top;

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
          معلم جديد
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

      <KeyboardAwareScrollView
        contentContainerStyle={[
          styles.form,
          {
            paddingBottom:
              (Platform.OS === "web" ? 34 : insets.bottom) + 40,
          },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        bottomOffset={20}
      >
        <FormField
          label="الاسم الكامل"
          required
          value={name}
          onChangeText={(t) => {
            setName(t);
            setErrors((e) => ({ ...e, name: "" }));
          }}
          placeholder="مثال: أحمد حسن"
          error={errors.name}
          autoCapitalize="words"
        />

        <FormField
          label="المادة الدراسية"
          value={subject}
          onChangeText={setSubject}
          placeholder="مثال: الرياضيات"
          autoCapitalize="words"
        />

        <FormField
          label="اسم السنتر / المركز"
          value={centerName}
          onChangeText={setCenterName}
          placeholder="مثال: سنتر النور"
          autoCapitalize="words"
        />

        <FormField
          label="رقم الهاتف"
          required
          value={phone}
          onChangeText={(t) => {
            setPhone(t);
            setErrors((e) => ({ ...e, phone: "" }));
          }}
          placeholder="+20 1XX XXX XXXX"
          error={errors.phone}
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
          placeholder="اختياري"
          keyboardType="phone-pad"
        />

        <View style={styles.fieldGroup}>
          <Text style={[styles.label, { color: colors.mutedForeground }]}>
            الحالة
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.statusPills}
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

        <View style={styles.fieldGroup}>
          <Text style={[styles.label, { color: colors.mutedForeground }]}>
            ملاحظات
          </Text>
          <TextInput
            value={notes}
            onChangeText={setNotes}
            placeholder="ملاحظات إضافية..."
            placeholderTextColor={colors.mutedForeground}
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
          />
        </View>
      </KeyboardAwareScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 16,
    gap: 12,
  },
  backBtn: {
    padding: 4,
  },
  title: {
    flex: 1,
    fontSize: 22,
    fontFamily: "Cairo_700Bold",
  },
  saveBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  form: {
    paddingHorizontal: 20,
    gap: 20,
    paddingTop: 8,
  },
  fieldGroup: {
    gap: 8,
  },
  label: {
    fontSize: 13,
    fontFamily: "Cairo_500Medium",
  },
  statusPills: {
    gap: 8,
  },
  statusPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  statusPillText: {
    fontSize: 13,
    fontFamily: "Cairo_500Medium",
  },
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
