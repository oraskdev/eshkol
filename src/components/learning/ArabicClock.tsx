"use client";

import { useState } from "react";
import { ClockFace } from "./ClockFace";
import styles from "./ArabicClock.module.css";

const pad = (n: number) => String(n).padStart(2, "0");
const departures = [[0, 0], [8, 5], [12, 0], [15, 0], [17, 45], [23, 30]];

export function ArabicClock() {
  const [hour, setHour] = useState(15);
  const [minute, setMinute] = useState(0);
  const dial = hour % 12 || 12;
  const time = pad(hour) + ":" + pad(minute);
  const period = hour === 0 && !minute ? "منتصف الليل"
    : hour === 12 && !minute ? "ظهرًا"
    : hour < 12 ? "صباحًا" : hour < 17 ? "بعد الظهر" : "مساءً";
  const reading = dial + ":" + pad(minute);

  return (
    <section className={styles.card} aria-labelledby="bus-clock-title" lang="ar" dir="rtl">
      <h2 id="bus-clock-title">اقرأ موعد الحافلة على ساعة العقارب</h2>
      <p>اختر موعدًا من الجدول أو غيّر الساعة والدقائق بنفسك.</p>
      <div className={styles.times} role="group" aria-label="مواعيد الحافلة">
        {departures.map(([h, m]) => (
          <button key={h} type="button" dir="ltr" aria-pressed={h === hour && m === minute}
            onClick={() => { setHour(h); setMinute(m); }}>
            {pad(h)}:{pad(m)}
          </button>
        ))}
      </div>
      <div className={styles.display}>
        <ClockFace hour={dial % 12} minutes={minute} description={reading + " " + period} />
        <div>
          <div className={styles.fields} dir="ltr">
            <label dir="rtl">الساعة
              <select dir="ltr" value={hour} onChange={e => setHour(Number(e.target.value))}>
                {Array.from({ length: 24 }, (_, i) => <option key={i} value={i}>{pad(i)}</option>)}
              </select>
            </label>
            <label dir="rtl">الدقائق
              <select dir="ltr" value={minute} onChange={e => setMinute(Number(e.target.value))}>
                {Array.from({ length: 60 }, (_, i) => <option key={i} value={i}>{pad(i)}</option>)}
              </select>
            </label>
          </div>
          <div role="status" aria-atomic="true">
            <strong><bdi dir="ltr">{time}</bdi> تعني <bdi dir="ltr">{reading}</bdi> {period}</strong>
            <p>{hour === 0 ? "عند بداية اليوم نقرأ 00 على أنها 12."
              : hour === 12 ? "في ساعة الظهر نُبقي العدد 12."
              : hour < 12 ? "قبل الظهر نقرأ رقم الساعة كما هو."
              : <>نطرح 12 من رقم الساعة فقط. <bdi dir="ltr">{hour} − 12 = {dial}</bdi>.</>} تبقى الدقائق كما هي.</p>
          </div>
        </div>
      </div>
      <p>إذا خرجت الحافلة في <bdi dir="ltr">17:45</bdi>، فأين يكون العقرب القصير؟</p>
      <details>
        <summary>تحقّق من إجابتك</summary>
        <p>الساعة الخامسة وخمس وأربعون دقيقة مساءً. يشير العقرب الطويل إلى 9، لأن تسع مجموعات من خمس دقائق تساوي 45 دقيقة. قطع العقرب القصير ثلاثة أرباع المسافة من 5 إلى 6.</p>
      </details>
    </section>
  );
}
