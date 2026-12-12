// Both the existing worker and dashboard use these exact, non-personal reasons.
// The worker also uses the literal prefix to prevent a second evidence retry.
export const newsReview = {
  evidence: "Official text, publication time, rights-safe scope or feed could not be corroborated",
  retried: "Retried: ",
  draft: "No publishable, distinct, sourced routine news report",
  review: "Independent editorial review requires further evidence",
  duplicate: "Already covered by a published story",
  changed: "Source changed during editing",
  record: "Editorial record changed during independent review",
  attempts: "Completed draft attempt limit reached; editorial review required",
  processing: "Evidence or editorial processing unavailable",
} as const;

type Group = { reason: string; _count: number };
const labels = {
  evidence: "ממתינים לאימות המקור לפני ניסיון חוזר",
  exhausted: "המקור לא אומת גם בניסיון החוזר",
  draft: "אין טיוטה חדשה ומבוססת שעברה את הבדיקות",
  review: "נדרשת בדיקה מערכתית או ראיה נוספת",
  duplicate: "הנושא כבר פורסם",
  changed: "המקור או הרשומה השתנו בזמן העריכה",
  processing: "אימות או עיבוד לא היו זמינים",
  other: "סיבה אחרת",
};
function category(reason: string): keyof typeof labels {
  const repeated = reason.startsWith(newsReview.retried);
  switch (repeated ? reason.slice(newsReview.retried.length) : reason) {
    case newsReview.evidence: return repeated ? "exhausted" : "evidence";
    case newsReview.draft: return "draft";
    case newsReview.review:
    case newsReview.attempts: return "review";
    case newsReview.duplicate: return "duplicate";
    case newsReview.changed:
    case newsReview.record: return "changed";
    case newsReview.processing: return "processing";
    default: return "other";
  }
}

export function summarizeNewsHolds(groups: Group[]) {
  const counts = new Map<string,number>();
  for (const {reason,_count} of groups) {
    const label = labels[category(reason)];
    counts.set(label, (counts.get(label) ?? 0) + _count);
  }
  return Array.from(counts,([label,count])=>({label,count})).sort((a,b)=>b.count-a.count || a.label.localeCompare(b.label,"he"));
}
