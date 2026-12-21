import Phaser from "phaser";
import type { JunaBridge } from "../src";
import plaza from "./assets/plaza.png";
import walk from "./assets/juna-walk.png";
export { plaza };
export function startGame(
  parent: HTMLElement,
  bridge: JunaBridge,
  visit: () => void,
) {
  let blocked = false;
  class Plaza extends Phaser.Scene {
    preload() {
      this.load.image("plaza", plaza);
      this.load.spritesheet("juna", walk, { frameWidth: 32, frameHeight: 48 });
    }
    create() {
      this.add.image(0, 0, "plaza").setOrigin(0);
      const hero = this.add.sprite(430, 317, "juna", 1),
        npc = this.add.sprite(602, 254, "juna", 1).setTint(0xf2c3a9);
      const bubble = this.add
        .text(npc.x, npc.y - 42, "Lia · Conversar", {
          fontFamily: "sans-serif",
          fontSize: "12px",
          color: "#382944",
          backgroundColor: "#fff0d9",
          padding: { x: 6, y: 4 },
        })
        .setOrigin(0.5)
        .setInteractive();
      const talk = () => {
        if (!blocked)
          bridge.talk({
            id: "lia",
            speaker: "Lia · Ateliê",
            text: "Estou preparando a primeira coleção da cidade. Quer conhecer o ateliê?",
            choices: [
              { id: "visit", label: "Conhecer a coleção" },
              { id: "later", label: "Até mais" },
            ],
          });
      };
      npc.setInteractive().on("pointerdown", talk);
      bubble.on("pointerdown", talk);
      ["down", "up", "left", "right"].forEach((key, i) =>
        this.anims.create({
          key,
          frames: this.anims.generateFrameNumbers("juna", {
            start: i * 4,
            end: i * 4 + 3,
          }),
          frameRate: 8,
          repeat: -1,
        }),
      );
      const keys = this.input.keyboard!.createCursorKeys();
      let target: Phaser.Math.Vector2 | null = null;
      const dest = this.add
        .text(0, 0, "◆", { color: "#67359d", fontSize: "24px" })
        .setOrigin(0.5)
        .setVisible(false);
      this.input.on(
        "pointerdown",
        (p: Phaser.Input.Pointer, objs: unknown[]) => {
          if (!blocked && !objs.length)
            target = new Phaser.Math.Vector2(p.worldX, p.worldY);
        },
      );
      const kb = this.input.keyboard!;
      const offs = [
        bridge.on("blocked", (v) => {
          blocked = v;
          target = null;
          kb.resetKeys();
          kb.enabled = !v;
          this.input.enabled = !v;
        }),
        bridge.on("settings", (s) => {
          this.sound.mute = !s.sound;
        }),
        bridge.on("answer", (a) => {
          if (a.dialogueId === "lia" && a.choiceId === "visit") visit();
          bridge.update({ dialogue: null });
        }),
        bridge.on("waypoint", (id) => {
          const m = bridge.get().markers.find((m) => m.id === id);
          if (m) dest.setPosition(m.x * 9.6, m.y * 6.4).setVisible(true);
        }),
      ];
      kb.on("keydown-SPACE", () => {
        if (Phaser.Math.Distance.BetweenPoints(hero, npc) < 110) talk();
      });
      this.events.once("shutdown", () => offs.forEach((off) => off()));
      this.cameras.main
        .setBounds(0, 0, 960, 640)
        .startFollow(hero, true, 0.15, 0.15);
      const zoom = () =>
        this.cameras.main.setZoom(
          Math.max(1.25, this.scale.width / 960, this.scale.height / 640),
        );
      zoom();
      this.scale.on("resize", zoom);
      this.events.once("shutdown", () => this.scale.off("resize", zoom));
      let elapsed = 0;
      this.events.on("update", (_t: number, dt: number) => {
        if (blocked) {
          hero.anims.stop();
          return;
        }
        let x = Number(keys.right.isDown) - Number(keys.left.isDown),
          y = Number(keys.down.isDown) - Number(keys.up.isDown);
        if (x || y) target = null;
        else if (target) {
          x = target.x - hero.x;
          y = target.y - hero.y;
          if (Math.hypot(x, y) < 3) {
            target = null;
            x = y = 0;
          }
        }
        const len = Math.hypot(x, y);
        if (!len) {
          hero.anims.stop();
          return;
        }
        const step = Math.min(dt, 50) * 0.12;
        hero.x = Phaser.Math.Clamp(hero.x + (x / len) * step, 12, 948);
        hero.y = Phaser.Math.Clamp(hero.y + (y / len) * step, 23, 616);
        hero.play(
          Math.abs(x) > Math.abs(y)
            ? x < 0
              ? "left"
              : "right"
            : y < 0
              ? "up"
              : "down",
          true,
        );
        elapsed += dt;
        if (elapsed >= 160) {
          elapsed = 0;
          bridge.update({ player: { x: hero.x / 9.6, y: hero.y / 6.4 } });
        }
      });
    }
  }
  return new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    pixelArt: true,
    backgroundColor: "#d6d4c4",
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: parent.clientWidth,
      height: parent.clientHeight,
    },
    scene: Plaza,
    audio: { noAudio: true },
  });
}
