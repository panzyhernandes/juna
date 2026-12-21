JUNA CITY / BUILDINGS
22 individual PNGs. Use nearest-neighbor sampling, pixelArt: true, and integer zoom for crisp edges. Front doors face south. The catalog is for reference only.

Tiled: create a 32 x 32 orthogonal map. Add buildings.tsj as an external image-collection tileset, then place buildings as tile objects on an object layer. The tileset uses a bottom-center placement anchor. Each tile includes editable footprint and entrance rectangles in its collision editor.

Phaser 3: use buildings.json as a manifest and load each image separately with this.load.image(entry.key, baseURL + entry.image). Place sprites with setOrigin(0, 0) when using the supplied local rectangles. Add the sprite's top-left world coordinates to each shape's local x and y. Use footprint as a solid body and entrance as an overlap trigger checked before resolving collisions. Shapes are starting bounds and can be tuned to your character's foot collider. These PNGs and metadata do not install physics or scene transitions.
