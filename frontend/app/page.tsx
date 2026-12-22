import Link from "next/link";
import { ActivityCard } from "@/components/Activities";
import HomeProjects from "@/components/HomeProjects";
import { CategoryIcon, Wave } from "@/components/icons";
import { NewsCard } from "@/components/NewsCard";
import Pic from "@/components/Pic";
import { getNews, getProjects, getSiteData } from "@/lib/data";
import { baht, impactStats, millions } from "@/lib/format";
import type { CategoryKey } from "@/lib/types";

const MISSION_STYLE: { bg: string; icon: CategoryKey | "wave"; color: string; cls: string }[] = [
  { bg: "bg-sand", icon: "education", color: "#a06a00", cls: "c4" },
  { bg: "bg-aqua", icon: "wave", color: "#0075c9", cls: "c3" },
  { bg: "bg-green", icon: "community", color: "#1a5632", cls: "c4" },
  { bg: "bg-pink", icon: "health", color: "#a80b7a", cls: "c3" },
];

export default async function Home() {
  const { settings: s, activities } = await getSiteData();
  const projects = await getProjects();
  const allNews = await getNews();
  const lead = allNews.find((n) => n.image) ?? allNews[0];
  const news = lead ? [lead, ...allNews.filter((n) => n !== lead)].slice(0, 3) : [];
  const stats = impactStats(projects);
  const current = projects.find((p) => p.status === "current");
  const [catA, catB, catC] = stats.byCategory;

  return (
    <div className="stack" style={{ gap: 0 }}>
      {/* BENTO 1: Hero */}
      <div className="bento" style={{ gridAutoRows: "minmax(150px, auto)", marginTop: 8 }}>
        <section className="t c8 r3 on-dark bg-plum" style={{ minHeight: 560, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
          <Pic image={s.heroImage} priority sizes="(max-width: 1020px) 100vw, 66vw" />
          <div className="scrim" />
          <div className="over flex-col" style={{ padding: 44, gap: 18 }}>
            <span style={{ fontSize: 14, fontWeight: 600, opacity: 0.9 }}>
              {s.nameTh} · {s.nameEn}
            </span>
            <h1 className="h-display">
              {s.heroTitle.split(" ").map((w) => (
                <span key={w} style={{ display: "block" }}>
                  {w}
                </span>
              ))}
            </h1>
            <p style={{ maxWidth: "52ch", fontSize: 17, fontWeight: 300, opacity: 0.95 }}>{s.heroSubtitle}</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 6 }}>
              <Link className="pill pill-white" href="/projects">
                ดูโครงการของเรา
              </Link>
              <Link className="pill pill-ghost" href="/about">
                เกี่ยวกับมูลนิธิ
              </Link>
            </div>
          </div>
        </section>

        <Link className="t c4 pad flex-col between" href="/projects#impact">
          <span className="eyebrow">ส่งต่อแล้วตั้งแต่ก่อตั้ง</span>
          <div>
            <div className="stat-num">
              {millions(stats.total)}
              <span style={{ fontSize: 22, marginLeft: 8 }}>ล้านบาท</span>
            </div>
            <div style={{ fontSize: 15, marginTop: 8 }}>
              {stats.projects} โครงการ ใน {stats.provinces.length} จังหวัด
            </div>
          </div>
        </Link>

        {current && (
          <Link className="t c4 pad flex-col between bg-pink" href={`/projects/${current.slug}`}>
            <span className="eyebrow">โครงการปัจจุบัน</span>
            <div className="flex-col" style={{ gap: 4 }}>
              <h3 className="h-tile">{current.title}</h3>
              <span className="small muted">{s.hotels.length} โรงแรมร่วมโครงการ · กำลังดำเนินการ →</span>
            </div>
          </Link>
        )}

        <Link className="t c4 pad flex-col between on-dark bg-blue" href="/support#socialgiver">
          <span className="sg-eyebrow">
            Kata Group ×{" "}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/socialgiver-logo-white.png" alt="Socialgiver" width={1002} height={140} />
          </span>
          <div className="flex-col" style={{ gap: 4 }}>
            <h3 className="h-tile">ร่วมสนับสนุนกิจกรรมเพื่อสังคม</h3>
            <span style={{ fontSize: 14, color: "#dbe9f7" }}>เลือกกิจกรรมที่เราคัดมา →</span>
          </div>
        </Link>
      </div>

      {/* BENTO 2: สิ่งที่เรายึดมั่น (4 พันธกิจ) */}
      <div className="bento section">
        <section className="t c5 r2 pad-lg flex-col center" style={{ gap: 18 }}>
          <span className="eyebrow">สิ่งที่เรายึดมั่น</span>
          <h2 style={{ fontSize: 38 }}>ส่งต่อสิ่งที่เราได้รับจากภูเก็ต กลับคืนสู่ผู้คนและธรรมชาติ</h2>
          <p style={{ fontSize: 17 }}>{s.aboutIntro}</p>
          <Link href="/about" className="link-arrow">
            อ่านวัตถุประสงค์ 5 ข้อของมูลนิธิ →
          </Link>
        </section>
        {s.missions.slice(0, 4).map((m, i) => {
          const st = MISSION_STYLE[i % 4];
          return (
            <div key={m.title} className={`t ${st.cls} ${st.bg} pad flex-col`} style={{ gap: 10 }}>
              {st.icon === "wave" ? <Wave color={st.color} size={36} /> : <CategoryIcon k={st.icon} color={st.color} size={36} />}
              <span className="small" style={{ fontWeight: 600, color: st.color }}>
                0{i + 1} · {m.titleEn}
              </span>
              <h3 style={{ fontSize: 21 }}>{m.title}</h3>
              <p style={{ fontSize: 15 }}>{m.description}</p>
            </div>
          );
        })}
      </div>

      {/* BENTO 3: ผลลัพธ์ */}
      <div className="bento section">
        <div className="t c6 r2 pad-lg on-dark bg-plum flex-col between" style={{ gap: 24, minHeight: 280 }}>
          <div className="pattern" />
          <h2 className="over" style={{ fontSize: 36 }}>
            ผลลัพธ์ที่เราส่งต่อ
          </h2>
          <div className="over">
            <div className="stat-num stat-xl">{baht(stats.total)}</div>
            <div style={{ fontSize: 16, opacity: 0.9, marginTop: 6 }}>
              บาท ส่งต่อใน {stats.gifts} ครั้ง ให้ {stats.projects} โครงการ ตั้งแต่จดทะเบียน 13 พ.ค. 2568
            </div>
          </div>
        </div>
        {catA && (
          <div className="t c6 pad flex-col end">
            <span className="eyebrow">{catA.label}</span>
            <div className="stat-num">{baht(catA.amount)}</div>
            <div style={{ fontSize: 15 }}>บาท · {catA.count} โครงการ</div>
          </div>
        )}
        {[catB, catC].filter(Boolean).map((c) => (
          <div key={c.key} className="t c3 pad flex-col end">
            <span className="eyebrow">{c.label}</span>
            <div className="stat-num" style={{ fontSize: 40 }}>
              {baht(c.amount)}
            </div>
            <div style={{ fontSize: 15 }}>บาท · {c.count} โครงการ</div>
          </div>
        ))}
      </div>
      <p className="small muted" style={{ marginTop: 14 }}>
        ตัวเลขจากบัญชีรายรับรายจ่ายของมูลนิธิ ไม่รวมการบริจาคสิ่งของ ·{" "}
        <Link href="/projects#impact" className="link-arrow">
          ดูรายละเอียดผลลัพธ์ →
        </Link>
      </p>

      {/* BENTO 4: โครงการ */}
      <HomeProjects projects={projects} />

      {/* BENTO 5: ร่วมให้ผ่านการเข้าพัก */}
      <div className="bento section">
        <section className="t c7 pad-lg on-dark bg-purple flex-col center" style={{ gap: 16 }}>
          <span style={{ fontSize: 14, fontWeight: 600, opacity: 0.9 }}>Donation $1 for Sustainability</span>
          <h2 style={{ fontSize: 36 }}>พักผ่อนกับเรา ก็ได้ร่วมให้</h2>
          <p style={{ fontSize: 17, opacity: 0.95, maxWidth: "52ch" }}>
            แขกที่เข้าพักในโรงแรมเครือ Kata Group เลือกร่วมบริจาค 1 USD ต่อการเข้าพักได้ และหยอดเหรียญที่เหลือจากการเดินทางในกระเป๋า “Got leftover coins? Let them do some good.”
          </p>
          <Link className="pill pill-white" href="/support#stay" style={{ alignSelf: "flex-start" }}>
            ดูวิธีร่วมให้
          </Link>
        </section>
        <div className="t c5 pad flex-col" style={{ gap: 14 }}>
          <span className="eyebrow">{s.hotels.length} โรงแรมที่ร่วมโครงการ</span>
          <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 10 }}>
            {s.hotels.map((h) => (
              <li key={h} style={{ display: "flex", gap: 10, alignItems: "center", fontSize: 16, color: "var(--kata-plum)", fontWeight: 500 }}>
                <span aria-hidden style={{ width: 8, height: 8, borderRadius: 99, background: "var(--kata-pink)", flex: "none" }} />
                {h}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* BENTO 6: Socialgiver */}
      <div className="bento section" id="socialgiver">
        <section className="t c4 r2 pad on-dark bg-blue flex-col between" style={{ padding: 36, gap: 24 }}>
          <div className="flex-col" style={{ gap: 14 }}>
            <span className="sg-eyebrow">
            Kata Group ×{" "}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/socialgiver-logo-white.png" alt="Socialgiver" width={1002} height={140} />
          </span>
            <h2 style={{ fontSize: 34 }}>ร่วมทำดีได้ทุกวัน ผ่านกิจกรรมที่เราคัดมา</h2>
            <p style={{ fontSize: 16, color: "#dbe9f7" }}>เลือกกิจกรรมที่สนใจ คลิกเพื่อไปสนับสนุนได้โดยตรงบน Socialgiver</p>
          </div>
          <a className="pill pill-blue" href="https://www.socialgiver.com/en/give" target="_blank" rel="noopener noreferrer" style={{ alignSelf: "flex-start" }}>
            ดูกิจกรรมทั้งหมด ↗
          </a>
        </section>
        {activities.slice(0, 3).map((a, i) => (
          <ActivityCard key={a.id} a={a} big={i === 0} className={i === 0 ? "c8" : "c4"} />
        ))}
      </div>

      {/* BENTO 7: ข่าว + CTA */}
      <div className="section-head">
        <h2 style={{ fontSize: 36 }}>ข่าวสารและเรื่องราว</h2>
        <Link href="/news" className="link-arrow">
          ดูทั้งหมด →
        </Link>
      </div>
      <div className="bento">
        {news[0] && <NewsCard n={news[0]} big className="c6 r2" />}
        {news.slice(1, 3).map((n) => (
          <NewsCard key={n.slug} n={{ ...n, image: undefined }} className="c3" />
        ))}
        <section className="t c6 pad on-dark bg-purple flex-col center" style={{ padding: 32, gap: 14 }}>
          <h2 style={{ fontSize: 28 }}>อยากทำดีไปด้วยกันกับเรา?</h2>
          <p style={{ fontSize: 15, opacity: 0.92 }}>ชวนองค์กรมาเป็นพาร์ทเนอร์ เสนอโครงการให้ชุมชนของคุณ หรือสอบถามการร่วมสนับสนุน</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            <Link className="pill pill-white" href="/support" style={{ minHeight: 44 }}>
              ร่วมสนับสนุน
            </Link>
            <Link className="pill pill-ghost" href="/contact" style={{ minHeight: 44 }}>
              ติดต่อมูลนิธิ
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
