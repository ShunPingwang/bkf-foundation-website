import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

/**
 * WordPress เรียก endpoint นี้ทุกครั้งที่บันทึก/ลบเนื้อหา (ดู backend/wp-content/mu-plugins/bkf-headless.php)
 * POST /api/revalidate  header: x-revalidate-secret
 */
export async function POST(req: Request) {
  const secret = req.headers.get("x-revalidate-secret");
  if (!process.env.REVALIDATE_SECRET || secret !== process.env.REVALIDATE_SECRET) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true, revalidated: Date.now() });
}
