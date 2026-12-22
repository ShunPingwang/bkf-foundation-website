import Image from "next/image";
import type { CategoryKey, ImageRef } from "@/lib/types";
import { CategoryIcon } from "./icons";

const FALLBACK: Record<CategoryKey, string> = {
  education: "linear-gradient(135deg, #c98a00, #f0b429 60%, #ffd48a)",
  environment: "linear-gradient(135deg, #1a5632, #2ba666 60%, #83d369)",
  community: "linear-gradient(135deg, #003e99, #0075c9 60%, #6cc9da)",
  culture: "linear-gradient(135deg, #751d66, #8e0b7a 60%, #a80b7a)",
  health: "linear-gradient(135deg, #a00b23, #ce0e2d 55%, #e479af)",
};

const WP = process.env.WORDPRESS_URL?.replace(/\/$/, "");

/** รูปเต็มกรอบ (ต้องอยู่ในกล่อง position:relative) ถ้าไม่มีรูปจะแสดงลายพื้นหลังตามหมวด */
export default function Pic({
  image,
  sizes = "(max-width: 640px) 100vw, 50vw",
  priority,
  category,
  className = "photo",
}: {
  image?: ImageRef;
  sizes?: string;
  priority?: boolean;
  category?: CategoryKey;
  className?: string;
}) {
  if (!image?.src) {
    return (
      <div className={className}>
        <div className="pattern" style={category ? { background: FALLBACK[category] } : undefined} />
        {category && (
          <div className="media-fallback">
            <CategoryIcon k={category} color="rgba(255,255,255,.75)" />
          </div>
        )}
      </div>
    );
  }
  const remote = /^https?:/.test(image.src);
  return (
    <div className={className}>
      <Image
        src={image.src}
        alt={image.alt}
        fill
        sizes={sizes}
        priority={priority}
        unoptimized={remote && (!WP || !image.src.startsWith(WP))}
      />
    </div>
  );
}
