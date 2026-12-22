import Link from "next/link";
import { thaiDate } from "@/lib/format";
import type { NewsItem } from "@/lib/types";
import Pic from "./Pic";

export function NewsCard({ n, className = "c4", big }: { n: NewsItem; className?: string; big?: boolean }) {
  return (
    <Link href={`/news/${n.slug}`} className={`t ${className}`} style={{ display: "flex", flexDirection: "column" }}>
      {(big || n.image) && (
        <div className="card-media" style={{ aspectRatio: big ? "16 / 9" : "16 / 10" }}>
          <Pic image={n.image} sizes={big ? "(max-width: 1020px) 100vw, 50vw" : "33vw"} />
        </div>
      )}
      <div className="pad flex-col" style={{ gap: 8, flexGrow: 1, justifyContent: big || n.image ? undefined : "space-between" }}>
        <span className="small muted">
          {thaiDate(n.date)} · {n.type}
        </span>
        <h3 style={{ fontSize: big ? 24 : 19 }}>{n.title}</h3>
        <p style={{ fontSize: 15 }}>{n.excerpt}</p>
      </div>
    </Link>
  );
}
