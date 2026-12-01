import Link from "next/link";
import { coverPath, guides, guidePath } from "@/lib/activity-guides";

export function GuideLinks() {
  return <div className="occasion-grid">{guides.map((guide) => <Link href={guidePath(guide)} key={guide.slug}>
    <img src={coverPath(guide)} width="1200" height="630" loading="lazy" alt="" />
    <span>{guide.occasion} ←</span>
  </Link>)}</div>;
}
