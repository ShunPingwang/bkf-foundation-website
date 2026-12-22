import type { Metadata } from "next";
import ContactForm from "@/components/ContactForm";
import PageHero from "@/components/PageHero";
import { getSettings } from "@/lib/data";

export const metadata: Metadata = { title: "ติดต่อเรา" };

export default async function Contact({ searchParams }: { searchParams: Promise<{ topic?: string }> }) {
  const s = await getSettings();
  const { topic } = await searchParams;
  return (
    <>
      <PageHero title="ติดต่อเรา" intro="สอบถาม เสนอโครงการ หรืออยากร่วมงานกับมูลนิธิ ส่งข้อความถึงเราได้เลย" crumbs={[{ href: "/contact", label: "ติดต่อเรา" }]} />
      <div className="bento section">
        <section className="t c7 pad-lg">
          <h2 style={{ fontSize: 28, marginBottom: 20 }}>ส่งข้อความถึงมูลนิธิ</h2>
          <ContactForm topic={topic} />
        </section>
        <div className="c5 stack">
          <div className="t pad flex-col" style={{ gap: 10 }}>
            <span className="eyebrow">ที่อยู่</span>
            <p style={{ fontSize: 17 }}>{s.nameTh}</p>
            <p>{s.contact.address}</p>
            <a className="link-arrow" href={s.contact.mapUrl} target="_blank" rel="noopener noreferrer">
              เปิดใน Google Maps ↗
            </a>
          </div>
          <div className="t pad flex-col bg-pink" style={{ gap: 6 }}>
            <span className="eyebrow">โทรศัพท์</span>
            <a href={`tel:${s.contact.phone.replace(/\s/g, "")}`} style={{ fontSize: 28, fontWeight: 600, color: "var(--kata-plum)" }}>
              {s.contact.phone}
            </a>
            {s.contact.email && (
              <>
                <span className="eyebrow" style={{ marginTop: 10 }}>
                  อีเมล
                </span>
                <a href={`mailto:${s.contact.email}`} style={{ fontSize: 18 }}>
                  {s.contact.email}
                </a>
              </>
            )}
          </div>
          {s.social.length > 0 && (
            <div className="t pad flex-col" style={{ gap: 8 }}>
              <span className="eyebrow">ติดตามเรา</span>
              <div className="chips">
                {s.social.map((x) => (
                  <a key={x.url} className="chip" href={x.url} target="_blank" rel="noopener noreferrer">
                    {x.label}
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
