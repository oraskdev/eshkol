import Link from "next/link";
import { familyPath, familyStages } from "@/lib/learning/family-stages";
import "./family.css";

export function FamilyLinks({ current, preschoolOnly }: { current?: string; preschoolOnly?: boolean }) {
  return (
    <nav className="familyLinks" aria-label="מדריכים לפי מסגרת וכיתה" dir="rtl" lang="he">
      <strong>{current ? "למדריכים נוספים" : "מדריכים להורים לפי מסגרת וכיתה"}</strong>
      <div>
        {familyStages.filter(s => s.slug !== current && (!preschoolOnly || !s.grade)).map(s =>
          <Link prefetch={false} key={s.slug} href={familyPath(s)}>{s.label}</Link>
        )}
      </div>
    </nav>
  );
}
