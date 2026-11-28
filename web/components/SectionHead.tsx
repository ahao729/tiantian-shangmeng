import type { ReactNode } from "react";

export default function SectionHead({
  kicker,
  title,
  desc,
  align,
}: {
  kicker?: string;
  title?: ReactNode;
  desc?: string;
  align?: "left" | "center";
}) {
  return (
    <header className={"section-head" + (align === "left" ? " left" : "")}>
      {kicker ? <p className="kicker">{kicker}</p> : null}
      {title ? <h2 className="section-title">{title}</h2> : null}
      {desc ? <p className="section-desc">{desc}</p> : null}
    </header>
  );
}
