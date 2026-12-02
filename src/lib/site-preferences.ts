export const consentCookie = "kita_traffic_v1";
export const consentEvent = "kita-consent-change";
export const settingsEvent = "kita-open-settings";
export type TrafficChoice = "allow" | "essential";

export function readTrafficChoice(): TrafficChoice | null {
  const value = document.cookie.split("; ").find(item => item.startsWith(consentCookie + "="))?.split("=")[1];
  return value === "allow" || value === "essential" ? value : null;
}
