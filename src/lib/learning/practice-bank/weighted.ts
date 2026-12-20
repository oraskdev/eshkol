import type { Family } from "./core";

// Each tuple gives the weight of the first component, then the two scores.
// The cases avoid rounding so a reverse calculation has one exact answer.
const grades = [
  [25, 80, 92], [40, 95, 75], [60, 70, 95],
  [75, 88, 64], [20, 65, 90], [80, 85, 60],
] as const;
const projects = [
  [60, 85, 70], [25, 96, 80], [80, 75, 100],
  [40, 90, 65], [75, 84, 92], [20, 70, 85],
] as const;
const groups = [
  [12, 18, 70, 90], [24, 8, 85, 65], [15, 25, 72, 88],
  [9, 21, 90, 70], [18, 12, 75, 95], [16, 24, 95, 80],
] as const;
const revisions = [
  [80, 10], [75, 8], [60, 15], [70, 20], [90, 10], [65, 20],
] as const;

export const weightedGrades: Family = {
  id: "weighted-grades",
  skill: "ממוצע משוקלל בציונים ובקבוצות",
  lessons: ["weighted-mean-grades"],
  count: grades.length + projects.length + groups.length + revisions.length,
  cap: 1,
  make(r) {
    const ctx = r.int(0, 3);
    if (ctx === 0) {
      const [w, a, b] = r.pick(grades);
      const v = 100 - w, x = a*w/100, y = b*v/100, total = x+y;
      return { ctx, core:[w,a,b], params:{ _kind:"grade", w, v, a, b },
        prompt: `בסדנת כתיבה, התיק האישי שווה ${w}% מהציון והסיפור המסכם שווה ${v}%. מיכל קיבלה ${a} בתיק ו־${b} בסיפור. מה הציון הסופי שלה?`,
        value:String(total), answer:`הציון הסופי הוא ${total}.`,
        why:`שני המשקלים יחד הם 100%. התיק תורם ${x} נקודות והסיפור תורם ${y} נקודות. מחברים את התרומות ומקבלים ${x} + ${y} = ${total}. הציון נמצא בין שני הציונים המקוריים.` };
    }
    if (ctx === 1) {
      const [w, a, b] = r.pick(projects);
      const v = 100-w, known = a*w/100, rest = b*v/100, target = known+rest;
      return { ctx, core:[w,a,target], params:{ _kind:"missing", w, v, a, target },
        prompt:`בפרויקט מדעים הדגם שווה ${w}% וההסבר בעל פה שווה ${v}%. הציון על הדגם הוא ${a}. איזה ציון נדרש בהסבר כדי לקבל בדיוק ${target} בפרויקט?`,
        value:String(b), answer:`נדרש ציון ${b} בהסבר.`,
        why:`הדגם כבר תורם ${known} נקודות לציון. חסרות ${target} − ${known} = ${rest} נקודות. זו התרומה של ${v}% מציון ההסבר. לכן מחלקים בחלק היחסי ומקבלים ${rest} ÷ ${v/100} = ${b}.` };
    }
    if (ctx === 2) {
      const [m,n,a,b] = r.pick(groups);
      const left=m*a, right=n*b, total=left+right, mean=total/(m+n);
      return { ctx, core:[m,n,a,b], params:{ _kind:"groups",m,n,a,b },
        prompt:`בחידון השתתפו שתי קבוצות נפרדות. בקבוצה הראשונה ${m} משתתפים והממוצע היה ${a}. בשנייה ${n} משתתפים והממוצע היה ${b}. מה ממוצע הציונים של כלל המשתתפים אם לכל משתתף משקל שווה?`,
        value:String(mean), answer:`הממוצע המשותף הוא ${mean}.`,
        why:`משחזרים את סכום הנקודות בכל קבוצה לפי גודלה. בראשונה ${m} × ${a} = ${left}, ובשנייה ${n} × ${b} = ${right}. את הסכום הכולל מחלקים במספר המשתתפים. מתקבל ${total} ÷ ${m+n} = ${mean}.` };
    }
    const [w,gain] = r.pick(revisions);
    const v=100-w, first=gain*w/100, second=gain*v/100, extra=first-second;
    return { ctx, core:[w,gain], params:{ _kind:"compare",w,v,gain },
      prompt:`ציון באמנות מורכב מתערוכה במשקל ${w}% ומיומן במשקל ${v}%. אפשר להוסיף ${gain} נקודות לציון של אחד מהם בלבד, בלי לעבור 100 באף אפשרות. בכמה נקודות יעלה הציון הסופי יותר אם נשפר את התערוכה במקום את היומן?`,
      value:String(extra), answer:`שיפור התערוכה מוסיף ${extra} נקודות יותר לשקלול.`,
      why:`מחשבים את השינוי בלבד. שיפור התערוכה יוסיף ${gain} × ${w/100} = ${first} נקודות. שיפור היומן יוסיף ${gain} × ${v/100} = ${second} נקודות. ההפרש הוא ${first} − ${second} = ${extra}.` };
  },
};
