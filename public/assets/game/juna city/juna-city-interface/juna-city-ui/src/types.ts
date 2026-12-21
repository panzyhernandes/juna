export const categories = [
  "Roupas",
  "Sapatos",
  "Bolsas",
  "Acessórios",
  "Maquiagem",
] as const;
export type Category = (typeof categories)[number];
export type Item = {
  id: string;
  name: string;
  category: Category;
  image?: string;
};
export type Marker = {
  id: string;
  name: string;
  kind: "local" | "missão";
  x: number;
  y: number;
};
export type Quest = {
  id: string;
  title: string;
  description: string;
  current: number;
  target: number;
  claimable: boolean;
  claimed: boolean;
};
export interface AccountView {
  player: { name: string; avatar?: string };
  balance: number;
  inventory: (Item & { quantity: number })[];
  offers: (Item & { price: number })[];
  quests: Quest[];
}
export type Action = { kind: "buy" | "claim"; id: string };
export type Receipt = { confirmed: boolean; id: string; message: string };
// Implement with the game's existing authenticated client. The server owns all balances.
export interface JunaServices {
  read(signal: AbortSignal): Promise<AccountView>;
  transact(action: Action, idempotencyKey: string): Promise<Receipt>;
  subscribe?(invalidate: () => void): () => void;
}
export type Panel =
  "profile" | "inventory" | "map" | "quests" | "dialogue" | "shop" | "settings";
export type Dialogue = {
  id: string;
  speaker: string;
  text: string;
  choices: { id: string; label: string }[];
};
export type Settings = { sound: boolean; reducedMotion: boolean };
export type World = {
  district: string;
  markers: Marker[];
  dialogue: Dialogue | null;
  player?: { x: number; y: number };
  mapImage?: string;
};
