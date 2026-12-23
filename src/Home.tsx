import React from "react";
import { View as V, Pressable as P, useWindowDimensions } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { T, Card, Btn, row, blue, gray, Brand, Icon, line } from "./ui";
import {
  Sub,
  category,
  categories,
  categoryColors,
  date,
  money,
  total,
  sorted,
  countdown,
  isActive,
  scheduledOn,
  localDay,
  recentMonths,
} from "./model";
export default function Home({
  register,
  list,
  schedule,
  items,
  open,
}: {
  register: () => void;
  list: () => void;
  schedule: () => void;
  items: Sub[];
  open: (s: Sub) => void;
}) {
  const { width, fontScale } = useWindowDimensions();
  const stack = Math.min(width, 390) / fontScale < 350;
  const active = sorted(items.filter(isActive)),
    sum = total(active);
  const today = localDay();
  const history = recentMonths(active, today);
  const upcoming = active.filter((s) => s.due >= today && scheduledOn(s));
  const next = upcoming[0];
  const sameDay = upcoming.filter((s) => s.due === next?.due);
  const groups = categories
    .map((label) => ({
      label,
      color: categoryColors[label],
      data: active.filter((s) => category(s) === label),
    }))
    .filter((g) => g.data.length > 0);

  const axis = Math.max(
    1,
    Math.ceil(Math.max(...history.map((x) => x.amount)) / 30000),
  );

  return (
    <>
      <Card s={{ minHeight: 134 }}>
        <T c={gray} w={500}>
          월 예상 구독료
        </T>
        <T n={36} c="#000000" w={700}>
          {money(sum)}
        </T>
        <V style={row}>
          <T c={gray} n={12}>
            연 예상 {money(sum * 12)}
          </T>
          <Btn on={register} fill={blue} s={{ width: "43%", height: 36 }}>
            + 구독 등록
          </Btn>
        </V>
      </Card>
      <V
        style={stack ? { gap: 12 } : [row, { alignItems: "stretch", gap: 12 }]}
      >
        {["이용 중인 구독", "다음 결제"].map((label, i) => (
          <Card
            key={label}
            onPress={i === 0 ? list : undefined}
            s={{
              flex: stack ? undefined : 1,
              minHeight: 86,
              padding: 9,
              justifyContent: i ? "space-between" : "flex-start",
              gap: i ? 0 : 4,
            }}
          >
            <T c={gray} n={13}>
              {label}
            </T>
            <T
              n={i ? 19 : 22}
              w={700}
              c={i ? "#000000" : undefined}
              s={i === 0 ? { textAlign: "left", paddingLeft: 6 } : undefined}
            >
              {!i ? (
                active.length + "개"
              ) : next ? (
                <>
                  {date(next.due, false)}
                  <T n={17} w={500} c="#000000">
                    {" · "}
                    {countdown(next.due, today)}
                  </T>
                </>
              ) : (
                "----"
              )}
            </T>
            {i === 1 && next && (
              <T n={11} c={gray}>
                {next.name}
                {sameDay.length > 1
                  ? " 외 +" + (sameDay.length - 1) + "건"
                  : ""}
              </T>
            )}
          </Card>
        ))}
      </V>
      <Card s={{ minHeight: 213, gap: 14 }}>
        <T n={16} w={500}>
          카테고리별 월 지출
        </T>
        <V style={[row, { gap: width < 360 ? 12 : 18 }]}>
          <V
            style={{
              width: "46%",
              maxWidth: 146,
              aspectRatio: 1,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Svg
              style={{ position: "absolute" }}
              width="100%"
              height="100%"
              viewBox="0 0 146 146"
            >
              <Circle
                cx={73}
                cy={73}
                r={61}
                stroke={line}
                strokeWidth={24}
                fill="none"
              />
              {sum > 0 &&
                groups.map(({ data, color }, i) => {
                  const arc = (383.27 * total(data)) / sum;
                  const start =
                    (groups.slice(0, i).reduce((a, g) => a + total(g.data), 0) *
                      360) /
                    sum;
                  return arc > 0 ? (
                    <Circle
                      key={color}
                      cx={73}
                      cy={73}
                      r={61}
                      stroke={color}
                      strokeWidth={24}
                      fill="none"
                      strokeDasharray={[arc, 384]}
                      transform={`rotate(${start - 90} 73 73)`}
                    />
                  ) : null;
                })}
            </Svg>
            <T n={12} c={gray}>
              전체
            </T>
            <T n={24} w={700}>
              {active.length}개
            </T>
          </V>
          <V style={{ flex: 1, paddingTop: 8 }}>
            {groups.map(({ data: a, color, label }, i) => (
              <V
                key={label}
                style={{
                  borderTopWidth: i ? 1 : 0,
                  borderColor: line,
                  paddingTop: i ? 9 : 0,
                  marginTop: i ? 10 : 0,
                  flexDirection: "row",
                  gap: 8,
                }}
              >
                <V
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: 3,
                    backgroundColor: color,
                    marginTop: 4,
                  }}
                />
                <V style={{ flex: 1 }}>
                  <T n={13} w={500}>
                    {label} · {a.length}개
                  </T>
                  <T n={18} w={700} s={{ marginTop: 5, lineHeight: 23 }}>
                    {money(total(a))}
                  </T>
                  <T n={11} c={gray} s={{ lineHeight: 14 }}>
                    {sum ? ((total(a) * 100) / sum).toFixed(1) : 0}%
                  </T>
                </V>
              </V>
            ))}
          </V>
        </V>
      </Card>
      <Card s={{ minHeight: 244, gap: 6 }}>
        <V style={row}>
          <T n={16} w={500}>
            월별 구독 지출
          </T>
          <T c={gray} n={12}>
            최근 6개월
          </T>
        </V>
        <T n={12} c={gray}>
          월별 예상 구독료
        </T>
        <V style={{ marginTop: 16, height: 132, marginLeft: 28 }}>
          {[axis * 3, axis * 2, axis, 0].map((v, i) => (
            <V
              key={v}
              style={{
                position: "absolute",
                top: i * 36,
                left: 0,
                right: 0,
                borderTopWidth: 1,
                borderColor: line,
              }}
            >
              <T n={10} c={gray} s={{ left: -25, top: -8 }}>
                {v ? v + "만" : "0"}
              </T>
            </V>
          ))}
          <V
            style={[
              row,
              {
                alignItems: "flex-end",
                height: 130,
                justifyContent: "space-around",
              },
            ]}
          >
            {history.map(({ month, amount }, i) => (
              <V key={i} style={{ alignItems: "center", gap: 7 }}>
                <V
                  style={{
                    width: stack ? 18 : 26,
                    height: (amount * 108) / (axis * 30000),
                    borderRadius: 5,
                    backgroundColor: i === 5 ? blue : "#B6C8F8",
                  }}
                />
                <T n={10} c={i === 5 ? blue : gray}>
                  {month}월
                </T>
              </V>
            ))}
          </V>
        </V>
      </Card>
      <Card>
        <V style={row}>
          <T n={16} w={500}>
            다가오는 결제
          </T>
          <P
            accessibilityRole="button"
            hitSlop={10}
            style={[row, { gap: 2 }]}
            onPress={schedule}
          >
            <T n={12} c={blue}>
              전체 보기
            </T>
            <Icon name="chevron-right" color={blue} size={12} />
          </P>
        </V>
        {!upcoming.length && (
          <T n={12} c={gray} s={{ marginTop: 12 }}>
            예정된 결제가 없습니다.
          </T>
        )}
        {upcoming.slice(0, 3).map((s, i) => (
          <P
            key={s.id}
            onPress={() => open(s)}
            style={[
              row,
              { minHeight: 55, borderTopWidth: i ? 1 : 0, borderColor: line },
            ]}
          >
            <Brand item={s} desc={date(s.due, false)} />
            <T w={700}>{money(s.price)}</T>
          </P>
        ))}
      </Card>
    </>
  );
}
