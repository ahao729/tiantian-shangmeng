import Link from "next/link";
import type { ReactNode } from "react";

export default function Cta({
  title,
  sub,
  primary,
  secondary,
}: {
  title: ReactNode;
  sub: string;
  primary: { label: string; href: string };
  secondary: { label: string; href: string };
}) {
  return (
    <section className="cta" id="join">
      <div className="container cta-inner">
        <div>
          <h2>{title}</h2>
          <p>{sub}</p>
        </div>
        <div className="cta-actions">
          <Link className="btn btn-gold" href={primary.href}>{primary.label}</Link>
          <Link className="btn btn-outline" href={secondary.href}>{secondary.label}</Link>
        </div>
      </div>
    </section>
  );
}
