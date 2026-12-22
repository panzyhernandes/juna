type PlazaHooks = {
  enable: () => void
  disable: () => void
}

export function createArchitectMode(initial = false) {
  let active = initial
  let plaza: PlazaHooks | null = null
  const listeners = new Set<() => void>()

  const publish = () => {
    for (const listener of listeners) listener()
  }

  const apply = () => {
    if (!plaza) return
    if (active) plaza.enable()
    else plaza.disable()
  }

  return {
    read: () => active,
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => { listeners.delete(listener) }
    },
    registerPlaza(hooks: PlazaHooks) {
      plaza = hooks
      apply()
    },
    setActive(next: boolean) {
      if (active === next) return
      active = next
      apply()
      publish()
    },
    toggle() {
      this.setActive(!active)
    },
  }
}

export type ArchitectMode = ReturnType<typeof createArchitectMode>