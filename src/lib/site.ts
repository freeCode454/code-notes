export const site = {
  name: "字节之外",
  author: "freeCode454",
  github: "https://github.com/freeCode454",
  description: "写代码，读书，记录生活里的小事。",
};
export const covers = {
  studio: "窗边书桌",
  hills: "山间小屋",
  night: "夜晚书房",
};
export const categories = ["技术", "生活", "随笔", "阅读"] as const;
export function dateLabel(date: Date) {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Shanghai" }).format(
    date,
  );
}
export type Entry = {
  slug: string;
  title: string;
  summary: string;
  cover: string;
  category: string;
  date: string;
};
