// Pure helper for native drag-and-drop reordering: returns a new id order with
// `draggedId` moved to just before `targetId`. Unknown ids yield the input
// unchanged. Used by the bookmarks view for both folder and trade reordering.

export function moveBefore(
  ids: readonly string[],
  draggedId: string,
  targetId: string,
): string[] {
  if (draggedId === targetId) return [...ids];

  const without = ids.filter((id) => id !== draggedId);
  const targetIndex = without.indexOf(targetId);
  if (targetIndex === -1 || !ids.includes(draggedId)) return [...ids];

  without.splice(targetIndex, 0, draggedId);
  return without;
}
