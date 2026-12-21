import type { Dialogue, Panel, Settings, World } from "./types";
// Create one bridge per game. No global event bus or account data in world state.
export function createJunaBridge(initial: World) {
  let world = initial;
  const listeners = new Set<() => void>();
  type Events = {
    panel: Panel | null;
    blocked: boolean;
    waypoint: string;
    answer: { dialogueId: string; choiceId: string };
    settings: Settings;
    invalidate: undefined;
  };
  const bus = new EventTarget();
  function on<K extends keyof Events>(key: K, fn: (value: Events[K]) => void) {
    const listener = (event: Event) =>
      fn((event as CustomEvent<Events[K]>).detail);
    bus.addEventListener(key, listener);
    return () => bus.removeEventListener(key, listener);
  }
  function emit<K extends keyof Events>(key: K, value: Events[K]) {
    bus.dispatchEvent(new CustomEvent(key, { detail: value }));
  }
  function update(patch: Partial<World>) {
    world = { ...world, ...patch };
    listeners.forEach((fn) => fn());
  }
  function talk(dialogue: Dialogue) {
    update({ dialogue });
    emit("panel", "dialogue");
  }
  return {
    get: () => world,
    subscribe: (fn: () => void) => {
      listeners.add(fn);
      return () => {
        listeners.delete(fn);
      };
    },
    update,
    on,
    emit,
    talk,
  };
}
export type JunaBridge = ReturnType<typeof createJunaBridge>;
