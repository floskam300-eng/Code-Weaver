import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";

interface Props {
  label: string;
  value: number;
  color: string;
  onPress?: () => void;
}

export function KPICard({ label, value, color, onPress }: Props) {
  const colors = useColors();

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: color + "30",
          opacity: pressed ? 0.85 : 1,
        },
      ]}
    >
      <View style={[styles.bar, { backgroundColor: color }]} />
      <View style={styles.body}>
        <Text style={[styles.value, { color: colors.foreground }]}>
          {value}
        </Text>
        <Text
          style={[styles.label, { color: colors.mutedForeground }]}
          numberOfLines={2}
        >
          {label}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
    flexDirection: "row",
    minHeight: 76,
  },
  bar: {
    width: 4,
  },
  body: {
    flex: 1,
    padding: 14,
    justifyContent: "center",
    gap: 2,
  },
  value: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    lineHeight: 32,
  },
  label: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    lineHeight: 14,
  },
});
