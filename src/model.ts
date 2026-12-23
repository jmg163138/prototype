export const catalog: {
  name: string;
  logo: number;
  prices: Record<string, number>;
  day: number;
}[] = [
  {
    name: "넷플릭스",
    logo: require("../assets/netflix.png"),
    prices: { 스탠다드: 13500, 프리미엄: 17000, 베이직: 9500 },
    day: 20,
  },
  {
    name: "유튜브 프리미엄",
    logo: require("../assets/youtube.jpg"),
    prices: { 개인: 14900 },
    day: 23,
  },
  {
    name: "디즈니+",
    logo: require("../assets/disney.jpg"),
    prices: { 스탠다드: 9900 },
    day: 25,
  },
  {
    name: "스포티파이",
    logo: require("../assets/spotify.jpg"),
    prices: { 개인: 10900 },
    day: 28,
  },
  {
    name: "티빙",
    logo: require("../assets/tving.jpg"),
    prices: { 스탠다드: 9500 },
    day: 30,
  },
];
export const initial = catalog.map(({ name, prices, day }, id) => ({
  id,
  brand: id,
  name,
  price: Object.values(prices)[0] as number,
  plan: Object.keys(prices)[0],
  state: "이용 중",
  cycle: "월간",
  method: "신용카드",
  due: "2026-12-" + day,
  start: "2026-06-" + day,
  trial: "",
  discount: "",
  cancel: "",
  memo: id === 0 ? "가족과 함께 이용" : "",
  saved: false,
}));
export type Sub = (typeof initial)[number];

export function localDay(now = new Date()) {
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()]
    .map((n) => String(n).padStart(2, "0"))
    .join("-");
}
export const daysUntil = (iso: string, today: string) =>
  Math.round((Date.parse(iso) - Date.parse(today)) / 86400000);
export const enteredTotal = (items: Sub[]) =>
  items.reduce((sum, s) => sum + s.price, 0);
export function recentMonths(active: Sub[], today: string) {
  const [year, month] = today.split("-").map(Number);
  return Array.from({ length: 6 }, (_, i) => {
    const key = new Date(Date.UTC(year, month - 6 + i, 1))
      .toISOString()
      .slice(0, 7);
    const data = active.filter(
      (s) =>
        (s.start || today).slice(0, 7) <= key &&
        (!s.cancel || s.cancel.slice(0, 7) >= key),
    );
    return { month: Number(key.slice(5)), amount: total(data) };
  });
}

export const states = ["이용 중", "해지 예정", "해지 완료"];
export const cycles = ["월간", "연간", "분기(3개월)", "반기(6개월)", "기타"];
export const methods = ["신용카드", "체크카드", "계좌이체", "간편결제", "기타"];
export const custom = "직접 입력";
export const category = (s: Sub) =>
  s.brand < 0 ? "기타" : s.brand === 3 ? "음악" : "영상";
export const isActive = (s: Sub) =>
  s.state === "이용 중" || s.state === "해지 예정";
export const months = (s: Sub) =>
  [1, 12, 3, 6][cycles.indexOf(s.cycle)] ?? null;
export const emptySubscription = (items: Sub[]): Sub => ({
  ...initial[0],
  id: Math.max(4, ...items.map((s) => s.id)) + 1,
  plan: "",
  price: 0,
  due: "",
  start: "",
  method: "",
  memo: "",
});
export function validate(s: Sub) {
  if (!s.name.trim()) return "서비스명을 입력해 주세요.";
  if (!states.includes(s.state)) return "구독 상태를 선택해 주세요.";
  if (!s.plan) return "요금제를 선택해 주세요.";
  if (!Number.isSafeInteger(s.price) || s.price <= 0)
    return "결제 금액을 1원 이상의 정수로 입력해 주세요.";
  if (!s.due || !Number.isFinite(Date.parse(s.due)))
    return "다음 결제일을 선택해 주세요.";
  if (!cycles.includes(s.cycle)) return "결제 주기를 선택해 주세요.";
  if (s.start && s.start > s.due)
    return "구독 시작일은 다음 결제일보다 늦을 수 없습니다.";
  return "";
}

export const money = (n: number) =>
  Math.round(n).toLocaleString("en-US") + "원";
export function monthly(s: Sub) {
  const interval = months(s);
  return isActive(s) && interval ? s.price / interval : 0;
}
export const total = (a: Sub[]) => a.reduce((sum, s) => sum + monthly(s), 0);
export const period = (s: Sub) =>
  s.cycle === "월간" ? "매월" : s.cycle === "연간" ? "매년" : s.cycle;
export const date = (iso: string, year = true) =>
  iso
    ? (year ? iso.slice(0, 4) + "년 " : "") +
      Number(iso.slice(5, 7)) +
      "월 " +
      Number(iso.slice(8)) +
      "일"
    : "----";
export function countdown(iso: string, today = localDay()) {
  const days = daysUntil(iso, today);
  return days === 0 ? "D-Day" : days > 0 ? "D-" + days : "D+" + Math.abs(days);
}
export function historyDate(s: Sub, i: number) {
  const [y, m, d] = s.due.split("-").map(Number);
  const month = m - 1 - i * (months(s) ?? 0);
  const last = new Date(Date.UTC(y, month + 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, month, Math.min(d, last)))
    .toISOString()
    .slice(0, 10)
    .replaceAll("-", ".");
}
export const sorted = (items: Sub[]) =>
  [...items].sort((a, b) => a.due.localeCompare(b.due));
export const key = "moa.subscriptions.v1";
