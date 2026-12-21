Juna City Urban Props
Use props.tsj in Tiled as an image collection for an orthogonal 32 px map, placing tile objects on object layers. Keep the six asset directories beside the TSJ. The placement anchor is bottom-center.
For Phaser 3 use props.json as a manifest. In preload, iterate over its props array and call this.load.image(prop.key, assetBase + prop.image). Place with this.add.image(x, y, key).setOrigin(0.5, 1). Use nearest-neighbor rendering and integer zoom for sharp pixels.
