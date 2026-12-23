import React, { ReactNode, useState } from "react";
import {
  View as V,
  Text,
  Pressable as P,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  ViewStyle,
  TextStyle,
} from "react-native";
import { SvgXml } from "react-native-svg";
import icons from "./icons.json";
import { Sub, catalog, category } from "./model";
export const blue = "#4778F5",
  gray = "#77808F",
  dark = "#252B36",
  line = "#E2E8F0",
  bg = "#F5F6F8",
  red = "#E80B0B";
export const row: ViewStyle = {
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "space-between",
  gap: 8,
};
export const border: ViewStyle = {
  borderWidth: 1,
  borderColor: line,
  borderRadius: 8,
  backgroundColor: "white",
};
export const field: ViewStyle = {
  ...border,
  borderColor: "#CBD5E1",
  borderRadius: 10,
  height: 48,
  paddingHorizontal: 12,
};
export const font = (size = 14, w = 400, color = dark): TextStyle => ({
  fontFamily: "KR" + w,
  fontSize: size,
  color,
  lineHeight: Math.ceil(size * 1.38),
  letterSpacing: -size * 0.035,
  includeFontPadding: false,
});
export function T({
  children,
  n = 14,
  w = 400,
  c = dark,
  s,
}: {
  children: ReactNode;
  n?: number;
  w?: number;
  c?: string;
  s?: TextStyle;
}) {
  return <Text style={[font(n, w, c), s]}>{children}</Text>;
}
export function Icon({
  name,
  color = gray,
  size = 20,
}: {
  name: keyof typeof icons;
  color?: string;
  size?: number;
}) {
  return (
    <SvgXml
      xml={icons[name].replaceAll("currentColor", color)}
      width={size}
      height={size}
    />
  );
}
export function Card({ children, s }: { children: ReactNode; s?: ViewStyle }) {
  return (
    <V style={[border, { borderRadius: 12, padding: 15 }, s]}>{children}</V>
  );
}
export function Btn({
  children,
  on,
  fill,
  color,
  s,
}: {
  children: string;
  on?: () => void;
  fill?: string;
  color?: string;
  s?: ViewStyle;
}) {
  return (
    <P
      accessibilityRole="button"
      disabled={!on}
      onPress={on}
      style={[
        border,
        { height: 44, justifyContent: "center", alignItems: "center" },
        fill ? { backgroundColor: fill, borderColor: fill } : null,
        s,
      ]}
    >
      <T w={500} c={color || (fill ? "white" : dark)}>
        {children}
      </T>
    </P>
  );
}
export function Badge({
  children,
  wide = false,
}: {
  children: string;
  wide?: boolean;
}) {
  const pending = children === "예정",
    green = ["이용 중", "활성화"].includes(children);
  return (
    <V
      style={{
        minWidth: wide ? 79 : 70,
        minHeight: 26,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 13,
        backgroundColor: pending ? "#EAF2FF" : green ? "#E8F7EF" : bg,
      }}
    >
      <T n={12} w={500} c={pending ? blue : green ? "#18845B" : gray}>
        {children}
      </T>
    </V>
  );
}
export function Brand({
  item,
  desc = category(item),
  size = 36,
}: {
  item: Sub;
  desc?: string;
  size?: number;
}) {
  return (
    <V style={[row, { flex: 1, justifyContent: "flex-start", gap: 11 }]}>
      <V
        style={{
          width: size,
          height: size,
          borderRadius: 8,
          overflow: "hidden",
          backgroundColor: dark,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Image
          source={catalog[item.brand].logo}
          resizeMode={item.brand ? "cover" : "contain"}
          style={{ height: item.brand ? size : 22, width: size }}
        />
      </V>
      <V style={{ flex: 1 }}>
        <T w={500}>{item.name}</T>
        <T n={12} c={gray}>
          {desc}
        </T>
      </V>
    </V>
  );
}
export function Popup({
  close,
  children,
}: {
  close: () => void;
  children: ReactNode;
}) {
  return (
    <Modal
      transparent
      visible
      supportedOrientations={[
        "portrait",
        "portrait-upside-down",
        "landscape-left",
        "landscape-right",
      ]}
      onRequestClose={close}
    >
      <V
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "rgba(17,24,39,.44)",
        }}
      >
        <P
          style={StyleSheet.absoluteFill}
          onPress={close}
          accessibilityLabel="닫기"
        />
        <V
          style={{
            width: "88%",
            maxWidth: 342,
            maxHeight: "90%",
            backgroundColor: "white",
            borderRadius: 16,
            padding: 20,
          }}
        >
          <ScrollView keyboardShouldPersistTaps="handled">
            {children}
          </ScrollView>
        </V>
      </V>
    </Modal>
  );
}
export function Select({
  value,
  options,
  set,
  filter = false,
  placeholder,
}: {
  value: string;
  options: string[];
  set: (v: string) => void;
  filter?: boolean;
  placeholder?: string;
}) {
  const [open, toggle] = useState(false);
  const { width, fontScale } = useWindowDimensions();
  const compact = width / fontScale < 365 && filter;
  return (
    <>
      <P
        onPress={() => toggle(true)}
        accessibilityRole="button"
        style={[
          row,
          field,
          filter
            ? {
                minHeight: 44,
                height: "auto",
                borderRadius: 8,
                borderColor: line,
                paddingHorizontal: compact ? 2 : 6,
                justifyContent: "center",
                gap: 2,
                flex: 1,
              }
            : {},
        ]}
      >
        <T
          n={compact ? 12 : 14}
          c={value ? dark : gray}
          w={filter ? 500 : 400}
          s={{ flexShrink: 1 }}
        >
          {value || placeholder}
        </T>
        <Icon name="chevron-down" size={compact ? 13 : 16} />
      </P>
      {open && (
        <Popup close={() => toggle(false)}>
          {options.map((opt) => (
            <P
              key={opt}
              onPress={(e) => {
                e.stopPropagation();
                toggle(false);
                set(opt);
              }}
              style={{ minHeight: 46, justifyContent: "center" }}
            >
              <T c={opt === value ? blue : dark}>{opt || placeholder}</T>
            </P>
          ))}
        </Popup>
      )}
    </>
  );
}
