import type { Metadata } from "next";
import Link from "next/link";
import { ActivityCard } from "@/components/Activities";
import PageHero from "@/components/PageHero";
import Pic from "@/components/Pic";
import { getSiteData } from "@/lib/data";

export const metadata: Metadata = { title: "ร่วมสนับสนุน" };

export default async function Support() {
  const { settings: s, activities, projects } = await getSiteData();
  const oneUsd = projects.find((p) => p.status === "current");

  return (
    <>
      <PageHero
        title="ร่วมสนับสนุน"
        intro="ร่วมส่งต่อความช่วยเหลือกับมูลนิธิได้ 3 ทาง เลือกทางที่สะดวกที่สุดสำหรับคุณ"
        crumbs={[{ href: "/support", label: "ร่วมสนับสนุน" }]}
      />

      {/* 3 ช่องทาง */}
      <div className="bento section">
        {[
          { n: "01", t: "เข้าพักกับโรงแรมในเครือ", d: "ร่วมบริจาค 1 USD ต่อการเข้าพัก หรือหยอดเหรียญที่เหลือจากการเดินทาง", h: "#stay", bg: "bg-pink" },
          { n: "02", t: "ร่วมกิจกรรมผ่าน Socialgiver", d: "เลือกกิจกรรมเพื่อสังคมที่เราคัดมา แล้วสนับสนุนได้โดยตรงบน Socialgiver", h: "#socialgiver", bg: "bg-aqua" },
          { n: "03", t: "เป็นพาร์ทเนอร์กับมูลนิธิ", d: "องค์กรหรือชุมชนที่อยากทำโครงการร่วมกัน หรือเสนอโครงการให้พื้นที่ของคุณ", h: "#partner", bg: "bg-sand" },
        ].map((c) => (
          <a key={c.n} href={c.h} className={`t c4 pad flex-col ${c.bg}`} style={{ gap: 10, minHeight: 220 }}>
            <span className="row-num" style={{ color: "var(--kata-purple)" }}>
              {c.n}
            </span>
            <h2 style={{ fontSize: 24 }}>{c.t}</h2>
            <p style={{ fontSize: 15, flexGrow: 1 }}>{c.d}</p>
            <span className="link-arrow">ดูรายละเอียด ↓</span>
          </a>
        ))}
      </div>

      {/* 1: เข้าพัก */}
      <div className="section-head" id="stay" style={{ scrollMarginTop: 90 }}>
        <h2 className="h-section">ทุกการพักผ่อน คือการให้</h2>
      </div>
      <div className="bento">
        <section className="t c7 pad-lg on-dark bg-purple flex-col center" style={{ gap: 16 }}>
          <span style={{ fontWeight: 600, opacity: 0.9 }}>Donation $1 for Sustainability</span>
          <h3 style={{ fontSize: 30 }}>1 USD ต่อการเข้าพัก ส่งต่อสู่ 4 พันธกิจของมูลนิธิ</h3>
          <ol style={{ margin: 0, paddingLeft: "1.2em", display: "flex", flexDirection: "column", gap: 8, fontSize: 16 }}>
            <li>แจ้งพนักงานต้อนรับว่ายินดีร่วมบริจาค เมื่อเช็กอินหรือจองห้องพัก</li>
            <li>โรงแรมเพิ่ม 1 USD ในค่าห้อง และนำส่งเข้าบัญชีมูลนิธิ</li>
            <li>มีเหรียญเหลือจากการเดินทาง? หยอดในกระเป๋า “Got leftover coins? Let them do some good.” ที่ล็อบบี้</li>
          </ol>
          {oneUsd && (
            <Link className="pill pill-white" href={`/projects/${oneUsd.slug}`} style={{ alignSelf: "flex-start" }}>
              อ่านเกี่ยวกับโครงการ
            </Link>
          )}
        </section>
        <div className="t c5 r2" style={{ minHeight: 420, background: "#f4e3ef" }}>
          <Pic image={oneUsd?.image} sizes="40vw" />
        </div>
        <div className="t c7 pad flex-col" style={{ gap: 12 }}>
          <span className="eyebrow">{s.hotels.length} โรงแรมที่ร่วมโครงการ</span>
          <div className="chips">
            {s.hotels.map((h) => (
              <span key={h} className="chip" style={{ fontSize: 15 }}>
                {h}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* 2: Socialgiver */}
      <div className="section-head" id="socialgiver" style={{ scrollMarginTop: 90 }}>
        <h2 className="h-section sg-title">
          Kata Group ×{" "}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/socialgiver-logo.png" alt="Socialgiver" width={1002} height={140} />
        </h2>
        <a href="https://www.socialgiver.com/en/give" target="_blank" rel="noopener noreferrer" className="link-arrow" style={{ color: "var(--blue-sky)" }}>
          ดูกิจกรรมทั้งหมดที่ Socialgiver ↗
        </a>
      </div>
      <div className="bento">
        <section className={`t c4 ${activities.length > 3 ? "r3" : "r2"} pad on-dark bg-blue flex-col`} style={{ padding: 36, gap: 16 }}>
          <span style={{ fontSize: 14, fontWeight: 600, color: "var(--accent-aqua)" }}>วิธีร่วมสนับสนุน</span>
          <h3 style={{ fontSize: 28 }}>3 ขั้นตอน ทำดีได้ในไม่กี่นาที</h3>
          <ol style={{ margin: 0, paddingLeft: "1.2em", display: "flex", flexDirection: "column", gap: 10, color: "#dbe9f7" }}>
            <li>เลือกกิจกรรมที่สนใจจากรายการที่เราคัดมา</li>
            <li>คลิกการ์ด ระบบจะเปิดหน้ากิจกรรมนั้นบน Socialgiver</li>
            <li>สนับสนุนกิจกรรมได้โดยตรงที่ Socialgiver</li>
          </ol>
          <p style={{ fontSize: 14, color: "#dbe9f7", marginTop: "auto" }}>
            Socialgiver เป็นแพลตฟอร์มที่รวมกิจกรรมเพื่อสังคมจากองค์กรทั่วประเทศ เงินสนับสนุนส่งถึงองค์กรเจ้าของกิจกรรมโดยตรง
          </p>
        </section>
        {activities.map((a, i) => (
          <ActivityCard key={a.id} a={a} big={i === 0} className={i === 0 || i === 3 ? "c8" : "c4"} />
        ))}
      </div>

      {/* 3: พาร์ทเนอร์ */}
      <div className="bento section" id="partner" style={{ scrollMarginTop: 90 }}>
        <section className="t c8 pad-lg on-dark bg-plum flex-col center" style={{ gap: 14, minHeight: 260 }}>
          <div className="pattern" />
          <div className="over flex-col" style={{ gap: 14 }}>
            <h2 style={{ fontSize: 34 }}>อยากทำโครงการร่วมกับมูลนิธิ?</h2>
            <p style={{ fontSize: 17, opacity: 0.92, maxWidth: "56ch" }}>
              เรายินดีร่วมมือกับองค์กรการกุศล โรงเรียน ชุมชน และภาคธุรกิจ ที่ทำงานด้านการศึกษา สิ่งแวดล้อม สุขภาพ และวัฒนธรรมในภูเก็ต
            </p>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <Link className="pill pill-white" href="/contact?topic=partner">
                ติดต่อเป็นพาร์ทเนอร์
              </Link>
              <Link className="pill pill-ghost" href="/contact?topic=proposal">
                เสนอโครงการ
              </Link>
            </div>
          </div>
        </section>
        <div className="t c4 pad flex-col" style={{ gap: 8 }}>
          <span className="eyebrow">ติดต่อมูลนิธิโดยตรง</span>
          <p style={{ fontSize: 15 }}>{s.contact.address}</p>
          <p style={{ fontSize: 22, fontWeight: 600, color: "var(--kata-plum)" }}>
            <a href={`tel:${s.contact.phone.replace(/\s/g, "")}`}>{s.contact.phone}</a>
          </p>
          {s.contact.email && <a href={`mailto:${s.contact.email}`}>{s.contact.email}</a>}
        </div>
      </div>
    </>
  );
}
