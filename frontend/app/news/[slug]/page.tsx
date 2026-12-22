import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { NewsCard } from "@/components/NewsCard";
import PageHero from "@/components/PageHero";
import { getNews, getNewsItem, getProject } from "@/lib/data";
import { thaiDate } from "@/lib/format";

type Params = Promise<{ slug: string }>;

export async function generateStaticParams() {
  return (await getNews()).map((n) => ({ slug: n.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const n = await getNewsItem((await params).slug);
  return n ? { title: n.title, description: n.excerpt, openGraph: { type: "article", images: n.image ? [n.image.src] : [] } } : {};
}

export default async function NewsPage({ params }: { params: Params }) {
  const n = await getNewsItem((await params).slug);
  if (!n) notFound();
  const project = n.projectSlug ? await getProject(n.projectSlug) : undefined;
  const more = (await getNews()).filter((x) => x.slug !== n.slug).slice(0, 3);

  return (
    <>
      <PageHero title={n.title} intro={n.excerpt} image={n.image} crumbs={[{ href: "/news", label: "ข่าวสาร" }]}>
        <span style={{ fontSize: 14, opacity: 0.9 }}>
          {thaiDate(n.date)} · {n.type}
        </span>
      </PageHero>
      <div className="bento section">
        <article className="t c8 pad-lg">
          <div className="prose" dangerouslySetInnerHTML={{ __html: n.body }} />
        </article>
        {project && (
          <Link href={`/projects/${project.slug}`} className="t c4 pad flex-col bg-pink" style={{ gap: 10, alignSelf: "start" }}>
            <span className="eyebrow">โครงการที่เกี่ยวข้อง</span>
            <h3 style={{ fontSize: 20 }}>{project.title}</h3>
            <span className="link-arrow">ดูโครงการ →</span>
          </Link>
        )}
      </div>
      {more.length > 0 && (
        <>
          <div className="section-head">
            <h2 style={{ fontSize: 30 }}>เรื่องอื่น ๆ</h2>
            <Link href="/news" className="link-arrow">
              ดูทั้งหมด →
            </Link>
          </div>
          <div className="bento">
            {more.map((m) => (
              <NewsCard key={m.slug} n={m} />
            ))}
          </div>
        </>
      )}
    </>
  );
}
