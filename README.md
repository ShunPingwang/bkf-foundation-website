# เว็บไซต์มูลนิธิบียอนด์กะตะกรุ๊ป (Beyond Kata Group Foundation)

ดีไซน์ Bento Grid ตาม BEYOND × Kata Group Design System (ฟอนต์ Anuphan, ม่วง Kata #8E0B7A นำ, ฟ้า Beyond #003E99 เฉพาะส่วน Socialgiver)

```
bkf-website/
├── frontend/   Next.js 16 (App Router, TypeScript) → host แยก เช่น Vercel
└── backend/    WordPress 6 แบบ Headless (Docker) → host แยก เช่น Railway / VPS
```

## หน้าเว็บ

| URL | หน้า |
|---|---|
| `/` | หน้าแรก (Bento): Hero, สิ่งที่เรายึดมั่น 4 พันธกิจ, ผลลัพธ์, โครงการ 3 สถานะ, ร่วมให้ผ่านการเข้าพัก, Socialgiver, ข่าว |
| `/about` | เกี่ยวกับมูลนิธิ: เรื่องราวการก่อตั้ง, วัตถุประสงค์ 5 ข้อ, เป้าหมาย (แสดงเมื่อกรอก), 4 พันธกิจ, ข้อมูลทางการ |
| `/about/board` | คณะกรรมการมูลนิธิ 8 ท่าน (ไม่แสดงยอดบริจาครายคน) |
| `/projects` | โครงการทั้งหมด กรองตามสถานะ/หมวด + ผลลัพธ์ (`/projects#impact`, `/impact` redirect มาที่นี่) |
| `/projects/[slug]` | รายละเอียดโครงการ (เทมเพลตเดียว) |
| `/support` | ร่วมสนับสนุน 3 ช่องทาง: เข้าพัก 1 USD / Socialgiver (link out) / พาร์ทเนอร์ |
| `/news`, `/news/[slug]` | ข่าวสารและเรื่องราว |
| `/contact` | ติดต่อเรา + ฟอร์ม (บันทึกลง WordPress และอีเมลแจ้ง) |
| `/privacy`, `/sitemap.xml`, `/robots.txt`, 404 | หน้าเสริม |

## ข้อมูลไหลอย่างไร

```
ผู้ดูแลแก้เนื้อหาใน WordPress ──save──▶ POST {frontend}/api/revalidate ──▶ Next.js ล้าง cache
Next.js ──GET /wp-json/bkf/v1/{settings,projects,news,activities,board}──▶ WordPress
ฟอร์มติดต่อ ──▶ {frontend}/api/contact ──▶ POST /wp-json/bkf/v1/contact (มีรหัสลับ) ──▶ เก็บ + อีเมล
```

- ไม่ตั้ง `WORDPRESS_URL` = ใช้ข้อมูลตั้งต้นใน `frontend/lib/seed.ts` (ดูตัวอย่างได้ทันที)
- ข้อมูลตั้งต้นมาจากเอกสารมูลนิธิ (ใบสำคัญจดทะเบียน, ข้อบังคับ, รายงานการประชุม, บัญชี มิ.ย. 2568 – ธ.ค. 2569)
- ตัวเลขผลลัพธ์คำนวณอัตโนมัติจากยอดเงินของโครงการ "ที่ผ่านมา"

## รันในเครื่อง

```bash
# 1) WordPress
cd backend && cp .env.example .env && docker compose up -d --build
docker compose exec wordpress wp core install --url=http://localhost:8080 --title="มูลนิธิบียอนด์กะตะกรุ๊ป" \
  --admin_user=admin --admin_password='ตั้งรหัสเอง' --admin_email=you@example.org --skip-email --allow-root
docker compose exec wordpress wp eval-file /usr/src/bkf-seed/seed.php --allow-root   # นำเข้าข้อมูลตั้งต้น

# 2) Next.js
cd ../frontend && cp .env.example .env.local   # ตั้ง WORDPRESS_URL=http://localhost:8080
npm install && npm run dev                      # http://localhost:3000
```

แก้ `frontend/lib/seed.ts` แล้วอยากส่งเข้า WordPress ใหม่: `npm run export-seed` แล้ว build image ใหม่

## ผู้ดูแลเนื้อหาใช้เมนูไหนใน WordPress

- **ตั้งค่าเว็บมูลนิธิ**: ข้อความ Hero, เรื่องราวการก่อตั้ง, เป้าหมาย, สารจากประธาน, วัตถุประสงค์, พันธกิจ, รายชื่อโรงแรม, ที่อยู่, โซเชียล, เอกสารดาวน์โหลด
- **โครงการ**: ชื่อ, เนื้อหา, สรุป (Excerpt), รูปหน้าปก + ช่อง "ข้อมูลสำหรับเว็บมูลนิธิ" (สถานะ, หมวด, วันที่, ผู้รับ, จังหวัด, ยอดเงิน, ผลลัพธ์, รูปเพิ่มเติม)
- **เรื่อง (Posts)**: ข่าวสาร หมวดหมู่แรกใช้เป็นประเภทข่าว
- **กิจกรรม Socialgiver**: ชื่อ, คำอธิบาย (Excerpt), ลิงก์, หมวด, ลำดับ
- **คณะกรรมการ**: ชื่อ, ตำแหน่ง, ลำดับ, รูป, ติ๊กประธาน
- **ข้อความติดต่อ**: ข้อความจากฟอร์มบนเว็บ

การ deploy ดูที่ [DEPLOY.md](DEPLOY.md)
