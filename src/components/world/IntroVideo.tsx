/** The hero's explainer video (served by the access-controlled /api/files/intro route). */
export function IntroVideo({ version, hasPoster, className = "" }: { version: string; hasPoster: boolean; className?: string }) {
  return (
    <div className={`mx-auto w-full max-w-[22rem] overflow-hidden rounded-[2rem] border-4 border-white bg-grape-900 shadow-pop ${className}`}>
      <video
        controls
        playsInline
        preload="metadata"
        poster={hasPoster ? `/api/files/intro/poster?v=${version}` : undefined}
        className="block aspect-[9/16] w-full bg-grape-900"
        aria-label="סרטון הסבר: סיור בעולם של הכיתה"
      >
        <source src={`/api/files/intro?v=${version}`} type="video/mp4" />
      </video>
    </div>
  );
}

export function introVersion(key: string | null | undefined): string {
  return (key ?? "").replace(/[^a-zA-Z0-9]/g, "").slice(-12) || "0";
}
