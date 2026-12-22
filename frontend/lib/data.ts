import "server-only";
import { cache } from "react";
import * as seed from "./seed";
import type { Activity, BoardMember, NewsItem, Project, SiteData, SiteSettings } from "./types";

/**
 * ชั้นข้อมูลของเว็บ
 * - ถ้าตั้ง WORDPRESS_URL: ดึงจาก WordPress (plugin bkf-headless) ผ่าน REST API /wp-json/bkf/v1/*
 * - ถ้าไม่ตั้ง: ใช้ข้อมูลตั้งต้นใน lib/seed.ts
 * ข้อมูลถูก cache ด้วย ISR และล้าง cache ทันทีเมื่อ WordPress เรียก /api/revalidate
 */
const WP = process.env.WORDPRESS_URL?.replace(/\/$/, "");
const REVALIDATE = Number(process.env.WP_REVALIDATE_SECONDS ?? 300);

async function wp<T>(path: string): Promise<T> {
  const res = await fetch(`${WP}/wp-json/bkf/v1/${path}`, {
    next: { revalidate: REVALIDATE, tags: ["wordpress", `wp:${path.split("?")[0]}`] },
    headers: { Accept: "application/json" },
  });
  if (!res.ok) throw new Error(`WordPress ${path} → ${res.status}`);
  return res.json() as Promise<T>;
}

export const getSiteData = cache(async (): Promise<SiteData> => {
  if (!WP) {
    return { settings: seed.settings, projects: seed.projects, news: seed.news, activities: seed.activities, board: seed.board, source: "seed" };
  }
  const [settings, projects, news, activities, board] = await Promise.all([
    wp<Partial<SiteSettings>>("settings"),
    wp<Project[]>("projects"),
    wp<NewsItem[]>("news"),
    wp<Activity[]>("activities"),
    wp<BoardMember[]>("board"),
  ]);
  // ช่องที่ยังว่างใน WordPress ใช้ค่าตั้งต้น เพื่อไม่ให้หน้าเว็บโหว่
  const merged: SiteSettings = { ...seed.settings };
  for (const [k, v] of Object.entries(settings) as [keyof SiteSettings, unknown][]) {
    const empty = v == null || v === "" || (Array.isArray(v) && v.length === 0);
    if (!empty) (merged as unknown as Record<string, unknown>)[k] = v;
  }
  return { settings: merged, projects, news, activities, board, source: "wordpress" };
});

const byDateDesc = <T extends { date: string }>(a: T, b: T) => b.date.localeCompare(a.date);

const STATUS_ORDER = { current: 0, past: 1, planned: 2 } as const;

/** เรียง: กำลังทำ → ที่ผ่านมา (ใหม่ไปเก่า) → ที่ตั้งใจทำ */
export async function getProjects() {
  return [...(await getSiteData()).projects].sort((a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status] || byDateDesc(a, b));
}
export async function getProject(slug: string) {
  return (await getSiteData()).projects.find((p) => p.slug === slug);
}
export async function getNews() {
  return [...(await getSiteData()).news].sort(byDateDesc);
}
export async function getNewsItem(slug: string) {
  return (await getSiteData()).news.find((n) => n.slug === slug);
}
export async function getSettings() {
  return (await getSiteData()).settings;
}
