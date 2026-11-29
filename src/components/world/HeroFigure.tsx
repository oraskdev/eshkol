import { ChildAvatar, type Uniform } from "@/components/avatar/ChildAvatar";
import { parseAvatarConfig } from "@/lib/avatar/config";

/**
 * The class hero. Uses the uploaded hero artwork when the admin provided one
 * (served through the authenticated /api/files/hero route), otherwise the
 * hero child's cartoon avatar.
 */
export function HeroFigure({ hero, hasImage, uniform, size = 120 }: { hero: { id: string; avatarConfig: unknown } | null; hasImage: boolean; uniform: Uniform; size?: number }) {
  if (hasImage) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src="/api/files/hero" alt="גיבור הכיתה" width={size} height={size} className="rounded-full border-4 border-white object-cover shadow-pop" style={{ width: size, height: size, objectPosition: "50% 30%" }} />
    );
  }
  if (!hero) return <span style={{ fontSize: size * 0.7 }}>🦸</span>;
  return <ChildAvatar config={parseAvatarConfig(hero.avatarConfig, hero.id)} uniform={uniform} size={size} ring="#ffc531" className="drop-shadow-xl" />;
}
