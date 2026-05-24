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
  const [nameError, setNameError] = useState("");
  const [subject, setSubject] = useState("");
  const [centerName, setCenterName] = useState("");
  const [phone, setPhone] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [assistantName, setAssistantName] = useState("");
  const [assistantPhone, setAssistantPhone] = useState("");
  const [statusId, setStatusId] = useState<number | null>(
    statuses[0]?.id ?? null
  );
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const validate = (): boolean => {
    let valid = true;
    if (!name.trim()) {
      setNameError("الاسم مطلوب");
      valid = false;
    } else {
      setNameError("");
    }
    if (!phone.trim()) {
      setPhoneError("رقم الهاتف مطلوب");
      valid = false;
    } else {
      setPhoneError("");
    }
    return valid;
  };

  const handleSave = async () => {
    if (!validate()) return;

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
    } catch (err: any) {
      Alert.alert("خطأ", err?.message ?? "فشل حفظ بيانات المعلم. حاول مجدداً.");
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
            if (t.trim()) setNameError("");
          }}
          placeholder="مثال: أحمد حسن"
          error={nameError}
          autoCapitalize="words"
          maxLength={100}
        />

        <FormField
          label="المادة الدراسية"
          value={subject}
          onChangeText={setSubject}
          placeholder="مثال: الرياضيات (اختياري)"
          autoCapitalize="words"
          maxLength={100}
        />

        <FormField
          label="اسم السنتر / المركز"
          value={centerName}
          onChangeText={setCenterName}
          placeholder="مثال: سنتر النور (اختياري)"
          autoCapitalize="words"
          maxLength={100}
        />

        <FormField
          label="رقم الهاتف"
          required
          value={phone}
          onChangeText={(t) => {
            setPhone(t);
            if (t.trim()) setPhoneError("");
          }}
          placeholder="+20 1XX XXX XXXX"
          error={phoneError}
          keyboardType="phone-pad"
          maxLength={20}
        />

        <FormField
          label="اسم المساعد"
          value={assistantName}
          onChangeText={setAssistantName}
          placeholder="اختياري"
          autoCapitalize="words"
          maxLength={100}
        />

        <FormField
          label="هاتف المساعد"
          value={assistantPhone}
          onChangeText={setAssistantPhone}
          placeholder="اختياري"
          keyboardType="phone-pad"
          maxLength={20}
        />

        {statuses.length > 0 ? (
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
        ) : null}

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
            maxLength={500}
          />
          <Text style={[styles.charCount, { color: colors.mutedForeground }]}>
            {notes.length}/500
          </Text>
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
  charCount: {
    fontSize: 11,
    fontFamily: "Cairo_400Regular",
    textAlign: "right",
  },
});
