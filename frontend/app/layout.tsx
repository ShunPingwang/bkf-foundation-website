import type { Metadata } from "next";
import localFont from "next/font/local";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { getSettings } from "@/lib/data";
import "./globals.css";

const anuphan = localFont({
  src: "./fonts/Anuphan-Variable.ttf",
  weight: "100 700",
  variable: "--font-anuphan",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return {
    metadataBase: new URL(process.env.SITE_URL || "http://localhost:3000"),
    title: { default: `${s.nameTh} | ${s.nameEn}`, template: `%s | ${s.nameTh}` },
    description: s.heroSubtitle,
    openGraph: { siteName: s.nameTh, locale: "th_TH", type: "website", images: s.heroImage ? [s.heroImage.src] : [] },
    icons: { icon: "/images/bkf-logo.png" },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings();
  return (
    <html lang="th" className={anuphan.variable}>
      <body>
        <a className="skip" href="#main">
          ข้ามไปเนื้อหาหลัก
        </a>
        <Header name={s.nameTh} />
        <main id="main" className="wrap">
          {children}
        </main>
        <Footer s={s} />
      </body>
    </html>
  );
}
