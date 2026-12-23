import { Dropdown } from "./RegistrationControls";
import React, { useState } from "react";
import { View as V, Pressable as P, TextInput } from "react-native";
import {
  T,
  Card,
  Btn,
  row,
  blue,
  gray,
  red,
  field,
  font,
  Badge,
  Brand,
  Icon,
  Popup,
  line,
  bg,
} from "./ui";
import {
  Sub,
  total,
  category,
  categories,
  money,
  period,
  date,
  historyDate,
  months,
  isActive,
  scheduledOn,
  localDay,
  states,
  countdown,
  sorted,
} from "./model";
export function List({
  register,
  items,
  open,
}: {
  register: () => void;
  items: Sub[];
  open: (s: Sub) => void;
}) {
  const searchInput = React.useRef<TextInput>(null);
  const [q, search] = useState(""),
    [cat, filter] = useState("카테고리"),
    [status, state] = useState("전체 상태"),
    [sort, order] = useState("결제일 순");
  const results = sorted(
    items.filter(
      (s) =>
        s.name.toLowerCase().includes(q.trim().toLowerCase()) &&
        (cat === "카테고리" || category(s) === cat) &&
        (status === "전체 상태" || status === s.state),
    ),
  );
  const monthlyEstimate = total(results);
  if (sort === "금액 순") results.sort((a, b) => b.price - a.price);
  if (sort === "이름 순")
    results.sort((a, b) => a.name.localeCompare(b.name, "ko"));
  return (
    <>
      <Card s={{ minHeight: 190, gap: 11, justifyContent: "center" }}>
        <V style={[field, row, { borderRadius: 8, paddingRight: 0 }]}>
          <TextInput
            ref={searchInput}
            style={[
              font(),
              { flex: 1, minWidth: 0, height: "100%", padding: 0 },
            ]}
            returnKeyType="search"
            placeholder="서비스명 검색"
            placeholderTextColor={gray}
            accessibilityLabel="서비스명 검색"
            value={q}
            onChangeText={search}
          />
          <P
            accessibilityRole="button"
            accessibilityLabel="검색"
            onPress={() => searchInput.current?.focus()}
            style={{
              width: 44,
              height: 44,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Icon name="search" color={gray} size={16} />
          </P>
        </V>
        <V style={[row, { gap: 5 }]}>
          <Dropdown
            label="카테고리"
            filter
            value={cat}
            options={["카테고리", ...categories]}
            set={filter}
          />
          <Dropdown
            label="구독 상태"
            filter
            value={status}
            options={["전체 상태", ...states]}
            set={state}
          />
          <Dropdown
            label="정렬"
            filter
            value={sort}
            options={["결제일 순", "금액 순", "이름 순"]}
            set={order}
          />
        </V>
        <Btn on={register} fill={blue}>
          + 구독 등록
        </Btn>
      </Card>
      <Card s={{ minHeight: 90, justifyContent: "center", gap: 5 }}>
        <V style={[row, { flexWrap: "wrap" }]}>
          <V style={{ gap: 5 }}>
            <T n={16} w={700}>
              {results.length === items.length ? "전체 구독" : "검색 결과"}{" "}
              {results.length}개
            </T>
            <T c={gray}>월 예상 합계</T>
          </V>
          <T n={22} w={700}>
            {money(monthlyEstimate)}
          </T>
        </V>
      </Card>
      {results.map((s) => (
        <P key={s.id} onPress={() => open(s)} accessibilityRole="button">
          <Card s={{ minHeight: 122, justifyContent: "center", gap: 9 }}>
            <V style={row}>
              <Brand item={s} />
              <T w={700} n={16}>
                {money(s.price)}
              </T>
            </V>
            <V style={row}>
              <T c={gray} s={{ flexShrink: 1 }}>
                {period(s)} ·{" "}
                {scheduledOn(s)
                  ? date(s.due, s.due.slice(0, 4) !== localDay().slice(0, 4)) +
                    " 결제"
                  : isActive(s) && s.cancel
                    ? date(s.cancel, false) + " 해지 예정"
                    : "예정된 결제 없음"}
              </T>
              <Badge>{s.state}</Badge>
            </V>
          </Card>
        </P>
      ))}
    </>
  );
}
export function Detail({
  item: s,
  edit,
  remove,
  schedule,
}: {
  item: Sub;
  edit: () => void;
  remove: () => void;
  schedule: () => void;
}) {
  const [confirm, ask] = useState(false);
  const info = [
    [
      s.cycle === "월간"
        ? "월 결제 금액"
        : s.cycle === "연간"
          ? "연 결제 금액"
          : "결제 금액",
      money(s.price),
    ],
    ["결제 수단", s.method || "----"],
    ["결제 주기", period(s)],
    ["다음 결제일", scheduledOn(s) ? date(s.due) : "예정된 결제 없음"],
    ["구독 시작일", date(s.start)],
    ["해지 예정일", date(s.cancel)],
    ...(s.trial ? [["무료체험 종료일", date(s.trial)]] : []),
    ...(s.discount ? [["할인 종료일", date(s.discount)]] : []),
    ["메모", s.memo || "----"],
  ];
  return (
    <>
      <Card s={{ minHeight: 380, gap: 12 }}>
        <V style={row}>
          <T n={18} w={500}>
            구독 정보
          </T>
          <Btn on={edit} s={{ width: 54, height: 28 }}>
            수정
          </Btn>
        </V>
        <V style={row}>
          <Brand item={s} />
          <Badge wide>{s.state}</Badge>
        </V>
        <V>
          {info.map(([name, value], i) => (
            <V key={name} style={[row, { minHeight: 36 }]}>
              <T n={12} c={gray}>
                {name}
              </T>
              <T w={i ? 400 : 700} s={{ flexShrink: 1, textAlign: "right" }}>
                {value}
              </T>
            </V>
          ))}
        </V>
      </Card>
      <Card s={{ minHeight: 224, justifyContent: "space-between", gap: 8 }}>
        <T n={18} w={500}>
          결제 예정 안내
        </T>
        <V>
          {scheduledOn(s) ? (
            <>
              {" "}
              <T c={gray} n={12}>
                다음 결제일까지
              </T>
              <V style={row}>
                <T n={36} w={700} c={blue}>
                  {countdown(s.due)}
                </T>
                <T s={{ flexShrink: 1 }}>
                  {date(s.due, false)} · <T w={700}>{money(s.price)}</T>
                </T>
              </V>
            </>
          ) : (
            <T c={gray}>예정된 결제가 없습니다.</T>
          )}
        </V>
        <V
          style={[row, { borderTopWidth: 1, borderColor: line, paddingTop: 8 }]}
        >
          <T>결제 예정 알림</T>
          <Badge wide>{scheduledOn(s) ? "활성화" : "비활성화"}</Badge>
        </V>
        <Btn on={schedule} s={{ height: 41 }}>
          결제 일정 보기
        </Btn>
      </Card>
      <Card s={{ minHeight: 240, justifyContent: "space-between", gap: 12 }}>
        <T n={18} w={500}>
          결제 일정 기록 (예상)
        </T>
        {(months(s) ? [0, 1, 2] : [0]).map((i) => (
          <V key={i} style={[row, { flexWrap: "wrap" }]}>
            <T>{historyDate(s, i)}</T>
            <T w={700}>{money(s.price)}</T>
            <Badge wide>{i ? "일정 경과" : "예정"}</Badge>
          </V>
        ))}
        <T n={12} c={gray}>
          실제 결제 승인 내역이 아닌 등록한{"\n"}결제 일정 기준입니다.
        </T>
      </Card>
      <Btn
        color={red}
        s={{ height: 48, borderColor: red, borderRadius: 12 }}
        on={() => ask(true)}
      >
        구독 삭제
      </Btn>
      {confirm && (
        <Popup close={() => ask(false)}>
          <V
            style={{ minHeight: 195, justifyContent: "space-between", gap: 16 }}
          >
            <V style={row}>
              <T w={700} n={18}>
                구독 정보를 삭제할까요?
              </T>
              <P
                accessibilityLabel="닫기"
                hitSlop={10}
                onPress={() => ask(false)}
              >
                <Icon name="x" />
              </P>
            </V>
            <T c={gray}>등록된 정보 · 일정 · 알림이 모두 삭제됩니다.</T>
            <V style={{ gap: 20 }}>
              <V
                style={{
                  backgroundColor: bg,
                  minHeight: 34,
                  paddingHorizontal: 12,
                  justifyContent: "center",
                  borderRadius: 8,
                }}
              >
                <T n={11} c={gray}>
                  실제 {s.name} 구독은 해지되지 않습니다.
                </T>
              </V>
              <V style={[row, { gap: 10 }]}>
                <Btn s={{ flex: 1, height: 40 }} on={() => ask(false)}>
                  취소
                </Btn>
                <Btn
                  s={{ flex: 1, height: 40 }}
                  fill="#F44343"
                  on={() => {
                    ask(false);
                    remove();
                  }}
                >
                  삭제하기
                </Btn>
              </V>
            </V>
          </V>
        </Popup>
      )}
    </>
  );
}
