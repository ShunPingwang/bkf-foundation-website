import Image from "next/image";
import Link from "next/link";
import type { SiteSettings } from "@/lib/types";
import { MailIcon, PhoneIcon } from "./icons";

export default function Footer({ s }: { s: SiteSettings }) {
  const year = new Date().getFullYear() + 543;
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-grid">
          <div className="footer-col">
            <div className="footer-logo">
              <Image src="/images/bkf-logo-white.svg" alt={s.nameTh} width={168} height={64} unoptimized />
            </div>
            <p>
              <strong>{s.nameTh}</strong>
              <br />
              {s.nameEn} ({s.shortName})
            </p>
            <p>{s.contact.address}</p>
            <div className="footer-contact">
              <a href={`tel:${s.contact.phone.replace(/\s/g, "")}`} aria-label={`โทร ${s.contact.phone}`}>
                <span className="ico"><PhoneIcon /></span>
                {s.contact.phone}
              </a>
              {s.contact.email && (
                <a href={`mailto:${s.contact.email}`} aria-label={`อีเมล ${s.contact.email}`}>
                  <span className="ico"><MailIcon /></span>
                  {s.contact.email}
                </a>
              )}
            </div>
          </div>
          <div className="footer-col">
            <strong>มูลนิธิ</strong>
            <Link href="/about">เกี่ยวกับมูลนิธิ</Link>
            <Link href="/about#objectives">วัตถุประสงค์</Link>
            <Link href="/about/board">คณะกรรมการมูลนิธิ</Link>
            <Link href="/about#official">ข้อมูลทางการ</Link>
          </div>
          <div className="footer-col">
            <strong>โครงการ</strong>
            <Link href="/projects?status=current">กำลังดำเนินการ</Link>
            <Link href="/projects?status=past">ที่ผ่านมา + ผลลัพธ์</Link>
            <Link href="/projects?status=planned">ที่ตั้งใจทำ</Link>
            <Link href="/news">ข่าวสารและเรื่องราว</Link>
          </div>
          <div className="footer-col">
            <strong>ร่วมสนับสนุน</strong>
            <Link href="/support#stay">เข้าพักกับโรงแรมในเครือ</Link>
            <Link href="/support#socialgiver">Kata Group × Socialgiver</Link>
            <Link href="/contact?topic=partner">เป็นพาร์ทเนอร์</Link>
            <a className="sub-link" href="https://www.beyondresort.com/" target="_blank" rel="noopener noreferrer">
              ดูโรงแรมของเรา <span className="ext" aria-hidden="true">↗</span>
            </a>
            {s.social.map((x) => (
              <a key={x.url} href={x.url} target="_blank" rel="noopener noreferrer">
                {x.label}
              </a>
            ))}
          </div>
        </div>
        <div className="footer-bottom">
          <span>
            © {year} {s.nameTh} · ทะเบียนเลขที่ {s.registration.number}
          </span>
          <span>
            <Link href="/privacy">นโยบายความเป็นส่วนตัว</Link> · <Link href="/sitemap.xml">แผนผังเว็บไซต์</Link>
          </span>
        </div>
      </div>
    </footer>
  );
}
