"use client";
import { useState } from "react";

export const TOPICS = [
  { v: "general", l: "สอบถามทั่วไป" },
  { v: "partner", l: "อยากเป็นพาร์ทเนอร์" },
  { v: "proposal", l: "เสนอโครงการ" },
  { v: "volunteer", l: "อยากเป็นอาสาสมัคร" },
];

export default function ContactForm({ topic }: { topic?: string }) {
  const [state, setState] = useState<"idle" | "sending" | "ok" | "err">("idle");
  const [msg, setMsg] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("sending");
    const data = Object.fromEntries(new FormData(e.currentTarget));
    const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }).catch(() => null);
    const json = res ? await res.json().catch(() => ({})) : {};
    if (res?.ok) {
      setState("ok");
      setMsg("ได้รับข้อความแล้ว ทีมมูลนิธิจะติดต่อกลับโดยเร็ว");
      (e.target as HTMLFormElement).reset();
    } else {
      setState("err");
      setMsg(json.error ?? "ส่งไม่สำเร็จ กรุณาลองใหม่ หรือโทรหามูลนิธิโดยตรง");
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex-col" style={{ gap: 16 }}>
      <div className="field">
        <label htmlFor="topic">หัวข้อ</label>
        <select id="topic" name="topic" defaultValue={TOPICS.some((t) => t.v === topic) ? topic : "general"}>
          {TOPICS.map((t) => (
            <option key={t.v} value={t.v}>
              {t.l}
            </option>
          ))}
        </select>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 }}>
        <div className="field">
          <label htmlFor="name">ชื่อ-นามสกุล</label>
          <input id="name" name="name" required autoComplete="name" />
        </div>
        <div className="field">
          <label htmlFor="org">องค์กร (ถ้ามี)</label>
          <input id="org" name="org" autoComplete="organization" />
        </div>
        <div className="field">
          <label htmlFor="email">อีเมล</label>
          <input id="email" name="email" type="email" required autoComplete="email" />
        </div>
        <div className="field">
          <label htmlFor="phone">เบอร์โทร</label>
          <input id="phone" name="phone" type="tel" autoComplete="tel" />
        </div>
      </div>
      <div className="field">
        <label htmlFor="message">ข้อความ</label>
        <textarea id="message" name="message" required />
      </div>
      {/* กันบอท: ช่องนี้ต้องว่าง */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: -9999 }} />
      <label style={{ display: "flex", gap: 10, fontSize: 14, alignItems: "flex-start" }}>
        <input type="checkbox" name="consent" required style={{ marginTop: 5 }} />
        <span>
          ยินยอมให้มูลนิธิเก็บข้อมูลนี้เพื่อติดต่อกลับ ตาม<a href="/privacy">นโยบายความเป็นส่วนตัว</a>
        </span>
      </label>
      {msg && (
        <p className={`form-note ${state === "ok" ? "ok" : "err"}`} role="status">
          {msg}
        </p>
      )}
      <button className="pill pill-primary" type="submit" disabled={state === "sending"} style={{ alignSelf: "flex-start" }}>
        {state === "sending" ? "กำลังส่ง…" : "ส่งข้อความ"}
      </button>
    </form>
  );
}
