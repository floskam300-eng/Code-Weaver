import React, { useState } from "react";
import {
  ActivityIndicator,
  FlatList,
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
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useTeachers } from "@/hooks/useTeachers";
import { useStatuses } from "@/hooks/useStatuses";
import { TeacherCard } from "@/components/TeacherCard";

export default function TeachersScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ statusId?: string }>();

  const [search, setSearch] = useState("");
  const [activeStatusId, setActiveStatusId] = useState<number | null>(
    params.statusId ? Number(params.statusId) : null
  );

  const { statuses } = useStatuses();
  const { teachers, loading, deleteTeacher } = useTeachers({
    statusId: activeStatusId,
    search,
  });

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
            المعلمون
          </Text>
          <Pressable
            onPress={() => router.push("/teacher/new")}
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
            styles.searchBar,
            { backgroundColor: colors.secondary, borderColor: colors.border },
          ]}
        >
          <Feather name="search" size={16} color={colors.mutedForeground} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="البحث عن معلمين..."
            placeholderTextColor={colors.mutedForeground}
            style={[styles.searchInput, { color: colors.foreground }]}
          />
          {search.length > 0 && (
            <Pressable onPress={() => setSearch("")}>
              <Feather name="x" size={16} color={colors.mutedForeground} />
            </Pressable>
          )}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filters}
        >
          <Pressable
            onPress={() => setActiveStatusId(null)}
            style={[
              styles.pill,
              {
                backgroundColor:
                  activeStatusId === null
                    ? colors.primary
                    : colors.secondary,
                borderColor:
                  activeStatusId === null ? colors.primary : colors.border,
              },
            ]}
          >
            <Text
              style={[
                styles.pillText,
                {
                  color:
                    activeStatusId === null
                      ? colors.primaryForeground
                      : colors.mutedForeground,
                },
              ]}
            >
              الكل
            </Text>
          </Pressable>
          {statuses.map((s) => (
            <Pressable
              key={s.id}
              onPress={() =>
                setActiveStatusId(activeStatusId === s.id ? null : s.id)
              }
              style={[
                styles.pill,
                {
                  backgroundColor:
                    activeStatusId === s.id ? s.color : s.color + "15",
                  borderColor:
                    activeStatusId === s.id ? s.color : s.color + "40",
                },
              ]}
            >
              <Text
                style={[
                  styles.pillText,
                  {
                    color:
                      activeStatusId === s.id ? "#fff" : s.color,
                  },
                ]}
              >
                {s.name}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : teachers.length === 0 ? (
        <View style={styles.center}>
          <Feather name="users" size={36} color={colors.mutedForeground} />
          <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
            {search || activeStatusId !== null
              ? "لا يوجد معلمون يطابقون هذا البحث"
              : "لا يوجد معلمون بعد"}
          </Text>
          <Pressable
            onPress={() => router.push("/teacher/new")}
            style={({ pressed }) => [
              styles.emptyBtn,
              { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 },
            ]}
          >
            <Text
              style={[styles.emptyBtnText, { color: colors.primaryForeground }]}
            >
              إضافة معلم
            </Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={teachers}
          keyExtractor={(t) => String(t.id)}
          renderItem={({ item }) => (
            <TeacherCard
              teacher={item}
              onPress={() => router.push(`/teacher/${item.id}`)}
              onDelete={() => deleteTeacher(item.id)}
            />
          )}
          contentContainerStyle={[
            styles.list,
            { paddingBottom: bottomPadding + 100 },
          ]}
          showsVerticalScrollIndicator={false}
          scrollEnabled={!!teachers.length}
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
    paddingBottom: 12,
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
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Cairo_400Regular",
    padding: 0,
  },
  filters: {
    gap: 8,
    paddingBottom: 4,
  },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  pillText: {
    fontSize: 13,
    fontFamily: "Cairo_500Medium",
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  emptyText: {
    fontSize: 15,
    fontFamily: "Cairo_400Regular",
    textAlign: "center",
  },
  emptyBtn: {
    paddingHorizontal: 20,
    paddingVertical: 11,
    borderRadius: 12,
    marginTop: 4,
  },
  emptyBtnText: {
    fontSize: 15,
    fontFamily: "Cairo_600SemiBold",
  },
  list: {
    paddingHorizontal: 20,
    paddingTop: 12,
  },
});
