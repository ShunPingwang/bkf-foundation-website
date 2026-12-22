import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import { ProjectCard } from "@/components/ProjectCard";
import { getProjects } from "@/lib/data";
import { baht, CATEGORY, CATEGORY_KEYS, impactStats, projectDate, STATUS, STATUS_KEYS } from "@/lib/format";
import type { CategoryKey, ProjectStatus } from "@/lib/types";

export const metadata: Metadata = { title: "โครงการและผลลัพธ์" };

type SP = Promise<{ status?: string; category?: string }>;

export default async function Projects({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const status = STATUS_KEYS.includes(sp.status as ProjectStatus) ? (sp.status as ProjectStatus) : undefined;
  const category = CATEGORY_KEYS.includes(sp.category as CategoryKey) ? (sp.category as CategoryKey) : undefined;
  const all = await getProjects();
  const list = all.filter((p) => (!status || p.status === status) && (!category || p.category === category));
  const stats = impactStats(all);
  const ledger = all.filter((p) => p.status === "past");

  const href = (q: { status?: string; category?: string }) => {
    const u = new URLSearchParams();
    if (q.status) u.set("status", q.status);
    if (q.category) u.set("category", q.category);
    const s = u.toString();
    return `/projects${s ? `?${s}` : ""}`;
  };

  return (
    <>
      <PageHero
        title="โครงการของเรา"
        intro="ทุกโครงการที่มูลนิธิทำมา กำลังทำ และตั้งใจจะทำ พร้อมยอดเงินที่ส่งต่อจากบัญชีของมูลนิธิ"
        crumbs={[{ href: "/projects", label: "โครงการ" }]}
      />

      <div className="filter-panel">
        <div className="filter-row">
          <span className="filter-label">สถานะ</span>
          <div className="chips" aria-label="สถานะโครงการ">
            <Link className="chip" href={href({ category })} aria-current={!status}>
              ทั้งหมด
            </Link>
            {STATUS_KEYS.map((s) => (
              <Link key={s} className="chip" href={href({ status: s, category })} aria-current={status === s}>
                {s === "past" ? "ที่ผ่านมา + ผลลัพธ์" : STATUS[s].label}
              </Link>
            ))}
          </div>
        </div>
        <div className="filter-row">
          <span className="filter-label">หมวด</span>
          <div className="chips" aria-label="หมวดโครงการ">
            <Link className="chip" href={href({ status })} aria-current={!category}>
              ทุกหมวด
            </Link>
            {CATEGORY_KEYS.map((c) => (
              <Link key={c} className="chip" href={href({ status, category: c })} aria-current={category === c}>
                {CATEGORY[c].label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {list.length ? (
        <div className="bento">
          {list.map((p) => (
            <ProjectCard key={p.slug} p={p} />
          ))}
        </div>
      ) : (
        <div className="t pad-lg" style={{ textAlign: "center" }}>
          <p style={{ fontSize: 17 }}>ยังไม่มีโครงการในหมวดนี้</p>
          <Link href="/projects" className="link-arrow">
            ดูโครงการทั้งหมด →
          </Link>
        </div>
      )}

      {/* ผลลัพธ์ (รวมไว้ในหน้านี้จนกว่าจะมีรายงานประจำปี) */}
      <div className="section-head" id="impact" style={{ scrollMarginTop: 90 }}>
        <h2 className="h-section">ผลลัพธ์ของเรา</h2>
        <span className="small muted">ข้อมูลจากบัญชีรายรับรายจ่ายของมูลนิธิ</span>
      </div>
      <div className="bento">
        <div className="t c6 r2 pad-lg on-dark bg-plum flex-col between" style={{ minHeight: 260 }}>
          <div className="pattern" />
          <span className="over" style={{ fontWeight: 600, opacity: 0.9 }}>
            ส่งต่อแล้วทั้งหมด
          </span>
          <div className="over">
            <div className="stat-num stat-xl">{baht(stats.total)}</div>
            <p style={{ opacity: 0.92, marginTop: 6 }}>
              บาท ใน {stats.gifts} ครั้ง · {stats.projects} โครงการ · {stats.provinces.length} จังหวัด ({stats.provinces.join(" ")})
            </p>
          </div>
        </div>
        {stats.byCategory.map((c, i) => (
          <Link key={c.key} href={href({ status: "past", category: c.key })} className={`t ${stats.byCategory.length % 2 && i === 0 ? "c6" : "c3"} pad flex-col end`} style={{ background: CATEGORY[c.key].tint }}>
            <span className="small" style={{ fontWeight: 600, color: CATEGORY[c.key].fg }}>
              {c.label}
            </span>
            <div className="stat-num" style={{ fontSize: stats.byCategory.length % 2 && i === 0 ? 48 : 34 }}>
              {c.amount ? baht(c.amount) : "สิ่งของ"}
            </div>
            <span style={{ fontSize: 14 }}>
              {c.amount ? "บาท · " : ""}
              {c.count} โครงการ
            </span>
          </Link>
        ))}
      </div>

      <section className="t pad section">
        <h3 style={{ fontSize: 22, marginBottom: 12 }}>เงินไปถึงใคร</h3>
        <div className="table-scroll">
          <table className="ledger">
            <thead>
              <tr>
                <th>วันที่</th>
                <th>โครงการ</th>
                <th>ผู้รับ</th>
                <th>หมวด</th>
                <th style={{ textAlign: "right" }}>ยอด (บาท)</th>
              </tr>
            </thead>
            <tbody>
              {ledger.map((p) => (
                <tr key={p.slug}>
                  <td style={{ whiteSpace: "nowrap" }}>{projectDate(p)}</td>
                  <td>
                    <Link href={`/projects/${p.slug}`}>{p.title}</Link>
                  </td>
                  <td>
                    {p.recipient}
                    {p.province && <span className="muted"> · {p.province}</span>}
                  </td>
                  <td>{CATEGORY[p.category].label}</td>
                  <td className="num">{p.amount ? baht(p.amount) : p.amountNote ?? "–"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
