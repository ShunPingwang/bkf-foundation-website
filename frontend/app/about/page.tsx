import type { Metadata } from "next";
import Link from "next/link";
import { CategoryIcon, Wave } from "@/components/icons";
import PageHero from "@/components/PageHero";
import { getSiteData } from "@/lib/data";
import { baht, impactStats } from "@/lib/format";

export const metadata: Metadata = { title: "เกี่ยวกับมูลนิธิ" };

export default async function About() {
  const { settings: s, projects, board } = await getSiteData();
  const stats = impactStats(projects);
  const chair = board.find((b) => b.isChair) ?? board[0];
  const icons = [<CategoryIcon key="e" k="education" color="#a06a00" size={32} />, <Wave key="w" color="#0075c9" size={32} />, <CategoryIcon key="c" k="community" color="#1a5632" size={32} />, <CategoryIcon key="h" k="health" color="#a80b7a" size={32} />];
  const tints = ["bg-sand", "bg-aqua", "bg-green", "bg-pink"];

  return (
    <>
      <PageHero title={s.nameTh} intro={s.aboutIntro} crumbs={[{ href: "/about", label: "เกี่ยวกับมูลนิธิ" }]} image={projects.find((p) => p.slug === "sahamit-bamrung-school")?.image} />

      {/* เรื่องราวการก่อตั้ง */}
      <div className="bento section">
        <section className="t c8 r2 pad-lg flex-col" style={{ gap: 18 }}>
          <span className="eyebrow">เรื่องราวการก่อตั้ง</span>
          <h2 style={{ fontSize: 34 }}>จากบังกะโลไม้ไผ่ริมหาดกะตะ สู่มูลนิธิเพื่อภูเก็ต</h2>
          <div className="prose" dangerouslySetInnerHTML={{ __html: s.foundingStory }} />
        </section>
        <div className="t c4 pad on-dark bg-plum flex-col end" style={{ minHeight: 200 }}>
          <div className="pattern" />
          <div className="over">
            <div className="stat-num">2523</div>
            <p style={{ marginTop: 6 }}>ปีที่ Kata Group เริ่มต้นที่หาดกะตะ</p>
          </div>
        </div>
        <div className="t c4 pad flex-col end">
          <div className="stat-num" style={{ fontSize: 40 }}>
            {baht(stats.total)}
          </div>
          <p>บาท ส่งต่อแล้วถึง {stats.projects} โครงการ</p>
        </div>
      </div>

      {/* วัตถุประสงค์ */}
      <div className="bento section" id="objectives">
        <section className="t c5 pad-lg on-dark bg-purple flex-col center" style={{ gap: 14 }}>
          <span style={{ fontSize: 14, fontWeight: 600, opacity: 0.9 }}>วัตถุประสงค์</span>
          <h2 style={{ fontSize: 34 }}>{s.objectives.length} ข้อ ตามใบสำคัญจดทะเบียนมูลนิธิ</h2>
          <p style={{ opacity: 0.92 }}>ทุกข้อมุ่งไปที่จังหวัดภูเก็ต และมูลนิธิไม่ดำเนินการเกี่ยวข้องกับการเมือง</p>
        </section>
        <section className="t c7 pad" style={{ padding: "12px 32px" }}>
          <ol className="rows" style={{ listStyle: "none", margin: 0, padding: 0 }}>
            {s.objectives.map((o, i) => (
              <li key={i} className="row">
                <span className="row-num">{i + 1}</span>
                <p style={{ fontSize: 16 }}>{o}</p>
              </li>
            ))}
          </ol>
        </section>
      </div>

      {/* เป้าหมาย (แสดงเมื่อมีข้อมูลใน WordPress) */}
      {s.goals && (
        <div className="bento section" id="goals">
          <section className="t c12 pad-lg flex-col" style={{ gap: 14 }}>
            <span className="eyebrow">เป้าหมาย</span>
            <div className="prose" dangerouslySetInnerHTML={{ __html: s.goals }} />
          </section>
        </div>
      )}

      {/* 4 พันธกิจ */}
      <div className="section-head">
        <h2 className="h-section">4 พันธกิจที่เรายึดมั่น</h2>
      </div>
      <div className="bento">
        {s.missions.map((m, i) => (
          <div key={m.title} className={`t c3 pad flex-col ${tints[i % 4]}`} style={{ gap: 10 }}>
            {icons[i % 4]}
            <span className="small muted" style={{ fontWeight: 600 }}>
              {m.titleEn}
            </span>
            <h3 style={{ fontSize: 21 }}>{m.title}</h3>
            <p style={{ fontSize: 15 }}>{m.description}</p>
          </div>
        ))}
      </div>

      {/* ประธาน + คณะกรรมการ */}
      <div className="bento section">
        <section className="t c7 pad-lg flex-col" style={{ gap: 14 }}>
          <span className="eyebrow">{s.chairMessage ? "สารจากประธาน" : "คณะกรรมการมูลนิธิ"}</span>
          {s.chairMessage ? (
            <div className="prose" dangerouslySetInnerHTML={{ __html: s.chairMessage }} />
          ) : (
            <p style={{ fontSize: 17 }}>มูลนิธิบริหารงานโดยคณะกรรมการ {board.length} ท่าน ตามข้อบังคับมูลนิธิ</p>
          )}
          {chair && (
            <p style={{ fontWeight: 600, color: "var(--kata-plum)" }}>
              {chair.name} · {chair.position}
            </p>
          )}
          <Link className="pill pill-primary" href="/about/board" style={{ alignSelf: "flex-start" }}>
            ดูคณะกรรมการมูลนิธิ
          </Link>
        </section>

        {/* ข้อมูลทางการ */}
        <section className="t c5 pad flex-col" id="official" style={{ gap: 16 }}>
          <span className="eyebrow">ข้อมูลทางการ</span>
          <dl className="facts">
            <dt>ชื่อ</dt>
            <dd>
              {s.nameTh} (ม.บ.ก.)
              <br />
              {s.nameEn} ({s.shortName})
            </dd>
            <dt>ทะเบียนเลขที่</dt>
            <dd>{s.registration.number}</dd>
            <dt>วันที่จดทะเบียน</dt>
            <dd>
              {s.registration.date} กับ{s.registration.registrar}
            </dd>
            <dt>เลขผู้เสียภาษี</dt>
            <dd>{s.registration.taxId}</dd>
            <dt>ทุนตั้งต้น</dt>
            <dd>{s.registration.initialFund}</dd>
            <dt>ที่ตั้ง</dt>
            <dd>{s.contact.address}</dd>
          </dl>
          {s.documents.length > 0 && (
            <div className="flex-col" style={{ gap: 8 }}>
              {s.documents.map((d) => (
                <a key={d.url} href={d.url} className="link-arrow" target="_blank" rel="noopener noreferrer">
                  ดาวน์โหลด {d.label} ↓
                </a>
              ))}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
