// สร้าง backend/seed/seed.json จาก lib/seed.ts และ copy รูปไปให้ WordPress นำเข้า
// ใช้: npm run export-seed   (Node 22.18+ อ่านไฟล์ .ts ได้เอง)
import { cpSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as seed from "../lib/seed.ts";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const out = join(root, "..", "backend", "seed");
mkdirSync(join(out, "images"), { recursive: true });
const { settings, projects, news, activities, board } = seed;
writeFileSync(join(out, "seed.json"), JSON.stringify({ settings, projects, news, activities, board }, null, 2));
cpSync(join(root, "public", "images"), join(out, "images"), { recursive: true });
console.log(`seed.json: ${projects.length} projects, ${news.length} news, ${activities.length} activities, ${board.length} board → ${out}`);
