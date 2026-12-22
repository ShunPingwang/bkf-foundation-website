import Link from "next/link";
import type { ImageRef } from "@/lib/types";
import Pic from "./Pic";

export default function PageHero({
  title,
  intro,
  crumbs = [],
  image,
  tone = "plum",
  children,
}: {
  title: string;
  intro?: string;
  crumbs?: { href: string; label: string }[];
  image?: ImageRef;
  tone?: "plum" | "blue";
  children?: React.ReactNode;
}) {
  return (
    <section className={`page-hero on-dark ${tone === "blue" ? "bg-blue" : "bg-plum"}`}>
      {image ? <Pic image={image} priority sizes="100vw" /> : tone === "plum" && <div className="pattern" />}
      {image && <div className="scrim" />}
      <div className="over">
        <nav className="crumbs" aria-label="breadcrumb">
          <Link href="/">หน้าแรก</Link>
          {crumbs.map((c) => (
            <span key={c.href}>
              › <Link href={c.href}>{c.label}</Link>
            </span>
          ))}
        </nav>
        <h1 className="h-display" style={{ fontSize: "clamp(34px, 5vw, 52px)" }}>
          {title}
        </h1>
        {intro && <p style={{ fontSize: 18, fontWeight: 300, opacity: 0.95, maxWidth: "60ch" }}>{intro}</p>}
        {children}
      </div>
    </section>
  );
}
