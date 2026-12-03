// Loaded only by the isolated browser-test server, never by the application.
if (
  process.env.GOOGLE_CLIENT_ID !== "learning-browser-test" ||
  !["localhost", "127.0.0.1"].includes(new URL(process.env.APP_URL).hostname)
) {
  throw new Error(
    "The Google fixture requires the local browser-test configuration.",
  );
}
const original = global.fetch;
global.fetch = async (input, init) => {
  const url = new URL(input.url || input);
  if (url.origin === "https://oauth2.googleapis.com") {
    if (url.pathname === "/token") {
      const body =
        input instanceof Request
          ? await input.clone().text()
          : String(init?.body);
      const code = new URLSearchParams(body).get("code");
      if (!/^fixture-[0-9a-z-]+$/.test(code || ""))
        return Response.json({}, { status: 400 });
      return Response.json({ id_token: code });
    }
    if (url.pathname === "/tokeninfo") {
      const sub = url.searchParams.get("id_token");
      return Response.json({
        sub,
        email: sub + "@example.invalid",
        email_verified: true,
        aud: process.env.GOOGLE_CLIENT_ID,
        iss: "https://accounts.google.com",
      });
    }
  }
  return original(input, init);
};
