"use client";
import { useEffect, useState } from "react";
export function StudyTimer() {
  const [minutes, setMinutes] = useState(25),
    [left, setLeft] = useState(1500),
    [end, setEnd] = useState<number | null>(null),
    [started, setStarted] = useState(false);
  useEffect(() => {
    if (end === null) return;
    function update() {
      const remaining = Math.max(0, Math.ceil((end! - Date.now()) / 1000));
      setLeft(remaining);
      if (!remaining) setEnd(null);
    }
    update();
    const interval = window.setInterval(update, 250);
    return () => window.clearInterval(interval);
  }, [end]);
  function begin() {
    const seconds = started && left > 0 ? left : minutes * 60;
    setLeft(seconds);
    setStarted(true);
    setEnd(Date.now() + seconds * 1000);
  }
  return (
    <details>
      <summary>טיימר ללמידה מרוכזת</summary>
      <p>
        בחרו משימה אחת, הגדירו זמן לעבודה והשאירו את העמוד פתוח. בסיום בדקו מה
        הצלחתם להשלים.
      </p>
      <label>
        משך התרגול בדקות
        <input
          type="number"
          value={minutes}
          min={1}
          max={120}
          disabled={started}
          onChange={(e) => {
            const value = Math.max(
              1,
              Math.min(120, Math.trunc(Number(e.target.value))),
            );
            setMinutes(value);
            setLeft(value * 60);
          }}
        />
      </label>
      <p>
        <bdi role="timer" aria-label="זמן שנותר">
          {Math.floor(left / 60)
            .toString()
            .padStart(2, "0")}
          :{(left % 60).toString().padStart(2, "0")}
        </bdi>
      </p>
      {end === null ? (
        <button type="button" onClick={begin}>
          {started && left > 0 ? "המשך תרגול" : "הפעלת הטיימר"}
        </button>
      ) : (
        <button
          type="button"
          onClick={() => {
            setLeft(Math.max(0, Math.ceil((end - Date.now()) / 1000)));
            setEnd(null);
          }}
        >
          השהיה
        </button>
      )}
      {started && (
        <button
          type="button"
          onClick={() => {
            setStarted(false);
            setEnd(null);
            setLeft(minutes * 60);
          }}
        >
          איפוס
        </button>
      )}
      <p role="status">{started && left === 0 ? "זמן התרגול הסתיים." : ""}</p>
    </details>
  );
}
