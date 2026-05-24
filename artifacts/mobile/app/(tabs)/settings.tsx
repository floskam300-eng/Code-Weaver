import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { useStatuses } from "@/hooks/useStatuses";
import { Status } from "@/constants/database";
import { ColorPicker } from "@/components/ColorPicker";
import { StatusBadge } from "@/components/StatusBadge";

interface StatusModalProps {
  visible: boolean;
  editing: Status | null;
  onClose: () => void;
  onSave: (name: string, color: string) => void;
}

function StatusModal({ visible, editing, onClose, onSave }: StatusModalProps) {
  const colors = useColors();
  const [name, setName] = useState(editing?.name ?? "");
  const [color, setColor] = useState(editing?.color ?? "#3B82F6");
  const [error, setError] = useState("");

  React.useEffect(() => {
    if (visible) {
      setName(editing?.name ?? "");
      setColor(editing?.color ?? "#3B82F6");
      setError("");
    }
  }, [visible, editing]);

  const handleSave = () => {
    if (!name.trim()) {
      setError("الاسم مطلوب");
      return;
    }
    onSave(name.trim(), color);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable
          style={[styles.modal, { backgroundColor: colors.card }]}
          onPress={() => {}}
        >
          <Text style={[styles.modalTitle, { color: colors.foreground }]}>
            {editing ? "تعديل الحالة" : "حالة جديدة"}
          </Text>

          <View style={styles.fieldGroup}>
            <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>
              الاسم
            </Text>
            <TextInput
              value={name}
              onChangeText={(t) => {
                setName(t);
                setError("");
              }}
              placeholder="اسم الحالة..."
              placeholderTextColor={colors.mutedForeground}
              style={[
                styles.input,
                {
                  backgroundColor: colors.secondary,
                  color: colors.foreground,
                  borderColor: error ? colors.destructive : colors.border,
                },
              ]}
            />
            {error ? (
              <Text style={[styles.errorText, { color: colors.destructive }]}>
                {error}
              </Text>
            ) : null}
          </View>

          <View style={styles.fieldGroup}>
            <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>
              اللون
            </Text>
            <ColorPicker value={color} onChange={setColor} />
            <StatusBadge name={name || "معاينة"} color={color} />
          </View>

          <View style={styles.modalActions}>
            <Pressable
              onPress={onClose}
              style={[
                styles.actionBtn,
                { backgroundColor: colors.secondary },
              ]}
            >
              <Text
                style={[styles.actionText, { color: colors.foreground }]}
              >
                إلغاء
              </Text>
            </Pressable>
            <Pressable
              onPress={handleSave}
              style={[
                styles.actionBtn,
                styles.primaryBtn,
                { backgroundColor: colors.primary },
              ]}
            >
              <Text
                style={[
                  styles.actionText,
                  { color: colors.primaryForeground },
                ]}
              >
                حفظ
              </Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

export default function SettingsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { statuses, loading, addStatus, updateStatus, deleteStatus } =
    useStatuses();
  const [modalVisible, setModalVisible] = useState(false);
  const [editing, setEditing] = useState<Status | null>(null);

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : 0;

  const openEdit = (status: Status) => {
    setEditing(status);
    setModalVisible(true);
  };

  const openNew = () => {
    setEditing(null);
    setModalVisible(true);
  };

  const handleSave = async (name: string, color: string) => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (editing) {
      await updateStatus(editing.id, name, color);
    } else {
      await addStatus(name, color);
    }
    setModalVisible(false);
  };

  const handleDelete = (status: Status) => {
    if (statuses.length <= 1) {
      Alert.alert("لا يمكن الحذف", "يجب أن يكون لديك حالة واحدة على الأقل.");
      return;
    }
    const others = statuses.filter((s) => s.id !== status.id);
    Alert.alert(
      "حذف الحالة",
      `المعلمون الذين لديهم حالة "${status.name}" سيتم إعادة تعيينهم. اختر حالة جديدة لهم:`,
      [
        { text: "إلغاء", style: "cancel" },
        {
          text: "إزالة الحالة من المعلمين",
          onPress: () => deleteStatus(status.id, null),
        },
        ...others.map((s) => ({
          text: `نقل إلى "${s.name}"`,
          onPress: () => deleteStatus(status.id, s.id),
        })),
      ]
    );
  };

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
            الحالات
          </Text>
          <Pressable
            onPress={openNew}
            style={({ pressed }) => [
              styles.addBtn,
              { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 },
            ]}
          >
            <Feather name="plus" size={20} color={colors.primaryForeground} />
          </Pressable>
        </View>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
          إدارة مراحل متابعة المعلمين
        </Text>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={statuses}
          keyExtractor={(s) => String(s.id)}
          renderItem={({ item }) => (
            <View
              style={[
                styles.statusRow,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                },
              ]}
            >
              <View
                style={[styles.colorSwatch, { backgroundColor: item.color }]}
              />
              <Text
                style={[styles.statusName, { color: colors.foreground }]}
                numberOfLines={1}
              >
                {item.name}
              </Text>
              <View style={styles.rowActions}>
                <Pressable
                  onPress={() => openEdit(item)}
                  style={styles.rowBtn}
                >
                  <Feather
                    name="edit-2"
                    size={16}
                    color={colors.mutedForeground}
                  />
                </Pressable>
                <Pressable
                  onPress={() => handleDelete(item)}
                  style={styles.rowBtn}
                >
                  <Feather
                    name="trash-2"
                    size={16}
                    color={colors.destructive}
                  />
                </Pressable>
              </View>
            </View>
          )}
          contentContainerStyle={[
            styles.list,
            { paddingBottom: bottomPadding + 100 },
          ]}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.center}>
              <Feather name="tag" size={32} color={colors.mutedForeground} />
              <Text
                style={[styles.emptyText, { color: colors.mutedForeground }]}
              >
                لا توجد حالات بعد
              </Text>
            </View>
          }
        />
      )}

      <StatusModal
        visible={modalVisible}
        editing={editing}
        onClose={() => setModalVisible(false)}
        onSave={handleSave}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    gap: 6,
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
  subtitle: {
    fontSize: 14,
    fontFamily: "Cairo_400Regular",
  },
  addBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    padding: 40,
  },
  emptyText: {
    fontSize: 14,
    fontFamily: "Cairo_400Regular",
  },
  list: {
    paddingHorizontal: 20,
    gap: 8,
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
  },
  colorSwatch: {
    width: 20,
    height: 20,
    borderRadius: 10,
    flexShrink: 0,
  },
  statusName: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Cairo_500Medium",
  },
  rowActions: {
    flexDirection: "row",
    gap: 4,
  },
  rowBtn: {
    padding: 8,
  },
  overlay: {
    flex: 1,
    backgroundColor: "#00000080",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  modal: {
    width: "100%",
    borderRadius: 20,
    padding: 24,
    gap: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontFamily: "Cairo_700Bold",
  },
  fieldGroup: {
    gap: 8,
  },
  fieldLabel: {
    fontSize: 13,
    fontFamily: "Cairo_500Medium",
  },
  input: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    fontFamily: "Cairo_400Regular",
  },
  errorText: {
    fontSize: 12,
    fontFamily: "Cairo_400Regular",
  },
  modalActions: {
    flexDirection: "row",
    gap: 10,
  },
  actionBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: "center",
  },
  primaryBtn: {},
  actionText: {
    fontSize: 15,
    fontFamily: "Cairo_600SemiBold",
  },
});
