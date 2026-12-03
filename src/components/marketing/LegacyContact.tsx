"use client";
import { useEffect } from "react";
export function LegacyContact() {
  useEffect(() => {
    if (location.hash === "#contact")
      location.replace("/custom-apps" + location.search + "#contact");
  }, []);
  return null;
}
