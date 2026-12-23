export const categoryColors = {
  OTT: "#4778F5",
  음악: "#A8BDF9",
  소셜: "#8064CE",
  AI: "#16A39A",
  멤버십: "#E79C36",
  디자인: "#DC6996",
  기타: "#77808F",
};
export type Category = keyof typeof categoryColors;
export const categories = Object.keys(categoryColors) as Category[];
type Service = {
  name: string;
  logo: number;
  prices: Record<string, number>;
  annualPrices?: Record<string, number>;
  currency?: "USD";
  category: Category;
  crop?: [number, number];
};
const defaults: (Service & { day: number })[] = [
  {
    name: "넷플릭스",
    logo: require("../assets/netflix.png"),
    prices: { 스탠다드: 13500, 프리미엄: 17000, 베이직: 9500 },
    category: "OTT",
    day: 20,
  },
  {
    name: "유튜브 프리미엄",
    logo: require("../assets/youtube.jpg"),
    prices: { 개인: 14900 },
    category: "OTT",
    day: 23,
  },
  {
    name: "디즈니+",
    logo: require("../assets/disney.jpg"),
    prices: { 스탠다드: 9900 },
    category: "OTT",
    day: 25,
  },
  {
    name: "스포티파이",
    logo: require("../assets/spotify.jpg"),
    prices: { 개인: 10900 },
    category: "음악",
    day: 28,
  },
  {
    name: "티빙",
    logo: require("../assets/tving.jpg"),
    prices: { 스탠다드: 9500 },
    category: "OTT",
    day: 30,
  },
];

// The supplied reference is a sprite. Only the 44px logo region is rendered.
const sheet = require("../assets/recommended-services.png");
export const catalog: Service[] = [
  ...defaults,
  {
    name: "디스코드",
    logo: sheet,
    crop: [236, 148],
    category: "소셜",
    prices: { "Nitro Basic": 3500, Nitro: 13320 },
    annualPrices: { "Nitro Basic": 35000, Nitro: 133320 },
  },
  {
    name: "챗지피티",
    logo: sheet,
    crop: [332, 148],
    category: "AI",
    prices: {
      Go: 13000,
      Plus: 29000,
      "Pro 100": 159000,
      "Pro 200": 299000,
      "Pro 500": 790000,
    },
  },
  {
    name: "네이버플러스",
    logo: sheet,
    crop: [428, 148],
    category: "멤버십",
    prices: { 멤버십: 4900 },
    annualPrices: { 멤버십: 46800 },
  },
  {
    name: "왓챠",
    logo: sheet,
    crop: [152, 418],
    category: "OTT",
    prices: { 베이직: 7900, 프리미엄: 12900 },
  },
  {
    name: "멜론",
    logo: sheet,
    crop: [242, 418],
    category: "음악",
    prices: {
      "모바일 스트리밍클럽": 7590,
      스트리밍클럽: 8690,
      "스트리밍 플러스": 11990,
      "Hi-Fi 스트리밍클럽": 13200,
      "300회 듣기": 5280,
      "MP3 10": 7260,
      "MP3 30": 19800,
      "MP3 10 플러스": 15950,
      "MP3 30 플러스": 28490,
    },
  },
  {
    name: "제미나이",
    logo: sheet,
    crop: [337, 418],
    category: "AI",
    prices: {
      "AI Plus": 7500,
      "AI Pro": 29000,
      "AI Ultra 5x": 119000,
      "AI Ultra 20x": 300000,
    },
  },
  {
    name: "피그마",
    logo: sheet,
    crop: [433, 418],
    category: "디자인",
    prices: { Full: 20, Dev: 15, Collab: 5 },
    annualPrices: { Full: 192, Dev: 144, Collab: 36 },
    currency: "USD",
  },
];
export const hasPlanCycles = (brand: number) =>
  brand >= defaults.length && !!catalog[brand];
export const initial = defaults.map(({ name, prices, day }, id) => ({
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
export const category = (s: Sub) => catalog[s.brand]?.category ?? "기타";
export const isActive = (s: Sub) =>
  s.state === "이용 중" || s.state === "해지 예정";
export function scheduledOn(s: Sub, day = s.due) {
  return isActive(s) && !!day && (!s.cancel || day <= s.cancel);
}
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
