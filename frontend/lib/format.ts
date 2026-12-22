import type { CategoryKey, Project, ProjectStatus } from "./types";

const TH_MONTHS = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];

/** "2026-04-24" → "24 เม.ย. 2569" ; "2026-10" → "ต.ค. 2569" */
export function thaiDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y) return iso;
  const year = y + 543;
  if (!m) return String(year);
  const month = TH_MONTHS[m - 1];
  return d ? `${d} ${month} ${year}` : `${month} ${year}`;
}

export const baht = (n: number) => n.toLocaleString("th-TH");

/** 2281060 → "2.28" (ล้าน) */
export const millions = (n: number) => (Math.floor((n / 1_000_000) * 100) / 100).toFixed(2);

export const STATUS: Record<ProjectStatus, { label: string; short: string; bg: string; fg: string }> = {
  current: { label: "กำลังดำเนินการ", short: "กำลังทำ", bg: "#e6f4ec", fg: "#1a5632" },
  past: { label: "ที่ผ่านมา", short: "ที่ผ่านมา", bg: "#eef0f6", fg: "#374151" },
  planned: { label: "ที่ตั้งใจทำ", short: "ที่ตั้งใจทำ", bg: "#fff4d6", fg: "#7a5400" },
};

export const CATEGORY: Record<CategoryKey, { label: string; bg: string; fg: string; tint: string }> = {
  education: { label: "การศึกษา", bg: "#fff4d6", fg: "#7a5400", tint: "#fff6df" },
  environment: { label: "สิ่งแวดล้อม", bg: "#e6f4ec", fg: "#1a5632", tint: "#eaf6e4" },
  community: { label: "ชุมชนและการท่องเที่ยวยั่งยืน", bg: "#e6f6f9", fg: "#00557a", tint: "#e6f6f9" },
  culture: { label: "ศาสนาและวัฒนธรรม", bg: "#fbe8f2", fg: "#751d66", tint: "#fbe8f2" },
  health: { label: "สุขภาพ", bg: "#fdecee", fg: "#a00b23", tint: "#fdecee" },
};

export const CATEGORY_KEYS = Object.keys(CATEGORY) as CategoryKey[];
export const STATUS_KEYS: ProjectStatus[] = ["current", "past", "planned"];

export const projectDate = (p: Project) => p.dateLabel || thaiDate(p.date);

export function impactStats(projects: Project[]) {
  const past = projects.filter((p) => p.status === "past");
  const total = past.reduce((s, p) => s + (p.amount ?? 0), 0);
  const gifts = past.filter((p) => (p.amount ?? 0) > 0).length;
  const provinces = new Set(past.map((p) => p.province).filter(Boolean));
  const byCategory = CATEGORY_KEYS.map((key) => ({
    key,
    label: CATEGORY[key].label,
    amount: past.filter((p) => p.category === key).reduce((s, p) => s + (p.amount ?? 0), 0),
    count: past.filter((p) => p.category === key).length,
  }))
    .filter((c) => c.count > 0)
    .sort((a, b) => b.amount - a.amount);
  return { total, gifts, projects: past.length, provinces: [...provinces] as string[], byCategory };
}

export function stripHtml(html: string) {
  return html.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&#8217;/g, "’").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
}
