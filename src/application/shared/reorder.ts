// Reorders identified items to match `orderedIds`. Ids not in the list are
// appended in their original relative order (defensive against a partial list).

export function reorderById<T extends {id: string}>(
  items: readonly T[],
  orderedIds: readonly string[],
): T[] {
  const byId = new Map<string, T>(
    items.map((item): [string, T] => [item.id, item]),
  );
  const ordered = orderedIds
    .map((id) => byId.get(id))
    .filter((item): item is T => item !== undefined);
  const missing = items.filter((item) => !orderedIds.includes(item.id));
  return [...ordered, ...missing];
}
