/** POST to the tutors API; a lost connection comes back as status 0. */
export async function tutorRequest(body: object, path = "/api/learning/tutors") {
  try {
    const r = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), cache: "no-store" });
    return { status: r.status, data: await r.json().catch(() => ({})) };
  } catch {
    return { status: 0, data: {} as Record<string, never> };
  }
}
