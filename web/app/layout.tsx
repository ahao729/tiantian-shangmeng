import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "天天商盟 · 心向商海 行稳致远",
  description:
    "天天商盟——汇聚万企、结盟共赢、赋能成长的企业家资源与成长平台。创始人邢昊天，全国百强讲师、国际认证心理咨询师、五百强企业商学院搭建者。",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
