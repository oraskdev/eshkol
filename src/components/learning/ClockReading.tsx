import { ClockFace } from "./ClockFace";

const examples = {
  "clock-hour-half-hour": {
    minutes: 30, hour: 11, page: 16,
    description: "המחוג הקצר באמצע בין 11 ל־12 והמחוג הארוך על 6.",
    solution: "אחת עשרה וחצי. המחוג הקצר עדיין לא הגיע ל־12. המחוג הארוך עבר חצי סיבוב, כלומר 30 דקות.",
  },
  "clock-five-minute-steps": {
    minutes: 40, hour: 2, page: 20,
    description: "המחוג הקצר בין 2 ל־3 והמחוג הארוך על 8.",
    solution: "שתיים וארבעים. מתחילים ב־12 וסופרים שמונה קפיצות של חמש דקות. המחוג הקצר כבר קרוב ל־3, אבל נותרו עוד ארבע קפיצות עד השעה שלוש.",
  },
};

export function ClockReading({ slug }: { slug: string }) {
  if (!Object.hasOwn(examples, slug)) return null;
  const { minutes, hour, description, solution, page } = examples[slug as keyof typeof examples];
  return (
    <section className="resource-preview clock-reading" lang="he" dir="rtl">
      <h2>מה השעה בשעון?</h2>
      <p>בדקו איזה מספר עבר המחוג הקצר. ספרו את הדקות לפי המחוג הארוך וכתבו את השעה בספרות.</p>
      <ClockFace hour={hour} minutes={minutes} description={description} />
      <details>
        <summary>בדקו את השעה ואת דרך הפתרון</summary>
        <p><bdi dir="ltr">{hour}:{minutes}</bdi> · {solution}</p>
      </details>
      <a href={`https://corestandards.org/wp-content/uploads/2023/09/Math_Standards1.pdf#page=${page}`}>יעד הלמידה בקריאת שעון (באנגלית)</a>
    </section>
  );
}
