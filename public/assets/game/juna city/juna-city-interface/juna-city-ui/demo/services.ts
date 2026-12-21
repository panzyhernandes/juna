import type { AccountView, JunaServices, Receipt } from "../src";
import avatar from "./assets/avatar.png";
export function developmentAccount() {
  if (!import.meta.env.DEV)
    throw Error("Fonte disponível somente no desenvolvimento.");
  const item = {
    id: "lenco",
    name: "Lenço de seda",
    category: "Acessórios" as const,
  };
  const data: AccountView = {
    player: { name: "Juna", avatar },
    balance: 120,
    inventory: [
      {
        id: "jaqueta",
        name: "Jaqueta lavanda",
        category: "Roupas",
        quantity: 1,
      },
    ],
    offers: [{ ...item, price: 35 }],
    quests: [
      {
        id: "visita",
        title: "Conheça o ateliê",
        description: "Converse com Lia sobre a primeira coleção.",
        current: 0,
        target: 1,
        claimable: false,
        claimed: false,
      },
    ],
  };
  const listeners = new Set<() => void>(),
    receipts = new Map<string, Receipt>();
  const api: JunaServices = {
    read: async () => structuredClone(data),
    subscribe: (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    transact: async (action, key) => {
      const prior = receipts.get(key);
      if (prior) return prior;
      let message: string;
      if (
        action.kind === "buy" &&
        action.id === item.id &&
        data.balance >= 35
      ) {
        data.balance -= 35;
        const owned = data.inventory.find((i) => i.id === item.id);
        if (owned) owned.quantity++;
        else data.inventory.push({ ...item, quantity: 1 });
        message = "Lenço adicionado ao inventário.";
      } else if (
        action.kind === "claim" &&
        action.id === "visita" &&
        data.quests[0].claimable &&
        !data.quests[0].claimed
      ) {
        data.quests[0].claimed = true;
        data.quests[0].claimable = false;
        data.balance += 20;
        message = "Recompensa recebida · 20 moedas.";
      } else throw Error("Operação indisponível.");
      const receipt = { id: key, confirmed: true, message };
      receipts.set(key, receipt);
      return receipt;
    },
  };
  return {
    api,
    visit() {
      data.quests[0].current = 1;
      if (!data.quests[0].claimed) data.quests[0].claimable = true;
      listeners.forEach((fn) => fn());
    },
  };
}
