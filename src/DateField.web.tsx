import React from "react";
import { View } from "react-native";
import { T, Icon, gray, field, row } from "./ui";
export default function DateField({
  value,
  set,
}: {
  value: string;
  set: (s: string) => void;
}) {
  return (
    <View style={[field, row, { paddingHorizontal: 10 }]}>
      <T c={value ? undefined : gray}>{value || "YYYY-MM-DD"}</T>
      <Icon name="calendar" size={16} />
      <input
        aria-label="날짜 선택"
        type="date"
        value={value}
        onClick={(e) => {
          if (e.currentTarget.showPicker)
            try {
              e.currentTarget.showPicker();
            } catch {}
        }}
        onChange={(e) => set(e.target.value)}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          boxSizing: "border-box",
          opacity: 0,
          cursor: "pointer",
        }}
      />
    </View>
  );
}
