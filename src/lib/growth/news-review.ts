// Both the existing worker and dashboard use these exact, non-personal reasons.
// The worker also uses the literal prefix to prevent a second evidence retry.
export const newsReview = {
  evidence: "Official text, publication time, rights-safe scope or feed could not be corroborated",
  retried: "Retried: ",
  draft: "No publishable, distinct, sourced routine news report",
  declined: "News draft: declined",
  structure: "News draft: incomplete",
  resource: "News draft: unknown resource",
  safety: "News draft: content restriction",
  missing: "News draft: source mismatch",
  support: "News draft: insufficient independent paragraphs",
  originality: "News draft: repetition or overlap",
  date: "News draft: invalid date format",
  review: "Independent editorial review requires further evidence",
  duplicate: "Already covered by a published story",
  changed: "Source changed during editing",
  record: "Editorial record changed during independent review",
  attempts: "Completed draft attempt limit reached; editorial review required",
  processing: "Evidence or editorial processing unavailable",
} as const;

// Only these fixed codes may cross the worker/dashboard boundary. Older holds
// have no diagnostic detail. Never infer a specific failure from their age.
const evidenceLabels = {
  address: "כתובת מחוץ לתחום המקור",
  feed: "העדכון מהמקור אינו זמין",
  item: "הידיעה לא נמצאה ברשימת העדכונים",
  feedTitle: "כותרת העדכון אינה תואמת לרשומה",
  feedDate: "זמן הפרסום בעדכון חסר או אינו תואם",
  article: "עמוד הידיעה לא נמצא",
  body: "לא זוהה גוף הכתבה",
  canonical: "העמוד מצביע על כתובת אחרת",
  published: "מועד הפרסום בעמוד לא אומת",
  headline: "כותרת העמוד לא אומתה",
  scope: "התוכן מחוץ לכללי הסיקור",
  text: "אין מספיק פסקאות מתאימות לאימות",
} as const;
export type EvidenceCheck = keyof typeof evidenceLabels;
export function evidenceReason(check: EvidenceCheck) {
  return newsReview.evidence + " · " + check;
}

function evidenceCheck(reason: string) {
  if (reason === newsReview.evidence) return "legacy";
  return (Object.keys(evidenceLabels) as EvidenceCheck[]).find(k => reason === evidenceReason(k));
}

// The literal retry prefix intentionally prevents a further attempt.
export function canRetryEvidence(reason: string) {
  return evidenceCheck(reason) !== undefined;
}
function unprefixed(reason: string) {
  return reason.startsWith(newsReview.retried) ? reason.slice(newsReview.retried.length) : reason;
}
export function heldCheck(reason: string) {
  return evidenceCheck(unprefixed(reason));
}

export function evidenceRows(counts: Record<string, number>) {
  return Object.entries({ ...evidenceLabels, legacy: "בעת הבדיקה לא נשמר פירוט" })
    .map(([key, label]) => ({ label, count: counts["evidenceCheck_" + key] ?? 0 }))
    .filter(row => row.count > 0)
    .sort((a, b) => b.count - a.count);
}

type Group = { reason: string; _count: number };
const labels = {
  evidence: "ממתינים לאימות המקור לפני ניסיון חוזר",
  exhausted: "המקור לא אומת גם בניסיון החוזר",
  draft: "טיוטה שלא עברה בדיקה ללא פירוט הסיבה",
  declined: "הכותב לא מצא ידיעה מתאימה לפרסום",
  structure: "חסרים מבנה או היקף נדרשים לכתבה",
  resource: "לא נמצא חומר לימוד תואם בקטלוג",
  safety: "נדרש בירור של תוכן מוגבל או פרטים מזהים",
  missing: "קטע ראיה לא נמצא במקור כלשונו",
  support: "חסרות ראיות משתי פסקאות שונות במקור",
  originality: "נמצאה חזרה או חפיפה לנוסח קיים",
  date: "תאריך האירוע אינו בתבנית הנדרשת",
  review: "נדרשת בדיקה מערכתית או ראיה נוספת",
  duplicate: "הנושא כבר פורסם",
  changed: "המקור או הרשומה השתנו בזמן העריכה",
  processing: "אימות או עיבוד לא היו זמינים",
  other: "סיבה אחרת",
};
export function newsHoldCategory(reason: string): keyof typeof labels {
  const repeated = reason.startsWith(newsReview.retried);
  if (heldCheck(reason)) return repeated ? "exhausted" : "evidence";
  switch (unprefixed(reason)) {
    case newsReview.draft: return "draft";
    case newsReview.declined: return "declined";
    case newsReview.structure: return "structure";
    case newsReview.resource: return "resource";
    case newsReview.safety: return "safety";
    case newsReview.missing: return "missing";
    case newsReview.support: return "support";
    case newsReview.originality: return "originality";
    case newsReview.date: return "date";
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
    const label = labels[newsHoldCategory(reason)];
    counts.set(label, (counts.get(label) ?? 0) + _count);
  }
  return Array.from(counts,([label,count])=>({label,count})).sort((a,b)=>b.count-a.count || a.label.localeCompare(b.label,"he"));
}

export function topicalHoldRows(counts: Record<string,number>) {
  return Object.entries(labels)
    .map(([key,label]) => ({label,count:counts["topicalHold_"+key] ?? 0}))
    .filter(row=>row.count>0)
    .sort((a,b)=>b.count-a.count);
}
