const glyphs = {
  "accessibility": "\ue297",
  "search": "\ue151",
  "menu": "\ue115",
  "house": "\ue0f5",
  "book-open": "\ue05f",
  "files": "\ue0cf",
  "calendar-days": "\ue2b9",
  "circle-user-round": "\ue462",
  "printer": "\ue141",
  "sprout": "\ue1eb",
  "presentation": "\ue4ae",
  "users-round": "\ue46e",
  "graduation-cap": "\ue234",
  "arrow-left": "\ue048",
  "shapes": "\ue4b3",
  "gamepad-2": "\ue0df",
  "notebook-pen": "\ue596",
  "chevron-left": "\ue06e",
} as const;

export function PortalIcon({ name }: { name: keyof typeof glyphs }) {
  return <i className="portal-icon" data-glyph={name} aria-hidden="true">{glyphs[name]}</i>;
}
