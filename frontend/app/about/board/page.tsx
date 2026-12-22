import type { Metadata } from "next";
import Link from "next/link";
import { CategoryIcon } from "@/components/icons";
import PageHero from "@/components/PageHero";
import Pic from "@/components/Pic";
import { getSiteData } from "@/lib/data";

export const metadata: Metadata = { title: "คณะกรรมการมูลนิธิ" };

export default async function Board() {
  const { settings: s, board } = await getSiteData();
  const members = [...board].sort((a, b) => a.order - b.order);
  const chair = members.find((m) => m.isChair);
  const others = members.filter((m) => m !== chair);

  return (
    <>
      <PageHero
        title="คณะกรรมการมูลนิธิ"
        intro={`คณะกรรมการ${s.nameTh} ตามรายงานการประชุมจัดตั้งมูลนิธิ ครั้งที่ 1/2567`}
        crumbs={[
          { href: "/about", label: "เกี่ยวกับมูลนิธิ" },
          { href: "/about/board", label: "คณะกรรมการ" },
        ]}
      />

      <div className="bento section">
        {chair && (
          <section className="t c12" style={{ display: "flex", flexWrap: "wrap" }}>
            <div style={{ position: "relative", width: 320, maxWidth: "100%", minHeight: 320, flex: "none", background: "var(--tint-pink)" }}>
              {chair.photo ? (
                <Pic image={chair.photo} sizes="320px" />
              ) : (
                <div className="media-fallback">
                  <CategoryIcon k="people" color="var(--kata-pink)" size={120} />
                </div>
              )}
            </div>
            <div className="pad-lg flex-col center" style={{ gap: 14, flex: "1 1 360px" }}>
              <span className="eyebrow">{chair.position}</span>
              <h2 style={{ fontSize: 34 }}>{chair.name}</h2>
              {s.chairMessage ? (
                <div className="prose" dangerouslySetInnerHTML={{ __html: s.chairMessage }} />
              ) : (
                <p style={{ fontSize: 17 }}>ประธานกรรมการมูลนิธิ และผู้บริหาร Kata Group</p>
              )}
            </div>
          </section>
        )}

        {others.map((m, i) => (
          <div key={m.name} className={`t ${others.length === 7 && i < 4 ? "c3" : "c4"} pad flex-col`} style={{ gap: 6, minHeight: 130, justifyContent: "flex-end" }}>
            <span className="small" style={{ fontWeight: 600, color: "var(--kata-purple)" }}>
              {m.position}
            </span>
            <h3 style={{ fontSize: 20 }}>{m.name}</h3>
          </div>
        ))}
      </div>

      <div style={{ marginTop: 28 }}>
        <Link href="/about" className="link-arrow">
          ← กลับไปหน้าเกี่ยวกับมูลนิธิ
        </Link>
      </div>
    </>
  );
}
