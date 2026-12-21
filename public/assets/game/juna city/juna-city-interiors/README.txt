Juna City Interiors | 32 px grid
Place furniture as separate objects. Use wall props on a wall layer and foreground objects on a depth-sorted layer where the player can walk behind them.
Tiled: add interiors.tsj as an external image-collection tileset to an orthogonal map. Place tile objects on object layers. Keep the category folders beside the TSJ. The anchor is bottom center.
Phaser 3: import interiors.json as a manifest. From preload(), iterate through manifest.props and call this.load.image('interior/' + p.key, assetBase + p.image). Place sprites with this.add.image(x, y, 'interior/' + p.key).setOrigin(0.5, 1). Use nearest-neighbor rendering and integer zoom.
The pack contains artwork and placement metadata. Define collision and interaction zones in the room map to suit the arrangement of furniture.
