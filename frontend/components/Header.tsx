"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

export const NAV = [
  { href: "/about", label: "เกี่ยวกับมูลนิธิ" },
  { href: "/projects", label: "โครงการ" },
  { href: "/projects#impact", label: "ผลลัพธ์" },
  { href: "/support", label: "ร่วมสนับสนุน" },
  { href: "/news", label: "ข่าวสาร" },
  { href: "/contact", label: "ติดต่อเรา" },
];

export default function Header({ name }: { name: string }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  return (
    <header className="site-header">
      <div className="wrap bar">
        <Link href="/" className="brand" aria-label={`${name} หน้าแรก`}>
          <Image src="/images/bkf-logo-color.svg" alt="" width={116} height={44} priority unoptimized />
          <span>มูลนิธิบียอนด์กะตะกรุ๊ป</span>
        </Link>
        <button
          className="menu-btn"
          aria-expanded={open}
          aria-controls="main-nav"
          aria-label={open ? "ปิดเมนู" : "เปิดเมนู"}
          onClick={() => setOpen((o) => !o)}
        >
          <span className="burger" data-open={open} aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
        </button>
        <nav id="main-nav" className="nav" data-open={open} aria-label="เมนูหลัก">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} aria-current={!n.href.includes("#") && path.startsWith(n.href) ? "page" : undefined}>
              {n.label}
            </Link>
          ))}
          <a className="nav-hotels" href="https://www.beyondresort.com/" target="_blank" rel="noopener noreferrer">
            ดูโรงแรมของเรา <span className="ext" aria-hidden="true">↗</span>
          </a>
        </nav>
        <div className="header-cta">
          <Link className="pill pill-primary" href="/support" style={{ minHeight: 44 }}>
            ร่วมทำดีกับเรา
          </Link>
          <a className="sub-link" href="https://www.beyondresort.com/" target="_blank" rel="noopener noreferrer">
            ดูโรงแรมของเรา <span className="ext" aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </header>
  );
}
