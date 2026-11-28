export type Plan = {
  id: "basic" | "council" | "vice";
  name: string;
  level: number;
  price: number;
  months: number;
  perks: string[];
};

export const PLANS: Plan[] = [
  { id: "basic", name: "普通会员", level: 1, price: 1980, months: 12, perks: ["会员名录展示", "活动参与", "课程 9 折"] },
  { id: "council", name: "理事单位", level: 2, price: 6800, months: 12, perks: ["供需信息发布", "资源优先对接", "课程 8 折"] },
  { id: "vice", name: "副会长单位", level: 3, price: 19800, months: 12, perks: ["品牌联合露出", "定制服务", "免费课程名额"] },
];

export const getPlan = (id: string) => PLANS.find((p) => p.id === id);

/** 在日期字符串（YYYY-MM-DD）上累加月份，返回同格式日期 */
export function addMonths(dateStr: string, months: number): string {
  const base = new Date(dateStr + "T00:00:00Z");
  const d = new Date(base);
  d.setUTCMonth(d.getUTCMonth() + months);
  return d.toISOString().slice(0, 10);
}

export const today = () => new Date().toISOString().slice(0, 10);
