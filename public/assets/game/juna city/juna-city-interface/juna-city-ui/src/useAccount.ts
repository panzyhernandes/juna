import { useCallback, useEffect, useRef, useState } from "react";
import type { AccountView, Action, JunaServices } from "./types";
import type { JunaBridge } from "./bridge";
export function useAccount(
  api: JunaServices,
  bridge: JunaBridge,
  notify: (s: string) => void,
) {
  const [data, setData] = useState<AccountView | null>(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const session = useRef(0),
    pending = useRef(false),
    request = useRef<AbortController | null>(null);
  const keys = useRef(new Map<string, string>()),
    receipts = useRef(new Set<string>());
  const refresh = useCallback(async () => {
    request.current?.abort();
    const ctrl = new AbortController();
    request.current = ctrl;
    try {
      const account = await api.read(ctrl.signal);
      if (!ctrl.signal.aborted) {
        setData(account);
        setError("");
      }
    } catch {
      if (!ctrl.signal.aborted) {
        setError("Não foi possível atualizar a conta.");
        setData(null);
      }
    }
  }, [api]);
  useEffect(() => {
    setData(null);
    setBusy(false);
    pending.current = false;
    keys.current.clear();
    receipts.current.clear();
    void refresh();
    const off = api.subscribe?.(refresh),
      offWorld = bridge.on("invalidate", refresh);
    return () => {
      session.current++;
      request.current?.abort();
      off?.();
      offWorld();
    };
  }, [api, bridge, refresh]);
  async function act(action: Action) {
    if (!data || pending.current) return;
    const epoch = session.current,
      label = action.kind + "/" + action.id;
    const key = keys.current.get(label) ?? crypto.randomUUID();
    keys.current.set(label, key);
    pending.current = true;
    setBusy(true);
    try {
      const receipt = await api.transact(action, key);
      if (epoch !== session.current) return;
      if (!receipt.confirmed || !receipt.id) {
        notify(
          "Operação sem confirmação. Consulte a conta antes de tentar novamente.",
        );
        await refresh();
        return;
      }
      if (!receipts.current.has(receipt.id)) {
        receipts.current.add(receipt.id);
        notify(receipt.message);
      }
      await refresh();
      if (epoch === session.current) keys.current.delete(label);
    } catch {
      if (epoch === session.current) {
        notify("Falha ao confirmar a operação. Confira o saldo atualizado.");
        await refresh();
      }
    } finally {
      if (epoch === session.current) {
        pending.current = false;
        setBusy(false);
      }
    }
  }
  return { data, error, busy, refresh, act };
}
