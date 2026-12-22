import type { Metadata } from "next";
import Link from "next/link";
import { NewsCard } from "@/components/NewsCard";
import PageHero from "@/components/PageHero";
import { getNews } from "@/lib/data";

export const metadata: Metadata = { title: "ข่าวสารและเรื่องราว" };

export default async function News({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const { type } = await searchParams;
  const all = await getNews();
  const types = [...new Set(all.map((n) => n.type))];
  const list = type ? all.filter((n) => n.type === type) : all;
  const [lead, ...rest] = list;

  return (
    <>
      <PageHero title="ข่าวสารและเรื่องราว" intro="ความเคลื่อนไหวของมูลนิธิ กิจกรรม และเรื่องเล่าจากชุมชนที่เราทำงานด้วย" crumbs={[{ href: "/news", label: "ข่าวสาร" }]} />
      <div className="chips" style={{ marginTop: 36, marginBottom: 20 }}>
        <Link className="chip" href="/news" aria-current={!type}>
          ทั้งหมด
        </Link>
        {types.map((t) => (
          <Link key={t} className="chip" href={`/news?type=${encodeURIComponent(t)}`} aria-current={type === t}>
            {t}
          </Link>
        ))}
      </div>
      <div className="bento">
        {lead && <NewsCard n={lead} big className="c8 r2" />}
        {rest.map((n, i) => (
          <NewsCard key={n.slug} n={i < 2 ? { ...n, image: undefined } : n} className="c4" />
        ))}
      </div>
      {!list.length && <p className="t pad-lg">ยังไม่มีข่าวในหมวดนี้</p>}
    </>
  );
}
