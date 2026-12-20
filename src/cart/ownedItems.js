export function ownedItems(purchases) {
  const seen = new Map()
  for (const purchase of purchases ?? []) {
    for (const item of purchase.items ?? []) {
      if (!seen.has(item.product_id)) seen.set(item.product_id, item)
    }
  }
  return [...seen.values()]
}
