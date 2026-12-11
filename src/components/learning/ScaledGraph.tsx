import type { GraphExample } from "@/lib/learning/scaled-graphs";

export function ScaledGraph({ graph }: { graph: GraphExample }) {
  const bars = graph.kind === "bars";
  const maximum = Math.max(...graph.values);
  return (
    <figure className="scaled-graph" dir="rtl">
      <figcaption><strong>{graph.title}</strong><br />{graph.key}</figcaption>
      {graph.labels.map((label, index) => {
        const value = graph.values[index];
        return (
          <div className="scaled-graph-row" key={label}>
            <span>{label}<span className="sr-only">, {value} {graph.measure}</span></span>
            <div className="scaled-graph-track" dir="ltr" aria-hidden="true">
              {bars
                ? <span className="scaled-graph-bar" style={{ width: (100 * value / maximum) + "%" }} />
                : Array.from({ length: value / graph.unit }, (_, n) => <i className="scaled-graph-dot" key={n} />)}
            </div>
          </div>
        );
      })}
      {bars && <div className="scaled-graph-row" aria-hidden="true">
        <span />
        <div className="scaled-graph-axis" dir="ltr">
          {Array.from({length: maximum / graph.unit + 1}, (_, n) => <span key={n}>{n * graph.unit}</span>)}
        </div>
      </div>}
      <details className="scaled-graph-data">
        <summary>בדיקת הקריאה בעזרת טבלת נתונים</summary>
        <table>
          <caption>{graph.title}</caption>
          <thead>
            <tr>
              <th scope="col">{graph.category}</th>
              <th scope="col">{bars ? "מרווחים מהאפס" : "מספר עיגולים"}</th>
              <th scope="col">{graph.measure}</th>
            </tr>
          </thead>
          <tbody>
            {graph.labels.map((label, index) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                <td>{graph.values[index] / graph.unit}</td>
                <td>{graph.values[index]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
      <details><summary>{graph.question}</summary><p>{graph.answer}</p></details>
    </figure>
  );
}
