import Link from "next/link";
import { Fragment } from "react";

export type Crumb = { label: string; href?: string };

export default function Crumbs({ items }: { items: Crumb[] }) {
  return (
    <nav className="crumbs">
      {items.map((it, i) => (
        <Fragment key={i}>
          {i > 0 ? <span className="sep">/</span> : null}
          {it.href ? <Link href={it.href}>{it.label}</Link> : <span>{it.label}</span>}
        </Fragment>
      ))}
    </nav>
  );
}
