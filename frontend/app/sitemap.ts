import type { MetadataRoute } from "next";
import { getNews, getProjects } from "@/lib/data";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.SITE_URL || "http://localhost:3000";
  const pages = ["", "/about", "/about/board", "/projects", "/support", "/news", "/contact", "/privacy"].map((p) => ({ url: `${base}${p}` }));
  const projects = (await getProjects()).map((p) => ({ url: `${base}/projects/${p.slug}` }));
  const news = (await getNews()).map((n) => ({ url: `${base}/news/${n.slug}`, lastModified: n.date }));
  return [...pages, ...projects, ...news];
}
