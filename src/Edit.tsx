import React, { ReactNode, useState } from "react";
import {
  View as V,
  Pressable as P,
  TextInput,
  useWindowDimensions,
} from "react-native";
import {
  T,
  Card,
  Btn,
  row,
  blue,
  gray,
  field,
  font,
  Brand,
  Icon,
  Select,
  line,
  bg,
} from "./ui";
import { Sub, catalog, category, money, date, draft } from "./model";
import DateField from "./DateField";
function Field({
  label,
  required,
  children,
  half,
}: {
  label: string;
  half?: boolean;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <V style={{ flex: half ? 1 : undefined, gap: 4 }}>
      <T w={500}>
        {label}
        {required && <T c="red"> *</T>}
      </T>
      {children}
    </V>
  );
}
export default function Edit({
  item,
  save,
  cancel,
}: {
  item: Sub;
  save: (s: Sub) => void;
  cancel: () => void;
}) {
  const [s, change] = useState(() => draft(item)),
    [expanded, expand] = useState(true),
    [error, warn] = useState("");
  const { width, fontScale } = useWindowDimensions();
  const available = Math.min(500, width) / fontScale;
  const narrow = available < 370;
  const stacked = available < 330;
  const prices: Record<string, number> = catalog[s.brand].prices as Record<
    string,
    number
  >;
  function patch(part: Partial<Sub>) {
    change({ ...s, ...part });
    warn("");
  }
  function rename(name: string) {
    const brand = catalog.findIndex((o) => o.name === name.trim());
    if (brand < 0 || brand === s.brand) return patch({ name });
    const [plan, price] = Object.entries(catalog[brand].prices)[0];
    patch({ name, brand, plan, price });
  }
  function submit() {
    if (
      !s.name.trim() ||
      !s.state ||
      !s.plan ||
      !s.price ||
      !s.cycle ||
      !/^\d{4}-\d\d-\d\d$/.test(s.due)
    )
      return warn("필수 항목을 확인하세요.");
    if (s.start && s.start > s.due)
      return warn("구독 시작일은 다음 결제일보다 늦을 수 없습니다.");
    save({ ...s, name: s.name.trim(), saved: true });
  }
  function dates(
    label: string,
    k: "start" | "trial" | "discount" | "cancel" | "due",
  ) {
    return (
      <Field half={!narrow && k !== "due"} label={label} required={k === "due"}>
        <DateField value={s[k]} set={(v) => patch({ [k]: v })} />
      </Field>
    );
  }
  const pair = { ...row, gap: 12, alignItems: "stretch" as const };
  const columns = narrow ? { gap: 12 } : pair;
  const card = { borderRadius: 16, gap: 12, padding: 15 };
  return (
    <>
      <Card s={card}>
        <T n={18} w={500}>
          구독 정보
        </T>
        <Field label="서비스명" required>
          <TextInput
            accessibilityLabel="서비스명"
            style={[field, font()]}
            value={s.name}
            onChangeText={rename}
          />
        </Field>
        <V style={stacked ? columns : pair}>
          <Field half={!stacked} label="카테고리" required>
            <V
              style={[field, { justifyContent: "center", backgroundColor: bg }]}
            >
              <T c={gray}>
                {!item.saved && s.brand === 0 && s.name === item.name
                  ? "자동 입력"
                  : category(s)}
              </T>
            </V>
          </Field>
          <Field half={!stacked} label="구독 상태" required>
            <Select
              value={s.state}
              options={["이용 중", "일시 정지", "해지"]}
              set={(state) => patch({ state })}
            />
          </Field>
        </V>
        <V style={stacked ? columns : pair}>
          <Field half={!stacked} label="요금제" required>
            <Select
              value={s.plan}
              options={Object.keys(prices)}
              set={(plan) => patch({ plan, price: prices[plan] })}
            />
          </Field>
          <Field half={!stacked} label="결제 금액" required>
            <V style={[field, row, { backgroundColor: bg }]}>
              <T>{money(s.price).slice(0, -1)}</T>
              <T c={gray}>원</T>
            </V>
          </Field>
        </V>
        <T n={12} c={gray}>
          선택한 요금제의 금액이 자동 입력됩니다.
        </T>
        {dates("다음 결제일", "due")}
        <V style={columns}>
          <Field half={!narrow} label="결제 주기" required>
            <Select
              value={s.cycle}
              options={["월간", "연간"]}
              set={(cycle) => patch({ cycle })}
            />
          </Field>
          <Field half={!narrow} label="결제 수단">
            <Select
              value={s.method}
              placeholder="선택: 결제 수단"
              options={["", "신용카드", "체크카드", "계좌이체", "간편결제"]}
              set={(method) => patch({ method })}
            />
          </Field>
        </V>
      </Card>
      <Card s={card}>
        <P
          accessibilityRole="button"
          accessibilityState={{ expanded }}
          style={row}
          onPress={() => expand(!expanded)}
        >
          <V style={{ gap: 4 }}>
            <T n={18} w={500}>
              추가 정보 (선택)
            </T>
            <T c={gray}>구독 시작일 · 종료일 · 메모</T>
          </V>
          <Icon name={expanded ? "chevron-up" : "chevron-down"} />
        </P>
        {expanded && (
          <>
            <V style={{ height: 1, backgroundColor: line }} />
            <V style={columns}>
              {dates("구독 시작일", "start")}
              {dates("무료체험 종료일", "trial")}
            </V>
            <V style={columns}>
              {dates("할인 종료일", "discount")}
              {dates("해지 예정일", "cancel")}
            </V>
            <Field label="메모">
              <TextInput
                accessibilityLabel="메모"
                multiline
                style={[
                  field,
                  font(),
                  { height: 56, textAlignVertical: "center" },
                ]}
                value={s.memo}
                onChangeText={(memo) => patch({ memo })}
              />
            </Field>
          </>
        )}
      </Card>
      <Card s={{ ...card, minHeight: 143, justifyContent: "space-between" }}>
        <T n={18} w={500}>
          변경사항 미리보기
        </T>
        <V style={row}>
          <Brand
            item={s}
            desc={category(s) === "영상" ? "OTT" : "음악"}
            size={38}
          />
          <T n={16} w={500}>
            {money(s.price)}
          </T>
        </V>
        <T c={gray}>다음 결제일 {date(s.due)}</T>
      </Card>
      {!!error && <T c="red">{error}</T>}
      <V style={pair}>
        <Btn s={{ flex: 108, height: 48, borderRadius: 10 }} on={cancel}>
          취소
        </Btn>
        <Btn
          s={{ flex: 230, height: 48, borderRadius: 10 }}
          fill={blue}
          on={submit}
        >
          변경사항 저장
        </Btn>
      </V>
    </>
  );
}
