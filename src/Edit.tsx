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
  line,
  bg,
} from "./ui";
import {
  Sub,
  catalog,
  category,
  money,
  date,
  custom,
  methods,
  states,
  cycles,
  validate,
} from "./model";
import { Dropdown, Recommendations } from "./RegistrationControls";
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
  registering = false,
  item,
  save,
  cancel,
}: {
  registering?: boolean;
  item: Sub;
  save: (s: Sub) => void;
  cancel: () => void;
}) {
  const [s, change] = useState(() => ({ ...item })),
    [expanded, expand] = useState(!registering),
    [selected, mark] = useState(false),
    [error, warn] = useState("");
  const { width, fontScale } = useWindowDimensions();
  const available = Math.min(500, width) / fontScale;
  const narrow = available < 370;
  const stacked = available < 330;

  const prices = catalog[s.brand]?.prices ?? {};
  const plans =
    s.brand === 0 ? ["베이직", "스탠다드", "프리미엄"] : Object.keys(prices);
  function patch(part: Partial<Sub>) {
    change((prev) => ({ ...prev, ...part }));
    warn("");
  }
  function service(brand: number, name = catalog[brand].name) {
    mark(true);
    patch({
      name,
      brand,
      ...(brand !== s.brand ? { price: 0, plan: brand < 0 ? custom : "" } : {}),
    });
  }
  function rename(name: string) {
    const brand = catalog.findIndex(
      (o) =>
        o.name === name.trim() ||
        (name.trim() === "유튜브" && o.name === "유튜브 프리미엄"),
    );
    service(brand, name);
  }
  function submit() {
    const failure = validate(s);
    if (failure) return warn(failure);
    save({ ...s, name: s.name.trim(), saved: true });
  }
  function dates(
    label: string,
    k: "start" | "trial" | "discount" | "cancel" | "due",
  ) {
    return (
      <Field half={!narrow && k !== "due"} label={label} required={k === "due"}>
        <DateField
          label={label}
          nav={registering}
          value={s[k]}
          set={(v) => patch({ [k]: v })}
        />
      </Field>
    );
  }
  const pair = { ...row, gap: 12, alignItems: "stretch" as const };
  const columns = narrow ? { gap: 12 } : pair;
  const card = { borderRadius: 16, gap: 12, padding: 15 };
  return (
    <>
      {registering && <Recommendations select={service} />}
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
                {!selected &&
                registering &&
                s.brand === 0 &&
                s.name === item.name
                  ? "자동 입력"
                  : category(s)}
              </T>
            </V>
          </Field>
          <Field half={!stacked} label="구독 상태" required>
            <Dropdown
              label="구독 상태"
              value={s.state}
              options={states}
              set={(state) => patch({ state })}
            />
          </Field>
        </V>
        <V style={stacked ? columns : pair}>
          <Field half={!stacked} label="요금제" required>
            <Dropdown
              label="요금제"
              value={s.plan}
              placeholder="선택: 요금제"
              prices={prices}
              options={[...plans, custom]}
              set={(plan) =>
                patch({
                  plan,
                  price:
                    plan === custom
                      ? s.plan === custom
                        ? s.price
                        : 0
                      : prices[plan],
                })
              }
            />
          </Field>
          <Field half={!stacked} label="결제 금액" required>
            <V
              style={[
                field,
                row,
                { gap: 3 },
                s.plan === custom
                  ? { borderColor: blue }
                  : { backgroundColor: bg },
              ]}
            >
              {s.plan === custom ? (
                <TextInput
                  accessibilityLabel="결제 금액"
                  style={[font(), { flex: 1, minWidth: 0, padding: 0 }]}
                  keyboardType="number-pad"
                  placeholder="금액 입력"
                  placeholderTextColor={gray}
                  value={s.price ? money(s.price).slice(0, -1) : ""}
                  onChangeText={(text) => {
                    const raw = text.replaceAll(",", "");
                    if (
                      /^[0-9]*$/.test(raw) &&
                      Number.isSafeInteger(Number(raw))
                    )
                      patch({ price: Number(raw) });
                  }}
                />
              ) : (
                <T c={s.price ? undefined : gray} s={{ flexShrink: 1 }}>
                  {s.price ? money(s.price).slice(0, -1) : "자동 입력"}
                </T>
              )}
              <T c={gray}>원</T>
            </V>
          </Field>
        </V>
        <T n={12} c={gray}>
          {!s.plan
            ? "요금제를 선택하거나 직접 입력할 수 있어요."
            : s.plan === custom
              ? "결제 금액을 직접 입력해 주세요."
              : "선택한 요금제의 금액이 자동 입력됩니다."}
        </T>
        {dates("다음 결제일", "due")}
        <V style={columns}>
          <Field half={!narrow} label="결제 주기" required>
            <Dropdown
              label="결제 주기"
              value={s.cycle}
              options={cycles}
              set={(cycle) => patch({ cycle })}
            />
          </Field>
          <Field half={!narrow} label="결제 수단">
            <Dropdown
              label="결제 수단"
              value={s.method}
              placeholder="선택: 결제 수단"
              options={methods}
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
                placeholder="구독 관련 메모를 입력하세요."
                placeholderTextColor={gray}
                multiline
                style={[
                  field,
                  font(),
                  {
                    height: 56,
                    paddingVertical: Math.max(
                      0,
                      (54 - Math.ceil(20 * fontScale)) / 2,
                    ),
                    textAlignVertical: "center",
                  },
                ]}
                value={s.memo}
                onChangeText={(memo) => patch({ memo })}
              />
            </Field>
          </>
        )}
      </Card>
      {!registering && (
        <Card s={{ ...card, minHeight: 143, justifyContent: "space-between" }}>
          <T n={18} w={500}>
            변경사항 미리보기
          </T>
          <V style={row}>
            <Brand
              item={s}
              desc={category(s) === "영상" ? "OTT" : category(s)}
              size={38}
            />
            <T n={16} w={500}>
              {money(s.price)}
            </T>
          </V>
          <T c={gray}>다음 결제일 {date(s.due)}</T>
        </Card>
      )}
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
          {registering ? "등록하기" : "변경사항 저장"}
        </Btn>
      </V>
    </>
  );
}
