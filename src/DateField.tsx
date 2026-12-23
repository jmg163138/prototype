import React, { useState, useRef, useEffect } from "react";
import {
  View as V,
  Pressable as P,
  ScrollView,
  Modal,
  StyleSheet,
  Keyboard,
  useWindowDimensions,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { T, Btn, row, gray, dark, Icon, field, blue, border } from "./ui";

const years = Array.from({ length: 201 }, (_, i) => 1900 + i);
const months = Array.from({ length: 36 }, (_, i) => (i % 12) + 1);
const step = 44;
function Wheel({
  values,
  value,
  unit,
  change,
}: {
  values: number[];
  value: number;
  unit: string;
  change: (v: number) => void;
}) {
  const scroll = useRef<ScrollView>(null);
  const repeated = unit === "월";
  const index = values.indexOf(value) + (repeated ? 12 : 0);
  const active = useRef(index);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  function stop() {
    if (timer.current) clearTimeout(timer.current);
  }
  const sliding = useRef(false);
  function position(i: number) {
    sliding.current = false;
    active.current = i;
    scroll.current?.scrollTo({ y: i * step, animated: false });
  }
  useEffect(() => {
    if (values[active.current] !== value) position(index);
  }, [index, values.length]);
  useEffect(() => stop, []);
  function choose(i: number) {
    stop();
    const target = repeated ? 12 + (i % 12) : i;
    position(target);
    change(values[i]);
  }
  function slideTo(i: number) {
    stop();
    // Animate to the tapped copy, then recenter the repeating month wheel.
    const target = repeated
      ? i + 12 * Math.round((active.current - i) / 12)
      : i;
    sliding.current = true;
    active.current = target;
    change(values[i]);
    scroll.current?.scrollTo({ y: target * step, animated: true });
    timer.current = setTimeout(
      () => position(repeated ? 12 + (i % 12) : i),
      550,
    );
  }
  function interrupt() {
    stop();
    sliding.current = false;
  }
  return (
    <ScrollView
      onScrollBeginDrag={interrupt}
      onTouchStart={interrupt}
      ref={scroll}
      style={{ flex: 1, height: 132 }}
      contentContainerStyle={{ paddingVertical: step }}
      onContentSizeChange={() => position(index)}
      showsVerticalScrollIndicator={false}
      nestedScrollEnabled
      snapToInterval={step}
      decelerationRate="fast"
      bounces={false}
      scrollEventThrottle={16}
      onScroll={(e) => {
        const y = e.nativeEvent.contentOffset.y;
        if (sliding.current) {
          if (Math.abs(y - active.current * step) < 0.5) {
            stop();
            sliding.current = false;
            if (repeated) position(12 + (active.current % 12));
          }
          return;
        }
        const i = Math.min(
          values.length - 1,
          Math.max(0, Math.round(y / step)),
        );
        stop();
        if (i !== active.current) {
          active.current = i;
          change(values[i]);
        }
        if (
          Platform.OS === "web" &&
          (Math.abs(y - step * i) > 0.5 || (repeated && (i < 12 || i >= 24)))
        )
          timer.current = setTimeout(() => choose(i), 140);
      }}
      onMomentumScrollEnd={(e) => {
        if (Platform.OS !== "web" && !sliding.current)
          choose(
            Math.min(
              values.length - 1,
              Math.max(0, Math.round(e.nativeEvent.contentOffset.y / step)),
            ),
          );
      }}
    >
      {values.map((v, i) => (
        <P
          key={i}
          accessibilityRole="button"
          accessibilityState={{ selected: value === v }}
          onPress={() => slideTo(i)}
          style={{
            height: step,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <T
            n={value === v ? 18 : 14}
            w={value === v ? 500 : 400}
            c={value === v ? dark : gray}
          >
            {v}
            {unit}
          </T>
        </P>
      ))}
    </ScrollView>
  );
}
export default function DateField({
  clearable = false,
  monthOnly = false,
  value,
  label,
  set,
}: {
  clearable?: boolean;
  monthOnly?: boolean;
  value: string;
  label: string;
  set: (v: string) => void;
}) {
  const [open, toggle] = useState(false);
  const [[year, month, day], pick] = useState([2026, 12, 22]);
  const { width, height } = useWindowDimensions();
  const safe = useSafeAreaInsets();
  const short = height < 500;
  const bottom = safe.bottom + (short ? 56 : 72);
  const top = safe.top + (short ? 52 : 64) + (monthOnly ? 0 : 54);
  const last = new Date(year, month, 0).getDate();
  const days = Array.from({ length: last }, (_, i) => i + 1);
  function select(y: number, m: number, d: number) {
    pick([y, m, Math.min(d, new Date(y, m, 0).getDate())]);
  }
  function show() {
    Keyboard.dismiss();
    const [y, m, d] = (value || "2026-12-22").split("-").map(Number);
    select(y, m, d);
    toggle(true);
  }
  function close() {
    toggle(false);
  }
  return (
    <>
      {monthOnly ? (
        <P
          accessibilityRole="button"
          accessibilityLabel={label}
          onPress={show}
          style={[row, { alignSelf: "flex-start" }]}
        >
          <T n={22} w={700}>
            {value.slice(0, 4)}년 {Number(value.slice(5, 7))}월
          </T>
          <Icon name="chevron-down" color={dark} size={20} />
        </P>
      ) : clearable && value ? (
        <V style={[row, field, { gap: 0, paddingHorizontal: 0 }]}>
          <P
            accessibilityRole="button"
            accessibilityLabel={label}
            onPress={show}
            style={{
              flex: 1,
              height: "100%",
              justifyContent: "center",
              paddingLeft: 11,
            }}
          >
            <T>{value}</T>
          </P>
          <P
            accessibilityRole="button"
            accessibilityLabel={label + " 지우기"}
            onPress={() => set("")}
            style={{
              width: 40,
              height: "100%",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Icon name="mynaui:x-square" size={20} />
          </P>
        </V>
      ) : (
        <P
          accessibilityRole="button"
          accessibilityLabel={label}
          style={[row, field, { gap: 2, paddingHorizontal: 11 }]}
          onPress={show}
        >
          <T c={value ? dark : gray}>{value || "YYYY-MM-DD"}</T>
          <Icon name="calendar" size={16} />
        </P>
      )}
      {open && (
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
              marginBottom: bottom,
              marginTop: height - top - bottom >= 310 ? top : safe.top,
              width: Math.min(390, width - safe.left - safe.right),
              alignSelf: "center",
              justifyContent: "flex-end",
            }}
          >
            <P
              accessibilityLabel="닫기"
              onPress={close}
              style={[
                StyleSheet.absoluteFill,
                { backgroundColor: "rgba(17,24,39,.42)" },
              ]}
            />
            <V
              style={{
                maxHeight: "100%",
                borderTopLeftRadius: 20,
                borderTopRightRadius: 20,
                backgroundColor: "white",
                overflow: "hidden",
              }}
            >
              <ScrollView
                nestedScrollEnabled
                contentContainerStyle={{
                  padding: short ? 10 : 20,
                  gap: short ? 8 : 19,
                  minHeight: short ? 240 : 310,
                  justifyContent: "space-between",
                }}
              >
                <V style={row}>
                  <T n={18} w={500}>
                    {label}
                  </T>
                  <P
                    accessibilityLabel="선택 취소"
                    hitSlop={10}
                    onPress={close}
                  >
                    <Icon name="x" />
                  </P>
                </V>
                <V
                  style={[
                    border,
                    row,
                    {
                      gap: 0,
                      height: 144,
                      borderRadius: 10,
                      paddingHorizontal: 6,
                    },
                  ]}
                >
                  <V
                    style={{
                      position: "absolute",
                      left: 7,
                      right: 7,
                      top: 49,
                      height: 44,
                      borderRadius: 10,
                      backgroundColor: "#EAF2FF",
                    }}
                  />
                  <Wheel
                    unit="년"
                    values={years}
                    value={year}
                    change={(v) => select(v, month, day)}
                  />
                  <Wheel
                    unit="월"
                    values={months}
                    value={month}
                    change={(v) => select(year, v, day)}
                  />
                  {!monthOnly && (
                    <Wheel
                      unit="일"
                      values={days}
                      value={day}
                      change={(v) => select(year, month, v)}
                    />
                  )}
                </V>
                <Btn
                  fill={blue}
                  s={{ height: 48, borderRadius: 10 }}
                  on={() => {
                    set(
                      [year, month, day]
                        .map((v) => String(v).padStart(2, "0"))
                        .join("-"),
                    );
                    close();
                  }}
                >
                  확인
                </Btn>
              </ScrollView>
            </V>
          </V>
        </Modal>
      )}
    </>
  );
}
