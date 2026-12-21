Juna City | Orthogonal urban tiles
Grid: 32 x 32 pixels, 10 columns, zero spacing and margin.
Use road and pavement tiles on the Ground layer. Place markings, damage and props on transparent detail layers above it. Tile properties in the tileset list each asset name. N/E/S/W denote open road ends; use matching marking families across joins. Rotation suffixes 0–3 indicate clockwise quarter turns.

Tiled: open example-map.json for a sample street layout. To reuse the standalone tileset in your own orthogonal map, add juna-city.tsj. Keep the PNG next to it.

Phaser 3: copy the PNG and example-map.json into your asset directory. Set pixelArt: true in your game configuration. Example scene methods:

preload() {
  this.load.image('streets', 'assets/juna-city.png');
  this.load.tilemapTiledJSON('city', 'assets/example-map.json');
}

create() {
  const map = this.make.tilemap({ key: 'city' });
  const streets = map.addTilesetImage('JunaCity', 'streets');
  map.createLayer('Ground', streets, 0, 0);
  map.createLayer('Details', streets, 0, 0);
}

The example map embeds tileset metadata. When exporting another JSON map for Phaser, embed its tileset as well.
