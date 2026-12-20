export function legacyHomeDestination(hash, collectionIds) {
  const section = hash.slice(1)
  if (section === 'loja') return '/store'
  if (section === 'game') return '/store/provador'
  if (section === 'cuidados') return '/store#cuidados'
  if (collectionIds.includes(section)) return `/store?colecao=${encodeURIComponent(section)}`
  return null
}
