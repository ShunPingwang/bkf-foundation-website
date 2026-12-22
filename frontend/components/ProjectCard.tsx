import Link from "next/link";
import { baht, projectDate } from "@/lib/format";
import type { Project } from "@/lib/types";
import { CategoryBadge, StatusBadge } from "./Badges";
import Pic from "./Pic";

export const amountText = (p: Project) => (p.amount ? `${baht(p.amount)} บาท` : p.amountNote ?? "");

/** การ์ดโครงการแบบมีรูปด้านบน ใช้ในกริดหน้าโครงการ */
export function ProjectCard({ p, className = "c4" }: { p: Project; className?: string }) {
  return (
    <Link href={`/projects/${p.slug}`} className={`t ${className}`} style={{ display: "flex", flexDirection: "column" }}>
      <div className="card-media">
        <Pic image={p.image} category={p.category} sizes="(max-width: 640px) 100vw, 33vw" />
      </div>
      <div className="pad flex-col" style={{ flexGrow: 1, gap: 10 }}>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          <StatusBadge s={p.status} />
          <CategoryBadge c={p.category} />
        </div>
        <h3 className="h-tile" style={{ fontSize: 20 }}>
          {p.title}
        </h3>
        <p style={{ fontSize: 15, flexGrow: 1 }}>{p.summary}</p>
        <p className="small muted">
          {projectDate(p)} · {p.province}
          {amountText(p) && <> · {amountText(p)}</>}
        </p>
      </div>
    </Link>
  );
}

/** การ์ดใหญ่มีรูปเต็มกล่อง ใช้เป็นโครงการเด่น */
export function ProjectFeature({ p, className = "c7 r2" }: { p: Project; className?: string }) {
  return (
    <Link href={`/projects/${p.slug}`} className={`t ${className} on-dark`} style={{ minHeight: 460, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
      <Pic image={p.image} category={p.category} sizes="(max-width: 1020px) 100vw, 60vw" />
      <div className="scrim" />
      <div className="over pad flex-col" style={{ padding: 32, gap: 10 }}>
        <StatusBadge s={p.status} />
        <h3 style={{ fontSize: 30 }}>{p.title}</h3>
        <p style={{ fontSize: 16, opacity: 0.92, maxWidth: "52ch" }}>{p.summary}</p>
        {amountText(p) && <p style={{ fontWeight: 600 }}>{amountText(p)}</p>}
      </div>
    </Link>
  );
}

/** การ์ดแนวนอน รูปซ้าย ข้อความขวา */
export function ProjectRow({ p, className = "c5" }: { p: Project; className?: string }) {
  return (
    <Link href={`/projects/${p.slug}`} className={`t ${className}`} style={{ display: "flex" }}>
      <div className="side-media">
        <Pic image={p.image} category={p.category} sizes="240px" />
      </div>
      <div className="flex-col center" style={{ padding: 24, gap: 8 }}>
        <StatusBadge s={p.status} />
        <h3 style={{ fontSize: 19 }}>{p.title}</h3>
        <p style={{ fontSize: 14 }}>
          {p.recipient}
          {amountText(p) && <> · {amountText(p)}</>}
        </p>
      </div>
    </Link>
  );
}
