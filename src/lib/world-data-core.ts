/** Stories a child may read: published class stories + ones written just for them. */
export function storyFilter(classRoomId: string, childId: string) {
  return { classRoomId, status: "PUBLISHED" as const, OR: [{ forChildId: null }, { forChildId: childId }] };
}
