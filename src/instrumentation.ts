export async function register() {
  if (
    process.env.NEXT_RUNTIME === "nodejs" &&
    process.env.NEXT_PHASE !== "phase-production-build"
  ) {
    const { startEditorialLibrary } = await import(
      "./lib/learning/load-editorial"
    );
    await startEditorialLibrary();
  }
}
