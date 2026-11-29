import { prisma } from "@/lib/db";
import { getWorldContext } from "@/lib/classroom";
import { childName } from "@/lib/display";
import { parseAvatarConfig } from "@/lib/avatar/config";
import { ChildAvatar } from "@/components/avatar/ChildAvatar";
import { EmptyState } from "@/components/ui/EmptyState";

export const metadata = { title: "גלריית הכיתה" };

/**
 * Class gallery. OFF by default (admin switch). Even when on, it only shows
 * children whose parent consented to shared display AND whom the admin
 * marked as visible — and always the cartoon avatar, never the photo.
 */
export default async function GalleryPage() {
  const { room } = await getWorldContext();
  if (!room.galleryEnabled) return <EmptyState emoji="🖼️" title="הגלריה סגורה כרגע" text="מנהל הכיתה יכול לפתוח אותה כשכל המשפחות יאשרו." />;
  const kids = await prisma.childProfile.findMany({ where: { classRoomId: room.id, sharedDisplay: true, showInGallery: true }, orderBy: { firstName: "asc" } });
  if (kids.length === 0) return <EmptyState emoji="🖼️" title="עוד אין דמויות בגלריה" text="דמויות יופיעו כאן רק אחרי אישור ההורים." />;
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-3xl font-bold text-grape-800">🖼️ גלריית כיתה {room.className}</h1>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {kids.map((k, i) => (
          <li key={k.id} className="card3d flex flex-col items-center p-3" style={{ transform: `rotate(${(i % 3) - 1}deg)` }}>
            <ChildAvatar config={parseAvatarConfig(k.avatarConfig, k.id)} uniform={room} size={120} />
            <span className="mt-1 font-display text-lg font-semibold">{childName(k)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
