"use client";
import Link from "next/link";
import { useState } from "react";
import { STATUS, STATUS_KEYS } from "@/lib/format";
import type { Project, ProjectStatus } from "@/lib/types";
import { ProjectFeature, ProjectRow } from "./ProjectCard";

/** section "โครงการของเรา" บนหน้าแรก: แท็บ 3 สถานะ + bento การ์ด */
export default function HomeProjects({ projects }: { projects: Project[] }) {
  const [tab, setTab] = useState<ProjectStatus>("past");
  const list = projects.filter((p) => p.status === tab);
  const sorted = [...list].sort((a, b) => Number(!!b.featured) - Number(!!a.featured) || (b.amount ?? 0) - (a.amount ?? 0));
  const [first, ...rest] = sorted;
  return (
    <>
      <div className="section-head">
        <h2 className="h-section">โครงการของเรา</h2>
        <div className="tabs status-tabs" role="tablist" aria-label="สถานะโครงการ">
          {STATUS_KEYS.map((s) => (
            <button key={s} role="tab" aria-selected={tab === s} onClick={() => setTab(s)}>
              <span className="tab-label">
                {s === "past" ? (
                  <>
                    ที่ผ่านมา<span className="tab-extra"> + ผลลัพธ์</span>
                  </>
                ) : (
                  STATUS[s].label
                )}
              </span>
              <span className="tab-count">{projects.filter((p) => p.status === s).length}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="bento" role="tabpanel">
        {first && <ProjectFeature p={first} className={rest.length ? "c7 r2" : "c12"} />}
        {rest.slice(0, 2).map((p) => (
          <ProjectRow key={p.slug} p={p} />
        ))}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 12, marginTop: 20 }}>
        <span className="small muted">
          {list.length} โครงการ{STATUS[tab].label}
        </span>
        <Link className="pill pill-primary" href={`/projects?status=${tab}`}>
          ดูโครงการทั้งหมด
        </Link>
      </div>
    </>
  );
}
