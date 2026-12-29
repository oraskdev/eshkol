"use client";

import type { ReactNode } from "react";
import { revealControl } from "../learning/reveal-control";

export function NewsActivities({ children }: { children: ReactNode }) {
  return <section aria-labelledby="news-activities" onFocus={revealControl}>{children}</section>;
}
