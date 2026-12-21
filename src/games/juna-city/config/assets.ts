const root = '/assets/game/juna%20city'
const buildings = `${root}/juna-city-buildings/buildings`
const props = `${root}/juna-city-urban-props`
const interiors = `${root}/juna-city-interiors`
const characters = `${root}/juna-city-personagens`

export const cityAssets = {
  tiles: `${root}/juna-city-tileset/juna-city.png`,
  walk: `${root}/juna-walk.png`,
  preview: `${root}/juna-city-interface/juna-city-ui/demo/assets/plaza.png`,
  npcs: {
    luna: `${characters}/luna-fotografa.png`,
    yara: `${characters}/yara-estilista.png`,
    mei: `${characters}/mei-maquiadora.png`,
    nico: `${characters}/nico-designer-de-tenis.png`,
    davi: `${characters}/davi-barista.png`,
    celina: `${characters}/celina-costureira.png`,
  },
  furniture: {
    dresses: `${interiors}/fashion-boutique/clothing-rack-with-dresses.png`,
    shirts: `${interiors}/fashion-boutique/clothing-rack-with-shirts.png`,
    mannequin: `${interiors}/fashion-boutique/fashion-mannequin.png`,
    boutiqueCounter: `${interiors}/fashion-boutique/boutique-checkout-counter.png`,
    perfume: `${interiors}/beauty-cosmetics/perfume-display-cabinet.png`,
    vanity: `${interiors}/beauty-cosmetics/illuminated-vanity-mirror.png`,
    palette: `${interiors}/beauty-cosmetics/makeup-palette-display.png`,
    cosmeticCounter: `${interiors}/beauty-cosmetics/cosmetic-counter.png`,
    jewelry: `${interiors}/accessories/jewelry-display-cabinet.png`,
    handbags: `${interiors}/accessories/handbag-shelves.png`,
    showcase: `${interiors}/accessories/accessory-showcase.png`,
    sunglasses: `${interiors}/accessories/sunglasses-display.png`,
    sewing: `${interiors}/atelier/sewing-machine.png`,
    fabric: `${interiors}/atelier/fabric-rolls.png`,
    threads: `${interiors}/atelier/thread-storage-shelf.png`,
    atelierTable: `${interiors}/atelier/fabric-cutting-table.png`,
    cafeTable: `${interiors}/general-interiors/cafe-table-and-chairs.png`,
    cafeCounter: `${interiors}/general-interiors/restaurant-counter.png`,
    cabinets: `${interiors}/general-interiors/kitchen-cabinets.png`,
    plant: `${interiors}/general-furniture/decorative-plant.png`,
    sofa: `${interiors}/general-furniture/sofa.png`,
  },
  scenery: {
    fashion: `${buildings}/01-clothing-boutique.png`,
    beauty: `${buildings}/04-cosmetics.png`,
    accessories: `${buildings}/05-jewelry-accessories.png`,
    atelier: `${buildings}/09-fashion-atelier.png`,
    home: `${buildings}/13-modern-house.png`,
    cafe: `${buildings}/15-coffee-shop.png`,
    tree: `${props}/vegetation/flowering-tree.png`,
    garden: `${props}/vegetation/flower-bed.png`,
    hedge: `${props}/vegetation/hedge.png`,
    fountain: `${props}/street-furniture/fountain.png`,
    bench: `${props}/street-furniture/wood-bench.png`,
    lamp: `${props}/lighting-signs/classic-lamp.png`,
  },
} as const

export type SceneryKey = keyof typeof cityAssets.scenery
export type FurnitureKey = keyof typeof cityAssets.furniture
export type NpcSpriteKey = keyof typeof cityAssets.npcs
