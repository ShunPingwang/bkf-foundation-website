# Deploy: ทั้งหมดบน Railway (ใช้อยู่ตอนนี้)

Project Railway หนึ่งตัว มี 3 service แยกกัน
```
web        ──▶ Next.js (Root Directory = frontend)
wordpress  ──▶ WordPress (Root Directory = backend, Volume ที่ /var/www/html)
MySQL      ──▶ ฐานข้อมูลของ WordPress
```
- ถ้าตั้งตัวแปร `BKF_ADMIN_PASSWORD` ไว้ที่ service wordpress ตัว container จะติดตั้ง WordPress และนำเข้าข้อมูลมูลนิธิให้เองตอนเปิดครั้งแรก (ดู `backend/bkf-start.sh`) ผู้ใช้ admin คือ `BKF_ADMIN_USER` (ค่าเริ่มต้น `bkfadmin`)
- service web ตั้ง `WORDPRESS_URL`, `SITE_URL`, `REVALIDATE_SECRET`, `CONTACT_SECRET` (สองตัวหลังต้องตรงกับ `BKF_REVALIDATE_SECRET` และ `BKF_CONTACT_SECRET` ฝั่ง wordpress)
- ตอนแรกใช้โดเมนชั่วคราว `*.up.railway.app` เมื่อมีโดเมนจริงให้เพิ่ม Custom Domain แล้วแก้ `SITE_URL`, `WORDPRESS_URL`, `BKF_FRONTEND_URL` และ WordPress Settings → General ให้ตรงกัน

---

# Deploy: Frontend และ Backend แยก host

```
www.โดเมนมูลนิธิ  ──▶ Next.js (Vercel)
cms.โดเมนมูลนิธิ  ──▶ WordPress + MySQL (Railway หรือ VPS ใดก็ได้ที่รัน Docker)
```

## 1. Backend: WordPress

### ทางเลือก A: Railway (แนะนำ ตั้งค่าน้อย)
1. สร้าง Project ใหม่ เพิ่ม **MySQL** service
2. เพิ่ม service จาก GitHub repo นี้ ตั้ง **Root Directory = `backend`** (Railway จะ build จาก `Dockerfile`)
3. เพิ่ม **Volume** ที่ service WordPress mount ไว้ที่ `/var/www/html` (เก็บรูปที่อัปโหลดและไฟล์ WordPress)
4. ตั้ง Variables ของ service WordPress
   ```
   WORDPRESS_DB_HOST=${{MySQL.MYSQLHOST}}:${{MySQL.MYSQLPORT}}
   WORDPRESS_DB_USER=${{MySQL.MYSQLUSER}}
   WORDPRESS_DB_PASSWORD=${{MySQL.MYSQLPASSWORD}}
   WORDPRESS_DB_NAME=${{MySQL.MYSQLDATABASE}}
   BKF_FRONTEND_URL=https://www.โดเมนมูลนิธิ
   BKF_REVALIDATE_SECRET=<สุ่มรหัสยาว ๆ>
   BKF_CONTACT_SECRET=<สุ่มรหัสยาว ๆ อีกชุด>
   BKF_CONTACT_EMAIL=<อีเมลที่รับข้อความจากฟอร์ม>
   WORDPRESS_CONFIG_EXTRA=define('BKF_FRONTEND_URL', getenv('BKF_FRONTEND_URL')); define('BKF_REVALIDATE_SECRET', getenv('BKF_REVALIDATE_SECRET')); define('BKF_CONTACT_SECRET', getenv('BKF_CONTACT_SECRET')); define('BKF_CONTACT_EMAIL', getenv('BKF_CONTACT_EMAIL')); define('FORCE_SSL_ADMIN', true); if (isset($_SERVER['HTTP_X_FORWARDED_PROTO']) && $_SERVER['HTTP_X_FORWARDED_PROTO'] === 'https') $_SERVER['HTTPS'] = 'on';
   ```
5. ผูกโดเมน `cms.โดเมนมูลนิธิ` แล้วเปิด `https://cms.โดเมนมูลนิธิ/wp-admin` เพื่อติดตั้ง หรือใช้ WP-CLI ผ่าน Railway shell:
   ```
   wp core install --url=https://cms.โดเมนมูลนิธิ --title="มูลนิธิบียอนด์กะตะกรุ๊ป" --admin_user=... --admin_email=... --allow-root
   wp eval-file /usr/src/bkf-seed/seed.php --allow-root
   ```

### ทางเลือก B: VPS / Cloud ที่มี Docker
`cd backend && cp .env.example .env` แก้ค่า แล้ว `docker compose up -d --build` วาง reverse proxy (Caddy/Nginx) ทำ HTTPS ให้ `cms.โดเมนมูลนิธิ`

### หลังติดตั้ง
- Settings → General: ตั้งภาษาไทย เขตเวลา Asia/Bangkok (seed ตั้งให้แล้ว)
- อีเมลแจ้งเตือนฟอร์ม: ติดตั้ง plugin SMTP (เช่น WP Mail SMTP) เพราะ host ส่วนใหญ่ส่งอีเมลตรงไม่ได้
- ตรวจ `https://cms.โดเมนมูลนิธิ/wp-json/bkf/v1/projects` ต้องได้ JSON
- หน้าเว็บของ WordPress เองจะ redirect ไป frontend อัตโนมัติ ผู้ใช้ทั่วไปเห็นแค่เว็บ Next.js

## 2. Frontend: Next.js บน Vercel
1. Import repo เดียวกัน ตั้ง **Root Directory = `frontend`** (Framework: Next.js)
2. Environment Variables
   ```
   WORDPRESS_URL=https://cms.โดเมนมูลนิธิ
   SITE_URL=https://www.โดเมนมูลนิธิ
   REVALIDATE_SECRET=<ค่าเดียวกับ BKF_REVALIDATE_SECRET>
   CONTACT_SECRET=<ค่าเดียวกับ BKF_CONTACT_SECRET>
   WP_REVALIDATE_SECONDS=300
   ```
3. ผูกโดเมน `www.โดเมนมูลนิธิ`
4. ทดสอบ: แก้ชื่อโครงการใน WordPress → รีเฟรชหน้าเว็บภายในไม่กี่วินาทีต้องเห็นชื่อใหม่ / ส่งฟอร์มติดต่อ → ต้องเห็นใน "ข้อความติดต่อ"

> ถ้า WordPress ล่มตอน build ครั้งแรก Vercel จะ build ไม่ผ่าน (กันไม่ให้เว็บขึ้นแบบไม่มีข้อมูล) ส่วนเว็บที่ขึ้นแล้วจะยังแสดง cache เดิมได้

## ความปลอดภัย
- เปลี่ยน `change-me` ทุกตัวเป็นรหัสสุ่ม (`openssl rand -hex 32`)
- เปิด 2FA ให้บัญชีผู้ดูแล WordPress และอัปเดต WordPress สม่ำเสมอ
- `/api/revalidate` และ `/wp-json/bkf/v1/contact` ต้องมีรหัสลับถึงจะเรียกได้
