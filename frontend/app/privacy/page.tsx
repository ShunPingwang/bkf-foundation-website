import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import { getSettings } from "@/lib/data";

export const metadata: Metadata = { title: "นโยบายความเป็นส่วนตัว" };

export default async function Privacy() {
  const s = await getSettings();
  return (
    <>
      <PageHero title="นโยบายความเป็นส่วนตัว" crumbs={[{ href: "/privacy", label: "นโยบายความเป็นส่วนตัว" }]} />
      <article className="t pad-lg section">
        <div className="prose">
          <p>
            {s.nameTh} (“มูลนิธิ”) เคารพความเป็นส่วนตัวของผู้ใช้เว็บไซต์ และเก็บข้อมูลส่วนบุคคลเท่าที่จำเป็นตามพระราชบัญญัติคุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562
          </p>
          <h2>ข้อมูลที่เราเก็บ</h2>
          <p>เมื่อคุณส่งแบบฟอร์มติดต่อ เราเก็บชื่อ องค์กร อีเมล เบอร์โทร และข้อความที่คุณกรอก เพื่อใช้ติดต่อกลับและตอบคำถามของคุณเท่านั้น</p>
          <h2>การเปิดเผยข้อมูล</h2>
          <p>มูลนิธิไม่ขายหรือเปิดเผยข้อมูลของคุณให้บุคคลอื่น เว้นแต่กฎหมายกำหนด ลิงก์ไปยัง Socialgiver และเว็บไซต์อื่นอยู่ภายใต้นโยบายของเว็บไซต์นั้น</p>
          <h2>สิทธิของคุณ</h2>
          <p>คุณขอดู แก้ไข หรือลบข้อมูลของคุณได้ โดยติดต่อมูลนิธิที่ {s.contact.address} โทร {s.contact.phone}</p>
        </div>
      </article>
    </>
  );
}
