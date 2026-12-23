import React, { useState } from "react";
import { Pressable as P, Platform, View } from "react-native";
import Picker from "@react-native-community/datetimepicker";
import { T, Btn, Popup, row, gray, dark, Icon, field } from "./ui";
export default function DateField({
  value,
  set,
}: {
  value: string;
  set: (s: string) => void;
}) {
  const [open, toggle] = useState(false),
    [draft, pick] = useState(new Date());
  function save(day: Date) {
    set(
      [
        day.getFullYear(),
        String(day.getMonth() + 1).padStart(2, "0"),
        String(day.getDate()).padStart(2, "0"),
      ].join("-"),
    );
    toggle(false);
  }
  const ios = Platform.OS === "ios";
  const picker = (
    <Picker
      value={draft}
      mode="date"
      display={ios ? "spinner" : "default"}
      themeVariant="light"
      onChange={(e, d) => {
        if (e.type !== "set" || !d) toggle(false);
        else if (ios) pick(d);
        else save(d);
      }}
    />
  );
  return (
    <>
      <P
        style={[row, field, { gap: 2, paddingHorizontal: 9 }]}
        onLongPress={() => set("")}
        onPress={() => {
          pick(value ? new Date(value + "T12:00:00") : new Date());
          toggle(true);
        }}
      >
        <T c={value ? dark : gray}>{value || "YYYY-MM-DD"}</T>
        <Icon name="calendar" size={16} />
      </P>
      {open &&
        (ios ? (
          <Popup close={() => toggle(false)}>
            {picker}
            <View style={row}>
              <Btn
                on={() => {
                  set("");
                  toggle(false);
                }}
                s={{ flex: 1 }}
              >
                지우기
              </Btn>
              <Btn on={() => save(draft)} s={{ flex: 1 }}>
                확인
              </Btn>
            </View>
          </Popup>
        ) : (
          picker
        ))}
    </>
  );
}
