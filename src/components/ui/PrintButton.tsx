"use client";

export function PrintButton() {
  return (
    <button onClick={() => window.print()} className="btn3d btn-sky no-print">🖨️ הדפסה</button>
  );
}
