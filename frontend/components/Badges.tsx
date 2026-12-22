import { CATEGORY, STATUS } from "@/lib/format";
import type { CategoryKey, ProjectStatus } from "@/lib/types";

export const StatusBadge = ({ s }: { s: ProjectStatus }) => (
  <span className="badge" style={{ background: STATUS[s].bg, color: STATUS[s].fg }}>
    {STATUS[s].label}
  </span>
);

export const CategoryBadge = ({ c }: { c: CategoryKey }) => (
  <span className="badge" style={{ background: CATEGORY[c].bg, color: CATEGORY[c].fg }}>
    {CATEGORY[c].label}
  </span>
);
