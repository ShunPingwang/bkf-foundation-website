import type { NextConfig } from "next";

// รูปจาก WordPress (backend) โหลดผ่าน next/image ได้เมื่อตั้ง WORDPRESS_URL
const wp = process.env.WORDPRESS_URL ? new URL(process.env.WORDPRESS_URL) : null;

const nextConfig: NextConfig = {
  images: {
    // STATIC_PREVIEW=1 ใช้ตอนสร้างไฟล์ HTML สำหรับเปิดดูในเครื่องโดยไม่ต้องรันเซิร์ฟเวอร์
    unoptimized: process.env.STATIC_PREVIEW === "1",
    // อนุญาตเฉพาะตอนทดสอบกับ WordPress ในเครื่อง (localhost) เท่านั้น
    dangerouslyAllowLocalIP: wp ? ["localhost", "127.0.0.1"].includes(wp.hostname) : false,
    remotePatterns: wp
      ? [{ protocol: wp.protocol.replace(":", "") as "http" | "https", hostname: wp.hostname, port: wp.port, pathname: "/wp-content/uploads/**" }]
      : [],
  },
  async redirects() {
    return [
      { source: "/impact", destination: "/projects#impact", permanent: false },
      { source: "/get-involved", destination: "/support", permanent: true },
    ];
  },
};

export default nextConfig;
