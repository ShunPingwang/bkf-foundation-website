import type { Activity } from "@/lib/types";
import Pic from "./Pic";

const tagColor: Record<string, [string, string]> = {
  การศึกษา: ["#e8f1fb", "#003e99"],
  สิ่งแวดล้อม: ["#e6f4ec", "#1a5632"],
  ช่วยเหลือฉุกเฉิน: ["#fdecee", "#a00b23"],
  สุขภาพ: ["#fdecee", "#a00b23"],
};
const tag = (c: string) => tagColor[c] ?? ["#eef0f6", "#374151"];

/** การ์ดกิจกรรม Socialgiver ทุกใบเปิดแท็บใหม่ไปหน้ากิจกรรมบน Socialgiver */
export function ActivityCard({ a, big, className }: { a: Activity; big?: boolean; className: string }) {
  const [bg, fg] = tag(a.category);
  return (
    <a className={`t ${className}`} href={a.url} target="_blank" rel="noopener noreferrer" style={{ display: "flex", minHeight: big ? 220 : undefined }}>
      {big && (
        <div className="side-media" style={{ width: "45%", background: "#dbe9f7" }}>
          {a.image ? <Pic image={a.image} sizes="300px" /> : <ActivityArt />}
        </div>
      )}
      <div className="flex-col" style={{ padding: big ? 28 : 26, gap: 8, justifyContent: big ? "center" : undefined, flexGrow: 1 }}>
        <span className="badge" style={{ background: bg, color: fg }}>
          {a.category}
        </span>
        <h3 style={{ fontSize: big ? 24 : 19, color: "var(--blue-primary)" }}>{a.title}</h3>
        <p style={{ fontSize: big ? 15 : 14, flexGrow: 1 }}>{a.description}</p>
        <span style={{ fontSize: 14, fontWeight: 600, color: "var(--blue-sky)" }}>
          ร่วมสนับสนุนที่ Socialgiver ↗<span className="skip"> (เปิดในแท็บใหม่)</span>
        </span>
      </div>
    </a>
  );
}

const ActivityArt = () => (
  <div className="photo" style={{ background: "linear-gradient(135deg,#003e99,#0075c9 60%,#6cc9da)", display: "flex", alignItems: "center", justifyContent: "center" }}>
    <svg width="38%" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,.8)" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7Z" />
    </svg>
  </div>
);
