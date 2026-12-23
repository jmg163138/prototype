export const catalog: {
  name: string;
  logo: number;
  prices: Record<string, number>;
  day: number;
}[] = [
  {
    name: "넷플릭스",
    logo: require("../assets/netflix.png"),
    prices: { 스탠다드: 13500, 프리미엄: 17000 },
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
export const category = (s: Sub) => (s.brand === 3 ? "음악" : "영상");
export const money = (n: number) =>
  Math.round(n).toLocaleString("en-US") + "원";
export const monthly = (s: Sub) =>
  s.state === "이용 중" ? s.price / (s.cycle === "연간" ? 12 : 1) : 0;
export const total = (a: Sub[]) => a.reduce((sum, s) => sum + monthly(s), 0);
export const period = (s: Sub) => (s.cycle === "월간" ? "매월" : "매년");
export const date = (iso: string, year = true) =>
  iso
    ? (year ? iso.slice(0, 4) + "년 " : "") +
      Number(iso.slice(5, 7)) +
      "월 " +
      Number(iso.slice(8)) +
      "일"
    : "----";
export function countdown(iso: string) {
  const days = Math.round(
    (Date.parse(iso) - Date.parse("2026-12-17")) / 86400000,
  );
  return days === 0 ? "D-Day" : days > 0 ? "D-" + days : "D+" + Math.abs(days);
}
export function historyDate(s: Sub, i: number) {
  const [y, m, d] = s.due.split("-").map(Number);
  const month = m - 1 - i * (s.cycle === "연간" ? 12 : 1);
  const last = new Date(Date.UTC(y, month + 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, month, Math.min(d, last)))
    .toISOString()
    .slice(0, 10)
    .replaceAll("-", ".");
}
export const draft = (s: Sub) =>
  s.id === 0 && !s.saved
    ? {
        ...s,
        price: 17000,
        plan: "프리미엄",
        due: "2026-12-10",
        start: "2026-05-30",
        method: "",
        memo: "가족과 함께 사용",
      }
    : { ...s };
export const sorted = (items: Sub[]) =>
  [...items].sort((a, b) => a.due.localeCompare(b.due));
export const key = "moa.subscriptions.v1";
