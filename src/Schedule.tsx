import React from "react";
import { View, Pressable, StyleSheet, ScrollView } from "react-native";
import { border, Card, T, Brand, row, blue, gray, line } from "./ui";
import {
  Sub,
  date,
  money,
  scheduledOn,
  sorted,
  months,
  localDay,
} from "./model";
import DateField from "./DateField";

type Payment = { item: Sub; day: string };
const sum = (rows: Payment[]) =>
  money(rows.reduce((amount, p) => amount + p.item.price, 0));

// Project recurring charges for the displayed month.
export function payments(items: Sub[], selected: string) {
  const [year, month] = selected.split("-").map(Number);
  const rows: Payment[] = [];
  for (const item of items) {
    if (!scheduledOn(item)) continue;
    const [y, m, d] = item.due.split("-").map(Number);
    const step = months(item);
    const delta = (year - y) * 12 + month - m;
    let offset = step ? Math.max(0, Math.ceil(delta / step)) * step : 0;
    for (let i = 0; i < 5; i++) {
      const last = new Date(y, m + offset, 0).getDate();
      const day = localDay(new Date(y, m - 1 + offset, Math.min(d, last)));
      if (!scheduledOn(item, day)) break;
      rows.push({ item, day });
      if (!step) break;
      offset += step;
    }
  }
  return rows.sort((a, b) => a.day.localeCompare(b.day));
}

// Only the calendar projects recurring payments. The list shows each saved due date once.
export function upcomingPayments(items: Sub[], selected: string) {
  return sorted(
    items.filter((item) => scheduledOn(item) && item.due > selected),
  ).map((item) => ({ item, day: item.due }));
}

export default function Schedule({
  items,
  selected,
  choose,
  open,
}: {
  items: Sub[];
  selected: string;
  choose: (day: string) => void;
  open: (item: Sub) => void;
}) {
  const [year, month] = selected.split("-").map(Number);
  const start = new Date(year, month - 1, 1).getDay();
  const count = new Date(year, month, 0).getDate();
  const all = payments(items, selected);
  const current = all.filter((p) => p.day.startsWith(selected.slice(0, 7)));
  const daily = current.filter((p) => p.day === selected);
  const upcoming = upcomingPayments(items, selected);
  const empty = (
    <View style={styles.empty}>
      <T c={gray}>예정된 결제가 없습니다.</T>
    </View>
  );
  return (
    <>
      <View style={styles.calendar}>
        <DateField
          monthOnly
          label="연도 및 월 선택"
          value={selected}
          set={choose}
        />
        <T n={14} w={500} c={blue} s={{ marginTop: 14 }}>
          이번 달 예정 금액 {sum(current)}
        </T>
        <View style={styles.weekdays}>
          {[..."일월화수목금토"].map((v) => (
            <T key={v} c={gray} w={500} s={styles.weekday}>
              {v}
            </T>
          ))}
        </View>
        {Array.from({ length: Math.ceil((start + count) / 7) }, (_, week) => (
          <View key={week} style={styles.week}>
            {Array.from({ length: 7 }, (_, col) => {
              const n = week * 7 + col - start + 1;
              if (n < 1 || n > count)
                return <View key={col} style={styles.cell} />;
              const day = localDay(new Date(year, month - 1, n));
              const active = day === selected;
              const num = current.filter((p) => p.day === day).length;
              return (
                <Pressable
                  key={col}
                  accessibilityRole="button"
                  accessibilityLabel={date(day) + " 결제 " + num + "건"}
                  accessibilityState={{ selected: active }}
                  onPress={() => choose(day)}
                  style={[styles.cell, active && styles.active]}
                >
                  <T w={active ? 700 : 400} c={active ? blue : undefined}>
                    {n}
                  </T>
                  {num > 0 && (
                    <T w={500} c={blue}>
                      {num}건
                    </T>
                  )}
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>
      <Card>
        <T n={18} w={500}>
          {date(selected, false)} 결제 예정
        </T>
        {daily.length
          ? daily.map(({ item }) => (
              <Pressable
                accessibilityRole="button"
                key={item.id}
                style={styles.service}
                onPress={() => open(item)}
              >
                <Brand item={item} />
                <T n={16} w={700}>
                  {money(item.price)}
                </T>
              </Pressable>
            ))
          : empty}
        <View style={styles.total}>
          <T c={gray} w={500}>
            당일 예정 합계
          </T>
          <T n={22} w={700} c={blue}>
            {sum(daily)}
          </T>
        </View>
      </Card>
      <Card>
        <T n={18} w={500}>
          다가오는 결제
        </T>
        {upcoming.length ? (
          <ScrollView
            key={selected}
            nestedScrollEnabled
            style={{ maxHeight: 212 }}
          >
            {upcoming.map(({ item, day }, i) => (
              <Pressable
                key={day + ":" + item.id}
                accessibilityRole="button"
                onPress={() => open(item)}
                style={[styles.payment, i > 0 && styles.divider]}
              >
                <T c={gray} s={{ minWidth: 63 }}>
                  {day.slice(5).replace("-", "/")}
                </T>
                <T w={500} s={{ flex: 1 }}>
                  {item.name}
                </T>
                <T n={16} w={700}>
                  {money(item.price)}
                </T>
              </Pressable>
            ))}
          </ScrollView>
        ) : (
          empty
        )}
      </Card>
    </>
  );
}
const styles = StyleSheet.create({
  calendar: {
    ...border,
    borderRadius: 12,
    paddingHorizontal: 13,
    paddingTop: 15,
    paddingBottom: 31,
  },
  weekdays: { flexDirection: "row", marginTop: 21, marginBottom: 9 },
  weekday: { flex: 1, textAlign: "center" },
  week: { flexDirection: "row", gap: 1, marginBottom: 1 },
  cell: {
    flex: 1,
    minHeight: 47,
    alignItems: "center",
    paddingTop: 3,
    borderRadius: 8,
  },
  active: { backgroundColor: "#EAF2FF" },
  service: { ...row, minHeight: 74, paddingVertical: 8 },
  empty: { minHeight: 74, justifyContent: "center" },
  total: {
    ...row,
    borderTopWidth: 1,
    borderColor: line,
    paddingTop: 6,
    flexWrap: "wrap",
  },
  payment: { ...row, minHeight: 53, paddingVertical: 6 },
  divider: { borderTopWidth: 1, borderColor: line },
});
