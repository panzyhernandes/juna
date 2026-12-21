import { useState } from "react";
import { categories } from "../types";
import type {
  AccountView,
  Action,
  Dialogue,
  Item,
  Settings,
  World,
} from "../types";
type Actions = { data: AccountView; busy: boolean; act: (a: Action) => void };
const format = new Intl.NumberFormat("pt-BR");
export function JunaCurrency({ balance }: { balance?: number }) {
  return (
    <span className="jc-money">
      <i aria-hidden="true">✦</i>
      <span aria-label="Moedas Juna">
        {balance === undefined ? "—" : format.format(balance)}
      </span>
    </span>
  );
}
export function PlayerProfile({ data }: { data: AccountView }) {
  return (
    <div className="jc-profile">
      {data.player.avatar && <img src={data.player.avatar} alt="" />}
      <h3>{data.player.name}</h3>
      <dl>
        <dt>Carteira Juna</dt>
        <dd>
          <JunaCurrency balance={data.balance} />
        </dd>
        <dt>Peças no inventário</dt>
        <dd>{data.inventory.reduce((a, b) => a + b.quantity, 0)}</dd>
      </dl>
    </div>
  );
}
function Product({ item }: { item: Item }) {
  return (
    <>
      {item.image && <img className="jc-item-image" alt="" src={item.image} />}
      <span>
        <small>{item.category}</small>
        <strong>{item.name}</strong>
      </span>
    </>
  );
}
export function InventoryPanel({ data }: { data: AccountView }) {
  const [category, set] = useState<string>("Tudo");
  const items = data.inventory.filter(
    (i) => category === "Tudo" || i.category === category,
  );
  return (
    <>
      <div className="jc-chips">
        {["Tudo", ...categories].map((c) => (
          <button key={c} aria-pressed={category === c} onClick={() => set(c)}>
            {c}
          </button>
        ))}
      </div>
      <ul className="jc-items">
        {items.map((i) => (
          <li key={i.id}>
            <Product item={i} />
            <b>×{i.quantity}</b>
          </li>
        ))}
      </ul>
      {!items.length && <p>Nenhuma peça nesta categoria.</p>}
    </>
  );
}
export function CityMapPanel({
  world,
  route,
}: {
  world: World;
  route: (id: string) => void;
}) {
  const [id, set] = useState("");
  const selected = world.markers.find((m) => m.id === id);
  return (
    <>
      <div
        className="jc-map"
        style={
          world.mapImage
            ? { backgroundImage: "url(" + JSON.stringify(world.mapImage) + ")" }
            : {}
        }
      >
        {world.player && (
          <span
            className="jc-position"
            aria-label="Sua posição"
            style={{ left: world.player.x + "%", top: world.player.y + "%" }}
          >
            ●
          </span>
        )}
        {world.markers.map((m) => (
          <button
            key={m.id}
            className={"jc-pin " + (m.kind === "missão" ? "quest" : "")}
            aria-label={m.name}
            aria-pressed={id === m.id}
            style={{ left: m.x + "%", top: m.y + "%" }}
            onClick={() => set(m.id)}
          >
            {m.kind === "missão" ? "✦" : "⌂"}
          </button>
        ))}
      </div>
      <label className="jc-field">
        Destino
        <select value={id} onChange={(e) => set(e.target.value)}>
          <option value="">Selecione no mapa</option>
          {world.markers.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name} · {m.kind}
            </option>
          ))}
        </select>
      </label>
      <button
        className="jc-primary"
        disabled={!selected}
        onClick={() => selected && route(selected.id)}
      >
        Marcar destino
      </button>
    </>
  );
}
export function QuestPanel({ data, busy, act }: Actions) {
  return (
    <div className="jc-stack">
      {!data.quests.length && <p>Nenhuma missão disponível.</p>}
      {data.quests.map((q) => (
        <article key={q.id}>
          <strong>{q.title}</strong>
          <p>{q.description}</p>
          <progress
            aria-label={q.title}
            value={q.current}
            max={q.target || 1}
          />
          <div className="jc-row">
            <small>
              {q.current} / {q.target}
            </small>
            {q.claimed ? (
              <b>Resgatada</b>
            ) : (
              q.claimable && (
                <button
                  disabled={busy}
                  onClick={() => act({ kind: "claim", id: q.id })}
                >
                  Resgatar recompensa
                </button>
              )
            )}
          </div>
        </article>
      ))}
    </div>
  );
}
export function ShopPanel({ data, busy, act }: Actions) {
  return (
    <>
      <div className="jc-row">
        Sua carteira <JunaCurrency balance={data.balance} />
      </div>
      <ul className="jc-items">
        {data.offers.map((i) => (
          <li key={i.id}>
            <Product item={i} />
            <button
              disabled={busy || data.balance < i.price}
              aria-label={"Comprar " + i.name + " por " + i.price + " moedas"}
              onClick={() => act({ kind: "buy", id: i.id })}
            >
              Comprar · {format.format(i.price)} ✦
            </button>
          </li>
        ))}
      </ul>
      {!data.offers.length && <p>A loja está sem ofertas.</p>}
    </>
  );
}
export function DialoguePanel({
  dialogue,
  answer,
}: {
  dialogue: Dialogue | null;
  answer: (id: string) => void;
}) {
  if (!dialogue) return <p>Nenhuma conversa em andamento.</p>;
  return (
    <>
      <small>{dialogue.speaker}</small>
      <p className="jc-speech">{dialogue.text}</p>
      <div className="jc-stack">
        {dialogue.choices.map((c) => (
          <button key={c.id} onClick={() => answer(c.id)}>
            {c.label}
          </button>
        ))}
      </div>
    </>
  );
}
export function SettingsPanel({
  value,
  change,
}: {
  value: Settings;
  change: (s: Settings) => void;
}) {
  return (
    <div className="jc-stack">
      {(
        [
          ["sound", "Som do jogo"],
          ["reducedMotion", "Reduzir animações"],
        ] as const
      ).map(([k, label]) => (
        <label className="jc-toggle" key={k}>
          {label}
          <input
            type="checkbox"
            checked={value[k]}
            onChange={(e) => change({ ...value, [k]: e.target.checked })}
          />
        </label>
      ))}
    </div>
  );
}
export function NotificationSystem({
  items,
  dismiss,
}: {
  items: { id: number; text: string }[];
  dismiss: (id: number) => void;
}) {
  return (
    <div className="jc-notices" aria-live="polite" aria-atomic="false">
      {items.map((n) => (
        <div key={n.id}>
          <span>{n.text}</span>
          <button
            aria-label="Dispensar notificação"
            onClick={() => dismiss(n.id)}
          >
            ×
          </button>
        </div>
      ))}
    </div>
  );
}
