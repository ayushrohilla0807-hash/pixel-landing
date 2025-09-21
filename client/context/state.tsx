import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from "react";
import type { Ambulance, AppState, Doctor, UpdateRequest } from "@shared/api";

interface StateCtx {
  state: AppState | null;
  update: (req: UpdateRequest<Ambulance | Doctor>) => Promise<void>;
}

const StateContext = createContext<StateCtx | null>(null);

export function StateProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState | null>(null);

  useEffect(() => {
    fetch("/api/state").then((r) => r.json()).then(setState).catch(() => {});
    const es = new EventSource("/api/sse");
    es.onmessage = (ev) => {
      try {
        const data = JSON.parse(ev.data) as AppState;
        setState(data);
      } catch {}
    };
    es.onerror = () => {
      es.close();
    };
    return () => es.close();
  }, []);

  async function update(req: UpdateRequest<Ambulance | Doctor>) {
    await fetch("/api/state/update", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(req) });
  }

  const value = useMemo(() => ({ state, update }), [state]);
  return <StateContext.Provider value={value}>{children}</StateContext.Provider>;
}

export function useAppState() {
  const ctx = useContext(StateContext);
  if (!ctx) throw new Error("useAppState must be used within StateProvider");
  return ctx;
}
