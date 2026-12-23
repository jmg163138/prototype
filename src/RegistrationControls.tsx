import React, { useState } from "react";
import {
  View as V,
  Image,
  Pressable as P,
  Keyboard,
  Modal,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
import {
  ServiceLogo,
  T,
  Card,
  row,
  blue,
  gray,
  dark,
  field,
  Icon,
  border,
} from "./ui";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { catalog, money } from "./model";
const preview = [
  require("../assets/recommend0.png"),
  require("../assets/recommend1.png"),
  require("../assets/recommend2.png"),
  require("../assets/recommend3.png"),
  require("../assets/tving.jpg"),
];
const pages = [
  [0, 1, 2, 3],
  [4, 5, 6, 7],
  [8, 9, 10, 11],
];
export function Recommendations({
  select,
}: {
  select: (brand: number) => void;
}) {
  const [page, move] = useState(0);
  const compact = useWindowDimensions().width < 370;
  return (
    <Card
      s={{
        minHeight: 152,
        borderRadius: 16,
        justifyContent: "space-between",
        gap: 12,
        paddingBottom: 10,
      }}
    >
      <T n={18} w={500}>
        추천 서비스
      </T>
      <V
        style={[
          row,
          {
            alignItems: "flex-start",
            gap: 0,
            marginHorizontal: compact ? 6 : 0,
          },
        ]}
      >
        {pages[page].map((i) => (
          <P
            key={i}
            accessibilityRole="button"
            onPress={() => select(i)}
            style={{ flex: 1, alignItems: "center", gap: 5 }}
          >
            <V
              style={{
                width: 36,
                height: 36,
                borderRadius: 8,
                overflow: "hidden",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: i === 0 ? dark : "white",
                borderWidth: i === 1 ? 1 : 0,
                borderColor: "#E2E8F0",
              }}
            >
              {i >= preview.length ? (
                <ServiceLogo brand={i} />
              ) : (
                <Image
                  source={preview[i]}
                  style={{
                    width: i === 1 ? 22 : 36,
                    height: i === 0 ? 23 : 36,
                  }}
                  resizeMode="contain"
                />
              )}
            </V>
            <T
              n={compact ? (i === 7 ? 10 : 11) : 12}
              s={{ textAlign: "center" }}
            >
              {i === 1 ? "유튜브" : catalog[i].name}
            </T>
          </P>
        ))}
      </V>

      {([-1, 1] as const).map((step) => {
        const to = page + step;
        if (to < 0 || to >= pages.length) return null;
        const edge = compact ? -9 : -15;
        return (
          <P
            key={step}
            accessibilityLabel={
              step === 1 ? "다음 추천 서비스" : "이전 추천 서비스"
            }
            accessibilityRole="button"
            hitSlop={5}
            onPress={() => move(to)}
            style={[
              border,
              {
                position: "absolute",
                ...(step === 1 ? { right: edge } : { left: edge }),
                top: 60,
                width: 30,
                height: 30,
                borderRadius: 15,
                alignItems: "center",
                justifyContent: "center",
              },
            ]}
          >
            <Icon
              name={step === 1 ? "chevron-right" : "chevron-left"}
              color="#A8B6CE"
            />
          </P>
        );
      })}
      <V style={[row, { justifyContent: "center", gap: 12 }]}>
        {pages.map((_, i) => (
          <V
            key={i}
            style={{
              height: 7,
              width: 7,
              borderRadius: 4,
              backgroundColor: page === i ? blue : "#D9DDE5",
            }}
          />
        ))}
      </V>
    </Card>
  );
}
export function Dropdown({
  label,
  value,
  options,
  prices,
  usd,
  set,
  placeholder,
  filter = false,
  minMenuWidth = 0,
}: {
  label: string;
  value: string;
  options: string[];
  minMenuWidth?: number;
  usd?: boolean;
  prices?: Record<string, number>;
  set: (v: string) => void;
  placeholder?: string;
  filter?: boolean;
}) {
  const trigger = React.useRef<V>(null);
  const [anchor, place] = useState<{
    left: number;
    top: number;
    width: number;
    height: number;
  } | null>(null);
  const open = anchor !== null;
  const { height, width, fontScale } = useWindowDimensions();
  const compact = filter && width / fontScale < 365;
  const safe = useSafeAreaInsets();
  function measure() {
    trigger.current?.measureInWindow((left, top, w, h) => {
      if (w && h) place({ left, top, width: w, height: h });
    });
  }
  const close = () => place(null);
  React.useEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(measure);
    const keyboard = Keyboard.addListener("keyboardDidHide", measure);
    return () => {
      cancelAnimationFrame(frame);
      keyboard.remove();
    };
  }, [open, width, height, fontScale]);
  // Keep the menu outside the form's layout and the ScrollView clipping bounds.
  const below = anchor ? anchor.top + anchor.height + 6 : 0;
  const roomBelow = height - safe.bottom - below - 6;
  const roomAbove = (anchor?.top ?? 0) - safe.top - 12;
  const flip = roomBelow < options.length * 34 + 8 && roomAbove > roomBelow;

  const tint = "#EAF2FF";
  return (
    <V
      ref={trigger}
      collapsable={false}
      style={filter ? { flex: 1 } : undefined}
    >
      <P
        accessibilityLabel={label}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={() => {
          Keyboard.dismiss();
          measure();
        }}
        style={[
          field,
          row,
          { gap: 2 },
          prices && { height: "auto", minHeight: 44, paddingVertical: 5 },
          filter && {
            minHeight: 44,
            height: "auto",
            borderRadius: 8,
            borderColor: border.borderColor,
            paddingHorizontal: compact ? 2 : 6,
            justifyContent: "center",
          },
          open && { backgroundColor: tint, borderColor: blue },
        ]}
      >
        <T
          n={compact || (minMenuWidth && width / fontScale < 390) ? 12 : 14}
          w={filter ? 500 : 400}
          c={value ? dark : gray}
          s={{ flexShrink: 1 }}
        >
          {value || placeholder}
        </T>
        <Icon
          name={open ? "chevron-up" : "chevron-down"}
          size={compact ? 13 : 16}
        />
      </P>
      {anchor && (
        <Modal
          transparent
          visible
          animationType="none"
          supportedOrientations={[
            "portrait",
            "portrait-upside-down",
            "landscape-left",
            "landscape-right",
          ]}
          onRequestClose={close}
        >
          <V style={{ flex: 1 }}>
            <P
              accessibilityLabel="목록 닫기"
              style={StyleSheet.absoluteFill}
              onPress={close}
            />
            <V
              style={[
                border,
                {
                  position: "absolute",
                  left: anchor.left,
                  width: Math.min(
                    width - anchor.left - safe.right - 8,
                    Math.max(anchor.width, minMenuWidth * fontScale),
                  ),
                  ...(flip
                    ? { bottom: height - anchor.top + 6 }
                    : { top: below }),
                  maxHeight: Math.max(44, flip ? roomAbove : roomBelow),
                  borderRadius: 10,
                  borderColor: "#CBD5E1",
                  overflow: "hidden",
                  elevation: 5,
                },
              ]}
            >
              <ScrollView
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={{ padding: 4, gap: 2 }}
              >
                {options.map((opt) => {
                  const selected = value === opt;
                  return (
                    <P
                      key={opt}
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                      style={[
                        row,
                        {
                          minHeight: 32,
                          borderRadius: 6,
                          backgroundColor: selected ? tint : "white",
                          paddingHorizontal: compact ? 2 : 6,
                          gap: 2,
                          flexWrap: "wrap",
                        },
                      ]}
                      onPress={() => {
                        set(label === "결제 수단" && selected ? "" : opt);
                        close();
                      }}
                    >
                      <T n={compact ? 12 : 14} c={selected ? blue : dark}>
                        {opt}
                      </T>
                      {!!prices?.[opt] && (
                        <T n={12} c={selected ? blue : gray}>
                          {usd ? "$" + prices[opt] : money(prices[opt])}
                        </T>
                      )}
                    </P>
                  );
                })}
              </ScrollView>
            </V>
          </V>
        </Modal>
      )}
    </V>
  );
}
