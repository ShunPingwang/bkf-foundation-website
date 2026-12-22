import Link from "next/link";

export default function NotFound() {
  return (
    <div className="bento" style={{ marginTop: 24 }}>
      <section className="t c12 pad-lg on-dark bg-plum flex-col" style={{ minHeight: 360, justifyContent: "center", gap: 18 }}>
        <div className="pattern" />
        <div className="over flex-col" style={{ gap: 16 }}>
          <span style={{ fontSize: 14, fontWeight: 600, opacity: 0.85 }}>404</span>
          <h1 className="h-display">ไม่พบหน้าที่คุณหา</h1>
          <p style={{ fontSize: 17, opacity: 0.9 }}>หน้านี้อาจถูกย้ายหรือไม่มีอยู่แล้ว ลองเริ่มจากหน้าแรกหรือดูโครงการของเรา</p>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <Link className="pill pill-white" href="/">
              กลับหน้าแรก
            </Link>
            <Link className="pill pill-ghost" href="/projects">
              ดูโครงการ
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
