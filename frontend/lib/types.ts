export type ProjectStatus = "current" | "past" | "planned";
export type CategoryKey = "education" | "environment" | "community" | "culture" | "health";

export interface ImageRef {
  src: string;
  alt: string;
  width?: number;
  height?: number;
}

export interface Project {
  slug: string;
  title: string;
  status: ProjectStatus;
  category: CategoryKey;
  /** ISO date ใช้เรียงลำดับ */
  date: string;
  /** วันที่แบบอ่านง่าย เช่น "24 เม.ย. 2569" (ถ้าไม่ใส่จะสร้างจาก date) */
  dateLabel?: string;
  recipient: string;
  province?: string;
  /** ยอดเงินที่ส่งต่อ (บาท) null = ไม่ใช่เงิน หรือยังไม่ระบุ */
  amount: number | null;
  /** ระบุแทนยอดเงิน เช่น "บริจาคสิ่งของ" หรือ "งบประมาณ 150,000 บาท" */
  amountNote?: string;
  summary: string;
  /** HTML จาก WordPress หรือย่อหน้าข้อความจากข้อมูลตั้งต้น */
  body: string;
  /** ผลลัพธ์ / ความคืบหน้า / สิ่งที่ต้องการ (HTML) */
  outcome?: string;
  image?: ImageRef;
  gallery?: ImageRef[];
  featured?: boolean;
}

export interface NewsItem {
  slug: string;
  title: string;
  date: string;
  type: string;
  excerpt: string;
  body: string;
  image?: ImageRef;
  projectSlug?: string;
}

export interface Activity {
  id: string;
  title: string;
  description: string;
  url: string;
  category: string;
  image?: ImageRef;
}

export interface BoardMember {
  name: string;
  position: string;
  order: number;
  isChair?: boolean;
  photo?: ImageRef;
}

export interface Mission {
  title: string;
  titleEn: string;
  description: string;
}

export interface SiteSettings {
  nameTh: string;
  nameEn: string;
  shortName: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImage?: ImageRef;
  aboutIntro: string;
  foundingStory: string;
  /** เป้าหมาย (HTML) ว่าง = ซ่อน section */
  goals: string;
  /** สารจากประธาน (HTML) ว่าง = ซ่อน */
  chairMessage: string;
  objectives: string[];
  missions: Mission[];
  registration: { number: string; date: string; registrar: string; taxId: string; foundedMeeting: string; initialFund: string };
  hotels: string[];
  contact: { address: string; phone: string; email: string; mapUrl: string };
  social: { label: string; url: string }[];
  /** ลิงก์เอกสารให้ดาวน์โหลด เช่น ใบสำคัญจดทะเบียน */
  documents: { label: string; url: string }[];
}

export interface SiteData {
  settings: SiteSettings;
  projects: Project[];
  news: NewsItem[];
  activities: Activity[];
  board: BoardMember[];
  source: "wordpress" | "seed";
}
