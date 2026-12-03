import type { AcademicPeriod } from "@prisma/client";
import { institutions, periodKinds } from "@/lib/learning/academic";
import { publishPeriod } from "./actions";

export function CalendarEditor({ period }: { period?: AcademicPeriod }) {
  return (
    <details>
      <summary>{period?.title ?? "הוספת מועד אקדמי"}</summary>
      <form action={publishPeriod} className="grid gap-2 py-3">
        {period && <input type="hidden" name="id" value={period.id} />}
        <label>
          מוסד{" "}
          <select name="institution" defaultValue={period?.institution}>
            {institutions.map((i) => (
              <option value={i.id} key={i.id}>
                {i.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          סוג{" "}
          <select name="kind" defaultValue={period?.kind}>
            {periodKinds.map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        </label>
        <label>
          שם המועד{" "}
          <input
            name="title"
            required
            maxLength={140}
            defaultValue={period?.title}
          />
        </label>
        <label>
          התחלה{" "}
          <input
            type="date"
            name="startsOn"
            required
            defaultValue={period?.startsOn}
          />
        </label>
        <label>
          סיום{" "}
          <input
            type="date"
            name="endsOn"
            required
            defaultValue={period?.endsOn}
          />
        </label>
        <label>
          מקור באתר המוסד{" "}
          <input
            type="url"
            name="source"
            required
            dir="ltr"
            defaultValue={period?.source}
          />
        </label>
        <button>פרסום בלוח השנה</button>
      </form>
    </details>
  );
}
