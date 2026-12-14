"use client";

import { useState } from "react";
import { scaleModel, type Shape } from "@/lib/learning/scale-model";
import styles from "./ScaleLab.module.css";

function Drawing({ shape, k }: { shape: Shape; k: number }) {
  return <svg viewBox="-68 -64 136 128" aria-hidden="true" className={styles.drawing}>
    <g transform={`scale(${k})`} fill="#99e4d4" stroke="#07594e" strokeWidth=".85" strokeLinejoin="round">
      {shape === "cube" && <>
        <path d="M-10 -6 H6 V10 H-10 Z" />
        <path d="M-10 -6 L-5 -10 H11 L6 -6 Z" fill="#d0fcf2" />
        <path d="M6 -6 L11 -10 V6 L6 10 Z" fill="#48b4a3" />
      </>}
      {shape === "label" && <rect x="-14" y="-7" width="28" height="14" />}
      {shape === "ring" && <>
        <circle r="12" /><circle r="8" fill="white" />
      </>}
      {shape === "distance" && <>
        <path d="M-12 9 H12 V-9" strokeDasharray="2 1" fill="none" />
        <path d="M-12 9 L12 -9" stroke="#4d2ba8" strokeWidth="1.6" />
        <circle cx="-12" cy="9" r="1.4" /><circle cx="12" cy="-9" r="1.4" />
      </>}
    </g>
  </svg>;
}

export function ScaleLab({ shape }: { shape: Shape }) {
  const [factor, setFactor] = useState(2);
  const base = scaleModel(shape, 1), current = scaleModel(shape, factor);
  const format = (n: number) => n + (shape === "ring" ? "π" : "");
  return (
    <section id="scale-lab" className={styles.lab} dir="rtl" lang="he" aria-labelledby="scale-title">
      <h2 id="scale-title">מה משתנה כשמגדילים את כל האורכים?</h2>
      <p>בחרו בכמה להכפיל כל אורך. נסו לנחש מה יקרה למידה שמחשבים.</p>
      <fieldset className={styles.choose}>
        <legend>גורם ההגדלה</legend>
        {[1, 2, 3, 4].map(n => (
          <label key={n}>
            <input type="radio" name="scale-factor" checked={factor === n} onChange={() => setFactor(n)} />
            פי {n}
          </label>
        ))}
      </fieldset>
      <div className={styles.pair}>
        {[base, current].map((model, i) => (
          <div key={i}>
            <strong>{i ? "לפי הבחירה" : "במקור"}</strong>
            <Drawing shape={shape} k={i ? factor : 1} />
            <span>{model.dimensions}</span>
            <b><bdi dir="ltr">{format(model.value)}</bdi> {model.units}</b>
          </div>
        ))}
      </div>
      <div role="status" aria-atomic="true" className={styles.answer}>
        <strong>{current.measure} · {factor === 1 ? "ללא שינוי" : "פי " + current.value / base.value}</strong>
        <span><bdi dir="ltr">{current.formula} = {format(current.value)}</bdi> {current.units}</span>
        <span>{current.dimensions}</span>
      </div>
      <p>{current.reason}</p>
      <a href="#measurement-practice">לשאלות התרגול</a>
    </section>
  );
}
