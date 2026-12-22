import { NextResponse } from "next/server";

/** รับฟอร์มติดต่อ แล้วส่งต่อไปเก็บใน WordPress (bkf/v1/contact) ซึ่งจะอีเมลแจ้งผู้ดูแลด้วย */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as Record<string, string> | null;
  if (!body) return NextResponse.json({ error: "ข้อมูลไม่ถูกต้อง" }, { status: 400 });
  if (body.website) return NextResponse.json({ ok: true }); // บอท
  const name = (body.name ?? "").trim();
  const email = (body.email ?? "").trim();
  const message = (body.message ?? "").trim();
  if (!name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || message.length < 5) {
    return NextResponse.json({ error: "กรุณากรอกชื่อ อีเมล และข้อความให้ครบ" }, { status: 400 });
  }
  if (message.length > 5000) return NextResponse.json({ error: "ข้อความยาวเกินไป" }, { status: 400 });

  const wp = process.env.WORDPRESS_URL?.replace(/\/$/, "");
  if (!wp) return NextResponse.json({ error: "ระบบรับข้อความยังไม่เปิดใช้งาน กรุณาโทรหามูลนิธิโดยตรง" }, { status: 503 });

  const res = await fetch(`${wp}/wp-json/bkf/v1/contact`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-BKF-Secret": process.env.CONTACT_SECRET ?? "" },
    body: JSON.stringify({
      topic: body.topic ?? "general",
      name,
      org: body.org ?? "",
      email,
      phone: body.phone ?? "",
      message,
    }),
  }).catch(() => null);
  if (!res?.ok) return NextResponse.json({ error: "ส่งไม่สำเร็จ กรุณาลองใหม่อีกครั้ง" }, { status: 502 });
  return NextResponse.json({ ok: true });
}
