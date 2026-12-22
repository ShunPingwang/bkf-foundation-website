import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CategoryBadge, StatusBadge } from "@/components/Badges";
import PageHero from "@/components/PageHero";
import Pic from "@/components/Pic";
import { amountText, ProjectCard } from "@/components/ProjectCard";
import { getProject, getProjects } from "@/lib/data";
import { CATEGORY, projectDate, STATUS } from "@/lib/format";

type Params = Promise<{ slug: string }>;

export async function generateStaticParams() {
  return (await getProjects()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const p = await getProject((await params).slug);
  return p ? { title: p.title, description: p.summary, openGraph: { images: p.image ? [p.image.src] : [] } } : {};
}

const OUTCOME_TITLE = { past: "ผลลัพธ์", current: "ความคืบหน้า", planned: "แผนและสิ่งที่ต้องการการสนับสนุน" };

export default async function ProjectPage({ params }: { params: Params }) {
  const p = await getProject((await params).slug);
  if (!p) notFound();
  const related = (await getProjects()).filter((x) => x.slug !== p.slug && x.category === p.category).slice(0, 3);
  const gallery = [p.image, ...(p.gallery ?? [])].filter(Boolean);

  return (
    <>
      <PageHero
        title={p.title}
        intro={p.summary}
        image={p.image}
        crumbs={[
          { href: "/projects", label: "โครงการ" },
          { href: `/projects?status=${p.status}`, label: STATUS[p.status].label },
        ]}
      >
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <StatusBadge s={p.status} />
          <CategoryBadge c={p.category} />
        </div>
      </PageHero>

      <div className="bento section">
        <article className="t c8 pad-lg flex-col" style={{ gap: 18 }}>
          <span className="eyebrow">สิ่งที่เราทำ</span>
          <div className="prose" dangerouslySetInnerHTML={{ __html: p.body }} />
          {p.outcome && (
            <>
              <span className="eyebrow" style={{ marginTop: 12 }}>
                {OUTCOME_TITLE[p.status]}
              </span>
              <div className="prose" dangerouslySetInnerHTML={{ __html: p.outcome }} />
            </>
          )}
        </article>
        <aside className="t c4 pad flex-col" style={{ gap: 14, alignSelf: "start" }}>
          <dl className="facts" style={{ gridTemplateColumns: "1fr" }}>
            <dt>ช่วงเวลา</dt>
            <dd>{projectDate(p)}</dd>
            <dt>ผู้รับ / พื้นที่</dt>
            <dd>
              {p.recipient}
              {p.province && ` · จ.${p.province}`}
            </dd>
            <dt>หมวด</dt>
            <dd>{CATEGORY[p.category].label}</dd>
            {amountText(p) && (
              <>
                <dt>{p.amount ? "ยอดที่ส่งต่อ" : "การสนับสนุน"}</dt>
                <dd style={{ fontSize: 22, fontWeight: 600, color: "var(--kata-plum)" }}>{amountText(p)}</dd>
              </>
            )}
          </dl>
          <Link className="pill pill-primary" href="/support">
            ร่วมสนับสนุนมูลนิธิ
          </Link>
        </aside>
      </div>

      {gallery.length > 1 && (
        <>
          <div className="section-head">
            <h2 style={{ fontSize: 30 }}>ภาพกิจกรรม</h2>
          </div>
          <div className="bento">
            {gallery.map((g, i) => (
              <div key={g!.src} className={`t ${i === 0 ? "c7" : "c5"}`} style={{ minHeight: 320 }}>
                <Pic image={g} sizes="50vw" />
              </div>
            ))}
          </div>
        </>
      )}

      {related.length > 0 && (
        <>
          <div className="section-head">
            <h2 style={{ fontSize: 30 }}>โครงการที่เกี่ยวข้อง</h2>
            <Link href={`/projects?category=${p.category}`} className="link-arrow">
              ดูหมวด{CATEGORY[p.category].label} →
            </Link>
          </div>
          <div className="bento">
            {related.map((r) => (
              <ProjectCard key={r.slug} p={r} />
            ))}
          </div>
        </>
      )}
    </>
  );
}
