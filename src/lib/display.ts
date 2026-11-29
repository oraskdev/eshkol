import { defaultAvatar, parseAvatarConfig, type AvatarConfig } from "@/lib/avatar/config";

export function childName(c: { firstName: string; nickname?: string | null }): string {
  return c.nickname?.trim() || c.firstName;
}

/**
 * Which avatar may `viewer` see for a child? A customised avatar is only
 * shown to other families when that child's parent gave shared-display
 * consent; otherwise everyone else sees a generic friendly character.
 */
export function visibleAvatar(child: { id: string; avatarConfig: unknown; sharedDisplay: boolean }, isOwnOrStaff: boolean): AvatarConfig {
  if (isOwnOrStaff || child.sharedDisplay) return parseAvatarConfig(child.avatarConfig, child.id);
  return defaultAvatar(child.id);
}
