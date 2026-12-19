export function assetImg(...parts) {
  return `/assets/img/${parts.map((part) => encodeURIComponent(part)).join('/')}`
}

export const wardrobePieces = [
  { id: 'doll-01', slot: 'doll', name: 'JUNA Vinil 01', detail: 'Base de boneca', price: 118, image: assetImg('boneca', 'bone001.png') },
  { id: 'doll-02', slot: 'doll', name: 'JUNA Vinil 02', detail: 'Base de boneca', price: 118, image: assetImg('boneca', 'boneca002.png') },
  { id: 'doll-03', slot: 'doll', name: 'JUNA Vinil 03', detail: 'Base de boneca', price: 122, image: assetImg('boneca', 'boneca003.png') },
  { id: 'doll-04', slot: 'doll', name: 'JUNA Vinil 04', detail: 'Base de boneca', price: 122, image: assetImg('boneca', 'boneca004.png') },
  { id: 'doll-05', slot: 'doll', name: 'JUNA Vinil 05', detail: 'Base de boneca', price: 125, image: assetImg('boneca', 'boneca005.png') },
  { id: 'doll-06', slot: 'doll', name: 'JUNA Vinil 06', detail: 'Base de boneca', price: 125, image: assetImg('boneca', 'boneca006.png') },

  { id: 'hair-01', slot: 'hair', name: 'Mecha castanho ondulado', detail: 'Peca de cabelo', price: 84, image: assetImg('hair', 'Penteado castanho ondulado em PNG transparente-1.png') },
  { id: 'hair-02', slot: 'hair', name: 'Mecha castanho com franja', detail: 'Peca de cabelo', price: 84, image: assetImg('hair', 'Cabelo castanho ondulado com franja reta-2.png') },
  { id: 'hair-03', slot: 'hair', name: 'Chanel castanho', detail: 'Peca de cabelo', price: 86, image: assetImg('hair', 'Recorte frontal de cabelo chanel castanho-3.png') },
  { id: 'hair-04', slot: 'hair', name: 'Longo castanho', detail: 'Peca de cabelo', price: 88, image: assetImg('hair', 'Penteado castanho longo em PNG transparente-4.png') },
  { id: 'hair-05', slot: 'hair', name: 'Cachos castanhos', detail: 'Peca de cabelo', price: 92, image: assetImg('hair', 'Cachos castanhos volumosos em recorte transparente-5.png') },
  { id: 'hair-06', slot: 'hair', name: 'Loiro dourado', detail: 'Peca de cabelo', price: 88, image: assetImg('hair', 'Penteado loiro dourado em fundo transparente-1.png') },
  { id: 'hair-07', slot: 'hair', name: 'Loiro luminoso', detail: 'Peca de cabelo', price: 90, image: assetImg('hair', 'Penteado loiro dourado luminoso-2.png') },
  { id: 'hair-08', slot: 'hair', name: 'Loiro transparente', detail: 'Peca de cabelo', price: 90, image: assetImg('hair', 'Cabelo loiro dourado em fundo transparente-3.png') },
  { id: 'hair-09', slot: 'hair', name: 'Loiro neon', detail: 'Peca de cabelo', price: 94, image: assetImg('hair', 'Cabelo loiro dourado luminoso-4.png') },
  { id: 'hair-10', slot: 'hair', name: 'Dourado full', detail: 'Peca de cabelo', price: 96, image: assetImg('hair', 'Cabelos loiro dourado luminoso-5.png') },
  { id: 'hair-11', slot: 'hair', name: 'Verde com franja', detail: 'Peca de cabelo', price: 92, image: assetImg('hair', 'Cabelos ondulados neon com franja reta-1.png') },
  { id: 'hair-12', slot: 'hair', name: 'Cachos verde neon', detail: 'Peca de cabelo', price: 94, image: assetImg('hair', 'Cachos volumosos em verde neon-2.png') },
  { id: 'hair-13', slot: 'hair', name: 'Bob verde', detail: 'Peca de cabelo', price: 86, image: assetImg('hair', 'Bob curto com franja neon verde-3.png') },
  { id: 'hair-14', slot: 'hair', name: 'Verde risca central', detail: 'Peca de cabelo', price: 90, image: assetImg('hair', 'Cabelo longo neon verde, risca central-4.png') },
  { id: 'hair-15', slot: 'hair', name: 'Rosa com franja', detail: 'Peca de cabelo', price: 92, image: assetImg('hair', 'Cabelo de boneca rosa neon com franja-1.png') },
  { id: 'hair-16', slot: 'hair', name: 'Cachos rosa', detail: 'Peca de cabelo', price: 94, image: assetImg('hair', 'Cachos neon rosa para boneca-2.png') },
  { id: 'hair-17', slot: 'hair', name: 'Rosa ondulado', detail: 'Peca de cabelo', price: 94, image: assetImg('hair', 'Cabelo de boneca rosa neon ondulado-3.png') },
  { id: 'hair-18', slot: 'hair', name: 'Bob rosa', detail: 'Peca de cabelo', price: 88, image: assetImg('hair', 'Corte bob rosa neon para boneca-4.png') },
  { id: 'hair-19', slot: 'hair', name: 'Rosa neon', detail: 'Peca de cabelo', price: 96, image: assetImg('hair', 'Cabelo de boneca rosa neon-5.png') },

  { id: 'eyes-01', slot: 'eyes', name: 'Castanhos brilhantes', detail: 'Olhos', price: 72, image: assetImg('eyes', 'Olhos castanhos brilhantes da JUNA-1.png') },
  { id: 'eyes-02', slot: 'eyes', name: 'Violeta felinos', detail: 'Olhos', price: 78, image: assetImg('eyes', 'Olhos violeta felinos com estrelas-2.png') },
  { id: 'eyes-03', slot: 'eyes', name: 'Azul-ceu', detail: 'Olhos', price: 74, image: assetImg('eyes', 'Par de olhos azul-céu para JUNA-3.png') },
  { id: 'eyes-04', slot: 'eyes', name: 'Verdes estilizados', detail: 'Olhos', price: 76, image: assetImg('eyes', 'Par de olhos verdes estilizados-4.png') },
  { id: 'eyes-05', slot: 'eyes', name: 'Mel serenos', detail: 'Olhos', price: 75, image: assetImg('eyes', 'Olhos de mel serenos para Juna-5.png') },

  { id: 'top-01', slot: 'top', name: 'Blusa rose JUNA', detail: 'Blusa', price: 79, image: assetImg('blouse', 'Blusa rosé com gola V e JUNA-1.png') },
  { id: 'top-02', slot: 'top', name: 'Blusa margarida', detail: 'Blusa', price: 82, image: assetImg('blouse', 'Blusa amarela com margarida bordada-2.png') },
  { id: 'top-03', slot: 'top', name: 'Blusa lilas', detail: 'Blusa', price: 84, image: assetImg('blouse', 'Blusa lilás ajustada com mangas bufantes.png') },
  { id: 'top-04', slot: 'top', name: 'Listrada navy', detail: 'Blusa', price: 79, image: assetImg('blouse', 'Camiseta listrada marfim e marinho-4.png') },
  { id: 'top-05', slot: 'top', name: 'Polo menta', detail: 'Blusa', price: 81, image: assetImg('blouse', 'Polo verde-menta com gola creme-5.png') },

  { id: 'pants-01', slot: 'bottom', name: 'Calca flare creme', detail: 'Calca', price: 86, image: assetImg('pants', 'Calça flare de linho creme-1.png') },
  { id: 'pants-02', slot: 'bottom', name: 'Jogger lilas', detail: 'Calca', price: 84, image: assetImg('pants', 'Calça jogger lilás com cordão creme-2.png') },
  { id: 'pants-03', slot: 'bottom', name: 'Jeans indigo', detail: 'Calca', price: 88, image: assetImg('pants', 'Calça jeans reta índigo para avatar-3.png') },
  { id: 'pants-04', slot: 'bottom', name: 'Cargo verde', detail: 'Calca', price: 90, image: assetImg('pants', 'Calça cargo verde-sálvia-4.png') },
  { id: 'pants-05', slot: 'bottom', name: 'Pantalona rose', detail: 'Calca', price: 92, image: assetImg('pants', 'Calça pantalona rosa queimado com fivela prateada-5.png') },

  { id: 'shorts-01', slot: 'bottom', name: 'Shorts jeans indigo', detail: 'Shorts', price: 74, image: assetImg('shorts', 'Shorts jeans índigo ajustados para boneca.png') },
  { id: 'shorts-02', slot: 'bottom', name: 'Shorts rose', detail: 'Shorts', price: 76, image: assetImg('shorts', 'Shorts rosa empoeirado com cinto-2.png') },
  { id: 'shorts-03', slot: 'bottom', name: 'Shorts margarida', detail: 'Shorts', price: 78, image: assetImg('shorts', 'Shorts de linho amarelo com margarida-3.png') },
  { id: 'shorts-04', slot: 'bottom', name: 'Shorts cargo', detail: 'Shorts', price: 80, image: assetImg('shorts', 'Shorts cargo verde-sálvia-4.png') },
  { id: 'shorts-05', slot: 'bottom', name: 'Shorts lilas retro', detail: 'Shorts', price: 79, image: assetImg('shorts', 'Shorts esportivos lilás retrô-5.png') },

  { id: 'skirt-01', slot: 'bottom', name: 'Saia evase rosa', detail: 'Saia', price: 78, image: assetImg('skirt', 'Saia evasê rosa com cinto e fivela-1.png') },
  { id: 'skirt-02', slot: 'bottom', name: 'Saia jeans', detail: 'Saia', price: 80, image: assetImg('skirt', 'Saia jeans azul com botões-2.png') },
  { id: 'skirt-03', slot: 'bottom', name: 'Saia envelope', detail: 'Saia', price: 82, image: assetImg('skirt', 'Saia envelope verde-sálvia para boneca-3.png') },
  { id: 'skirt-04', slot: 'bottom', name: 'Saia plissada', detail: 'Saia', price: 84, image: assetImg('skirt', 'Saia lilás plissada com listras marfim-4.png') },
  { id: 'skirt-05', slot: 'bottom', name: 'Saia margaridas', detail: 'Saia', price: 86, image: assetImg('skirt', 'Saia amarela de babados com margaridas-5.png') }
]

function productsFromPieces(pieces, tag) {
  return pieces.map((piece, index) => ({
    id: piece.id,
    name: piece.name,
    detail: piece.detail,
    price: piece.price,
    tag: index === 0 ? tag : undefined,
    visual: 'wardrobe',
    image: piece.image
  }))
}

const dolls = wardrobePieces.filter((piece) => piece.slot === 'doll')
const hairs = wardrobePieces.filter((piece) => piece.slot === 'hair')
const eyes = wardrobePieces.filter((piece) => piece.slot === 'eyes')
const tops = wardrobePieces.filter((piece) => piece.slot === 'top')
const pants = wardrobePieces.filter((piece) => piece.id.startsWith('pants-'))
const shorts = wardrobePieces.filter((piece) => piece.id.startsWith('shorts-'))
const skirts = wardrobePieces.filter((piece) => piece.id.startsWith('skirt-'))

export const wardrobeCollections = [
  {
    id: 'boneca',
    theme: 'wardrobe',
    eyebrow: 'LINHA BONECA',
    title: 'A base',
    count: `${dolls.length} corpos vinil`,
    disclaimer: 'Pecas para montar o avatar. Produtos e precos ficticios.',
    products: productsFromPieces(dolls, 'BASE')
  },
  {
    id: 'cabelos-peca',
    theme: 'wardrobe',
    eyebrow: 'LINHA CABELO',
    title: 'As mechas',
    count: `${hairs.length} pecas de cabelo`,
    disclaimer: 'Pecas para o avatar. Produtos e precos ficticios.',
    products: productsFromPieces(hairs, 'NOVO')
  },
  {
    id: 'olhos-peca',
    theme: 'wardrobe',
    eyebrow: 'LINHA OLHOS',
    title: 'Os olhares',
    count: `${eyes.length} pares de olhos`,
    disclaimer: 'Pecas para o avatar. Produtos e precos ficticios.',
    products: productsFromPieces(eyes, 'NOVO')
  },
  {
    id: 'blusas',
    theme: 'wardrobe',
    eyebrow: 'LINHA BLUSA',
    title: 'Blusas',
    count: `${tops.length} tops`,
    disclaimer: 'Pecas para o avatar. Produtos e precos ficticios.',
    products: productsFromPieces(tops, 'TOP')
  },
  {
    id: 'calcas',
    theme: 'wardrobe',
    eyebrow: 'LINHA CALCA',
    title: 'Calcas',
    count: `${pants.length} calcas`,
    disclaimer: 'Pecas para o avatar. Produtos e precos ficticios.',
    products: productsFromPieces(pants, undefined)
  },
  {
    id: 'shorts-loja',
    theme: 'wardrobe',
    eyebrow: 'LINHA SHORTS',
    title: 'Shorts',
    count: `${shorts.length} shorts`,
    disclaimer: 'Pecas para o avatar. Produtos e precos ficticios.',
    products: productsFromPieces(shorts, undefined)
  },
  {
    id: 'saias',
    theme: 'wardrobe',
    eyebrow: 'LINHA SAIA',
    title: 'Saias',
    count: `${skirts.length} saias`,
    disclaimer: 'Pecas para o avatar. Produtos e precos ficticios.',
    products: productsFromPieces(skirts, undefined)
  }
]

export function wardrobeById(id) {
  return wardrobePieces.find((piece) => piece.id === id)
}

export const AVATAR_SLOTS = ['doll', 'eyes', 'hair', 'top', 'bottom']

export const AVATAR_SLOT_LABELS = {
  doll: 'Boneca',
  eyes: 'Olhos',
  hair: 'Cabelo',
  top: 'Blusa',
  bottom: 'Parte de baixo'
}

/** Canvas de referencia da boneca (mesma proporcao dos PNG em boneca/). */
export const AVATAR_STAGE = { width: 1024, height: 1536 }

/**
 * Posicao das pecas soltas (cabelo/roupa) sobre a boneca.
 * cx/cy: centro relativo ao palco; w: largura relativa ao palco.
 */
/** Boneca um pouco menor para casar com cabelo e roupas. */
export const AVATAR_DOLL_SCALE = 0.88

/** Marco no corpo da boneca (0 = topo do PNG, 1 = pes). */
export const AVATAR_DOLL_POINTS = {
  hairCenter: 0.158,
  /** Linha dos olhos no PNG da boneca (abaixo do topo da cabeca). */
  eyesLine: 0.181,
  topShoulder: 0.31,
  topHem: 0.448,
  skirtWaist: 0.48,
  shortsWaist: 0.48,
  pantsWaist: 0.44
}

export function avatarStageY(dollFraction) {
  const top = 1 - AVATAR_DOLL_SCALE
  return top + AVATAR_DOLL_SCALE * dollFraction
}

export const AVATAR_LAYER_LAYOUT = {
  doll: { scale: AVATAR_DOLL_SCALE, anchor: 'bottom' },
  eyes: {
    cx: 0.5,
    eyeLineY: avatarStageY(AVATAR_DOLL_POINTS.eyesLine),
    eyeBand: 0.48,
    // Largura da arte visível, sem contar a margem transparente dos PNGs.
    visibleW: 0.157
  },
  hair: { cx: 0.5, cy: avatarStageY(AVATAR_DOLL_POINTS.hairCenter), w: 0.53 },
  top: {
    cx: 0.5,
    shoulderY: avatarStageY(AVATAR_DOLL_POINTS.topShoulder),
    shoulderBand: 0.08,
    hemY: avatarStageY(AVATAR_DOLL_POINTS.topHem),
    w: 0.55
  }
}

/** Parte de baixo: ancora a cintura do recorte (nao a borda do PNG). */
export const AVATAR_BOTTOM_LAYOUT = {
  skirt: {
    cx: 0.5,
    waistY: avatarStageY(AVATAR_DOLL_POINTS.skirtWaist),
    waistBand: 0.22,
    w: 0.48
  },
  shorts: {
    cx: 0.5,
    waistY: avatarStageY(AVATAR_DOLL_POINTS.shortsWaist),
    waistBand: 0.24,
    w: 0.48
  },
  pants: {
    cx: 0.5,
    waistY: avatarStageY(AVATAR_DOLL_POINTS.pantsWaist),
    waistBand: 0.1,
    w: 0.48
  }
}

/** Layout fino para pecas com arte ja calibrada para a boneca. */
export const AVATAR_PIECE_LAYOUT = {
  'top-03': {
    cx: 0.5,
    waistY: avatarStageY(0.414),
    waistBand: 0.66,
    w: 0.511
  },
  'shorts-01': {
    cx: 0.5,
    waistY: avatarStageY(AVATAR_DOLL_POINTS.shortsWaist),
    waistBand: 0.08,
    w: 0.57
  }
}

export function avatarLayoutForPiece(slot, pieceId) {
  if (pieceId && AVATAR_PIECE_LAYOUT[pieceId]) {
    return AVATAR_PIECE_LAYOUT[pieceId]
  }
  if (slot === 'bottom') {
    if (pieceId?.startsWith('skirt-')) return AVATAR_BOTTOM_LAYOUT.skirt
    if (pieceId?.startsWith('shorts-')) return AVATAR_BOTTOM_LAYOUT.shorts
    if (pieceId?.startsWith('pants-')) return AVATAR_BOTTOM_LAYOUT.pants
    return AVATAR_BOTTOM_LAYOUT.skirt
  }
  return AVATAR_LAYER_LAYOUT[slot]
}