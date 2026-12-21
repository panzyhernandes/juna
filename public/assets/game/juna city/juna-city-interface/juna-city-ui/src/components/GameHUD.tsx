import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type { JunaServices, Panel, Settings } from "../types";
import type { JunaBridge } from "../bridge";
import { useAccount } from "../useAccount";
import {
  CityMapPanel,
  DialoguePanel,
  InventoryPanel,
  JunaCurrency,
  NotificationSystem,
  PlayerProfile,
  QuestPanel,
  SettingsPanel,
  ShopPanel,
} from "./panels";
import "./hud.css";
const labels: Record<Panel, string> = {
  inventory: "Inventário",
  map: "Mapa",
  quests: "Missões",
  shop: "Loja",
  profile: "Perfil",
  dialogue: "Conversa",
  settings: "Ajustes",
};
const icons: Record<string, string> = {
  inventory: "M5 8h14l1 13H4L5 8z M8 9V6a4 4 0 018 0v3",
  map: "M3 5l6-2 6 3 6-2v15l-6 2-6-3-6 2z M9 3v15m6-12v15",
  quests: "M6 3h12v18l-6-4-6 4z M9 8h6m-6 4h4",
  shop: "M3 10l2-6h14l2 6 M4 11v9h16v-9 M9 20v-6h5v6 M3 10q2 5 5 0 3 5 5 0 3 5 5 0 2 3 3 0",
  settings: "M4 6h16M4 12h16M4 18h16 M8 4v4m8 2v4m-7 2v4",
};
function Icon({ name }: { name: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width="23"
      height="23"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={icons[name]} />
    </svg>
  );
}
function preferences(): Settings {
  try {
    const p = JSON.parse(localStorage.getItem("juna.ui.preferences") || "{}");
    return {
      sound: p.sound !== false,
      reducedMotion:
        p.reducedMotion ??
        matchMedia("(prefers-reduced-motion: reduce)").matches,
    };
  } catch {
    return { sound: true, reducedMotion: false };
  }
}
export function GameHUD({
  services,
  bridge,
}: {
  services: JunaServices;
  bridge: JunaBridge;
}) {
  const world = useSyncExternalStore(bridge.subscribe, bridge.get);
  const [panel, setPanel] = useState<Panel | null>(null),
    [closing, setClosing] = useState(false),
    [prefs, setPrefs] = useState(preferences);
  const [notices, setNotices] = useState<{ id: number; text: string }[]>([]),
    seq = useRef(0),
    dialog = useRef<HTMLDialogElement>(null),
    timers = useRef(new Set<ReturnType<typeof setTimeout>>());
  const handle = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const dismiss = useCallback(
    (id: number) => setNotices((n) => n.filter((m) => m.id !== id)),
    [],
  );
  const notify = useCallback(
    (text: string) => {
      const id = ++seq.current;
      setNotices((n) => [...n.slice(-2), { id, text }]);
      const t = setTimeout(() => {
        dismiss(id);
        timers.current.delete(t);
      }, 6500);
      timers.current.add(t);
    },
    [dismiss],
  );
  const account = useAccount(services, bridge, notify);
  const close = useCallback(() => {
    clearTimeout(handle.current);
    setClosing(true);
    handle.current = setTimeout(
      () => {
        setPanel(null);
        setClosing(false);
      },
      prefs.reducedMotion ? 0 : 160,
    );
  }, [prefs.reducedMotion]);
  const open = useCallback(
    (p: Panel | null) => {
      if (!p) {
        close();
        return;
      }
      clearTimeout(handle.current);
      setClosing(false);
      setPanel(p);
    },
    [close],
  );
  useEffect(() => bridge.on("panel", open), [bridge, open]);
  const blocked = panel !== null;
  useEffect(() => {
    if (!blocked) return;
    const el = dialog.current;
    el?.showModal();
    bridge.emit("blocked", true);
    return () => {
      el?.close();
      bridge.emit("blocked", false);
    };
  }, [blocked, bridge]);
  useEffect(() => {
    bridge.emit("settings", prefs);
    try {
      localStorage.setItem("juna.ui.preferences", JSON.stringify(prefs));
    } catch {
      /* optional persistence */
    }
  }, [prefs, bridge]);
  useEffect(
    () => () => {
      clearTimeout(handle.current);
      timers.current.forEach(clearTimeout);
    },
    [],
  );
  const nav = ["inventory", "map", "quests", "shop"] as const;
  const quest = account.data?.quests.find((q) => !q.claimed);
  return (
    <div className={"jc-ui" + (prefs.reducedMotion ? " jc-still" : "")}>
      <header className="jc-top">
        <div className="jc-brand">
          <span className="jc-monogram" aria-hidden="true">
            J
          </span>
          <div>
            <strong>Juna City</strong>
            <small>{world.district}</small>
          </div>
        </div>
        <div className="jc-tools">
          <button
            onClick={() => open("profile")}
            aria-label="Abrir perfil e carteira"
          >
            <JunaCurrency balance={account.data?.balance} />
          </button>
          <button
            className="jc-avatar"
            onClick={() => open("profile")}
            aria-label="Perfil"
          >
            {account.data?.player.avatar ? (
              <img alt="" src={account.data.player.avatar} />
            ) : (
              account.data?.player.name.slice(0, 1) || "♙"
            )}
          </button>
          <button aria-label="Ajustes" onClick={() => open("settings")}>
            <Icon name="settings" />
          </button>
        </div>
      </header>
      {quest && (
        <button className="jc-tracker" onClick={() => open("quests")}>
          <small>✦ Missão atual</small>
          <strong>{quest.title}</strong>
          <progress
            aria-label="Progresso da missão atual"
            max={quest.target || 1}
            value={quest.current}
          />
        </button>
      )}
      <nav className="jc-nav" aria-label="Menus do jogo">
        {nav.map((n) => (
          <button key={n} onClick={() => open(n)}>
            <Icon name={n} />
            <span>{labels[n]}</span>
          </button>
        ))}
      </nav>
      {!blocked && <NotificationSystem items={notices} dismiss={dismiss} />}
      {panel && (
        <dialog
          ref={dialog}
          className={"jc-dialog" + (closing ? " jc-closing" : "")}
          aria-labelledby="jc-title"
          onCancel={(e) => {
            e.preventDefault();
            close();
          }}
          onClick={(e) => {
            if (e.target === dialog.current) {
              const r = dialog.current.getBoundingClientRect();
              if (
                e.clientX < r.left ||
                e.clientX > r.right ||
                e.clientY < r.top ||
                e.clientY > r.bottom
              )
                close();
            }
          }}
        >
          <header>
            <h2 id="jc-title">{labels[panel]}</h2>
            <button autoFocus aria-label="Fechar painel" onClick={close}>
              ×
            </button>
          </header>
          {panel === "map" ? (
            <CityMapPanel
              world={world}
              route={(id) => {
                bridge.emit("waypoint", id);
                close();
              }}
            />
          ) : panel === "settings" ? (
            <SettingsPanel value={prefs} change={setPrefs} />
          ) : panel === "dialogue" ? (
            <DialoguePanel
              dialogue={world.dialogue}
              answer={(id) => {
                if (world.dialogue) {
                  open(null);
                  bridge.emit("answer", {
                    dialogueId: world.dialogue.id,
                    choiceId: id,
                  });
                }
              }}
            />
          ) : !account.data ? (
            <p role="status">
              {account.error || "Carregando conta…"}{" "}
              {account.error && (
                <button onClick={account.refresh}>Tentar novamente</button>
              )}
            </p>
          ) : panel === "profile" ? (
            <PlayerProfile data={account.data} />
          ) : panel === "inventory" ? (
            <InventoryPanel data={account.data} />
          ) : panel === "quests" ? (
            <QuestPanel
              data={account.data}
              busy={account.busy}
              act={account.act}
            />
          ) : (
            <ShopPanel
              data={account.data}
              busy={account.busy}
              act={account.act}
            />
          )}
          <NotificationSystem items={notices} dismiss={dismiss} />
        </dialog>
      )}
    </div>
  );
}
