"use client";

import { useEffect } from "react";
import { celebrate } from "./confetti";

/** Drop into a server page to fire confetti once on mount. */
export function ConfettiOnMount({ kind = "burst" }: { kind?: "burst" | "birthday" }) {
  useEffect(() => {
    celebrate(kind);
  }, [kind]);
  return null;
}
