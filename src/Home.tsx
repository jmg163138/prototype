import React from "react";
import { View as V, Pressable as P, useWindowDimensions } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { T, Card, Btn, row, blue, gray, Brand, Icon, line } from "./ui";
import { Sub, category, date, money, total, sorted, countdown } from "./model";
export default function Home({
  items,
  open,
  list,
}: {
  items: Sub[];
  open: (s: Sub) => void;
  list: () => void;
}) {
  const { width, fontScale } = useWindowDimensions();
  const stack = Math.min(width, 500) / fontScale < 350;
  const active = sorted(items.filter((s) => s.state === "이용 중")),
    sum = total(active);
  const demo = items.length === 5 && !items.some((s) => s.saved);
  const next = active[0],
    video = active.filter((s) => category(s) === "영상");
  const checks = active
    .flatMap((s) =>
      [
        {
          title: "무료체험 종료 예정",
          desc: "유료 결제 전 확인",
          icon: "gift",
          color: "#B5700A",
          bg: "#FFF2DF",
          due: s.trial || (!s.saved && s.id === 4 ? "2026-12-24" : ""),
        },
        {
          title: "할인 종료 예정",
          desc: "할인 종료일 확인",
          icon: "tag",
          color: blue,
          bg: "#EAF0FF",
          due: s.discount || (!s.saved && s.id === 3 ? "2026-12-27" : ""),
        },
        {
          title: "해지 예정일 임박",
          desc: "해지 일정 확인",
          icon: "calendar-x",
          color: "#EF4247",
          bg: "#FCE8E8",
          due: s.cancel || (!s.saved && s.id === 0 ? "2026-12-29" : ""),
        },
      ]
        .filter((x) => x.due)
        .map((x) => ({ ...x, s })),
    )
    .sort((a, b) => a.due.localeCompare(b.due));
  return (
    <>
      <Card s={{ minHeight: 134 }}>
        <T c={gray} w={500}>
          월 예상 구독료
        </T>
        <T n={36} c={blue} w={700}>
          {money(sum)}
        </T>
        <V style={row}>
          <T c={gray} n={12}>
            연 예상 {money(sum * 12)}
          </T>
          <Btn fill={blue} s={{ width: "43%", height: 36 }}>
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
            s={{
              flex: stack ? undefined : 1,
              minHeight: 86,
              padding: 9,
              justifyContent: "space-between",
            }}
          >
            <T c={gray} n={13}>
              {label}
            </T>
            <T n={i ? 19 : 22} w={700} c={i ? blue : undefined}>
              {!i
                ? active.length + "개"
                : demo
                  ? "1월 20일 · D-29"
                  : next
                    ? date(next.due, false) + " · " + countdown(next.due)
                    : "----"}
            </T>
            <T n={11} c={gray}>
              {!i
                ? "활성 서비스"
                : demo
                  ? "넷플릭스 · 유튜브 프리미엄...+1"
                  : next?.name || ""}
            </T>
          </Card>
        ))}
      </V>
      <Card s={{ minHeight: 213, gap: 14 }}>
        <T n={16} w={500}>
          카테고리별 월 지출
        </T>
        <V style={[row, { gap: 16 }]}>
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
                stroke={sum ? "#A8BDF9" : line}
                strokeWidth={24}
                fill="none"
              />
              {!!video.length && (
                <Circle
                  cx={73}
                  cy={73}
                  r={61}
                  stroke={blue}
                  strokeWidth={24}
                  fill="none"
                  strokeDasharray={[(383.27 * total(video)) / sum, 384]}
                  transform="rotate(-90 73 73)"
                />
              )}
            </Svg>
            <T n={12} c={gray}>
              전체
            </T>
            <T n={24} w={700}>
              {active.length}개
            </T>
          </V>
          <V style={{ flex: 1, gap: 12 }}>
            {[video, active.filter((s) => category(s) === "음악")].map(
              (a, i) => (
                <V key={i}>
                  <T n={13}>
                    <T c={i ? "#A8BDF9" : blue}>■ </T>
                    {i ? "음악" : "영상(OTT)"} · {a.length}개
                  </T>
                  <T n={18} w={700}>
                    {money(total(a))}
                  </T>
                  <T n={11} c={gray}>
                    {sum ? ((total(a) * 100) / sum).toFixed(1) : 0}%
                  </T>
                </V>
              ),
            )}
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
          {[6, 4, 2, 0].map((v, i) => (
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
            {[70, 70, 88, 88, 88, Math.min(108, (sum / 60000) * 108)].map(
              (h, i) => (
                <V key={i} style={{ alignItems: "center", gap: 7 }}>
                  <V
                    style={{
                      width: stack ? 18 : 26,
                      height: h,
                      borderRadius: 5,
                      backgroundColor: i === 5 ? blue : "#B6C8F8",
                    }}
                  />
                  <T n={10} c={i === 5 ? blue : gray}>
                    {i + 7}월
                  </T>
                </V>
              ),
            )}
          </V>
        </V>
      </Card>
      <Card>
        <V style={row}>
          <T n={16} w={500}>
            다가오는 결제
          </T>
          <P onPress={list}>
            <T n={12} c={blue}>
              전체 보기 ›
            </T>
          </P>
        </V>
        {active.slice(0, 3).map((s, i) => (
          <P
            key={s.id}
            onPress={() => open(s)}
            style={[
              row,
              { minHeight: 55, borderTopWidth: i ? 1 : 0, borderColor: line },
            ]}
          >
            <Brand item={s} desc={demo ? "1월 20일" : date(s.due, false)} />
            <T w={700}>{money(s.price)}</T>
          </P>
        ))}
      </Card>
      <Card>
        <V style={row}>
          <T n={16} w={500}>
            구독 관리 체크
          </T>
          <T n={12} c={blue}>
            확인 필요 {checks.length}건
          </T>
        </V>
        {checks.map((x, i) => (
          <P
            key={i}
            onPress={() => open(x.s)}
            style={[
              row,
              { minHeight: 55, borderTopWidth: i ? 1 : 0, borderColor: line },
            ]}
          >
            <V style={{ padding: 9, borderRadius: 8, backgroundColor: x.bg }}>
              <Icon
                name={x.icon as "gift" | "tag" | "calendar-x"}
                color={x.color}
              />
            </V>
            <V style={{ flex: 1 }}>
              <T w={500}>
                {x.s.name} {x.title}
              </T>
              <T n={12} c={gray}>
                {date(x.due, false)} · {x.desc}
              </T>
            </V>
            <T
              n={12}
              c={x.color}
              s={{
                padding: 5,
                backgroundColor: x.bg,
                borderRadius: 8,
                minWidth: 46,
                textAlign: "center",
              }}
            >
              {demo ? ["D-2", "D-5", "D-7"][i] : countdown(x.due)}
            </T>
          </P>
        ))}
      </Card>
    </>
  );
}
