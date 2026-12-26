import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { TWEAKS, PROFILES, type ProfileId } from "./tweaks";

export type Accent = "gold" | "ice" | "blue" | "green" | "red";

export interface RestorePoint { id: string; name: string; date: number; applied: Record<string, boolean>; }
export interface LogEntry { id: string; date: number; text: string; }

interface State {
  applied: Record<string, boolean>;
  profile: ProfileId | null;
  lastScan: number | null;
  restorePoints: RestorePoint[];
  log: LogEntry[];
  accent: Accent;
  autoRestore: boolean;
  confirmProfile: boolean;
}

const DEFAULT: State = { applied: {}, profile: null, lastScan: null, restorePoints: [], log: [], accent: "gold", autoRestore: true, confirmProfile: true };
const KEY = "fixovsky-preview-v1";
const uid = () => Math.random().toString(36).slice(2, 10);
const tweakName = (id: string) => TWEAKS.find((t) => t.id === id)?.name ?? id;

function useStoreValue() {
  const [s, setS] = useState<State>(DEFAULT);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setS({ ...DEFAULT, ...JSON.parse(raw) });
    } catch { /* ignore */ }
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* ignore */ }
  }, [s, ready]);
  useEffect(() => { document.documentElement.dataset["accent"] = s.accent; }, [s.accent]);

  const addLog = (st: State, text: string): State => ({ ...st, log: [{ id: uid(), date: Date.now(), text }, ...st.log].slice(0, 50) });
  const snapshot = (st: State, name: string): State => ({ ...st, restorePoints: [{ id: uid(), name, date: Date.now(), applied: { ...st.applied } }, ...st.restorePoints] });

  const setTweak = useCallback((id: string, on: boolean) => {
    setS((st) => addLog({ ...st, profile: "custom", applied: { ...st.applied, [id]: on } }, `${on ? "Applied" : "Undid"}: ${tweakName(id)}`));
  }, []);

  const applyMany = useCallback((ids: string[], label: string) => {
    setS((st) => {
      let n = st.autoRestore ? snapshot(st, `Before ${label}`) : st;
      const applied = { ...n.applied };
      ids.forEach((i) => (applied[i] = true));
      n = { ...n, applied };
      return addLog(n, `Applied ${ids.length} tweak${ids.length === 1 ? "" : "s"} (${label})`);
    });
    toast.success(`Applied ${ids.length} tweak${ids.length === 1 ? "" : "s"}`, { description: "Preview only — nothing changed on your PC." });
  }, []);

  const applyProfile = useCallback((pid: ProfileId) => {
    const p = PROFILES.find((x) => x.id === pid)!;
    setS((st) => {
      let n = st.autoRestore ? snapshot(st, `Before ${p.name} profile`) : st;
      const applied: Record<string, boolean> = {};
      p.tweaks.forEach((i) => (applied[i] = true));
      n = { ...n, applied: pid === "custom" ? n.applied : applied, profile: pid };
      return addLog(n, `Switched to ${p.name} profile`);
    });
    toast.success(`${p.name} profile active`, { description: "Preview only — nothing changed on your PC." });
  }, []);

  const scan = useCallback(() => {
    setS((st) => addLog({ ...st, lastScan: Date.now() }, "Ran a PC scan"));
  }, []);

  const createRestorePoint = useCallback((name: string) => {
    setS((st) => addLog(snapshot(st, name || "Manual restore point"), `Created restore point "${name || "Manual restore point"}"`));
    toast.success("Restore point saved");
  }, []);

  const restore = useCallback((id: string) => {
    setS((st) => {
      const rp = st.restorePoints.find((r) => r.id === id);
      if (!rp) return st;
      return addLog({ ...st, applied: { ...rp.applied }, profile: "custom" }, `Restored "${rp.name}"`);
    });
    toast.success("Restored", { description: "Tweaks are back to how they were." });
  }, []);

  const deleteRestorePoint = useCallback((id: string) => {
    setS((st) => ({ ...st, restorePoints: st.restorePoints.filter((r) => r.id !== id) }));
  }, []);

  const undoAll = useCallback(() => {
    setS((st) => addLog({ ...(st.autoRestore ? snapshot(st, "Before undo all") : st), applied: {}, profile: null }, "Undid all tweaks"));
    toast.success("All tweaks undone");
  }, []);

  const update = useCallback((patch: Partial<Pick<State, "accent" | "autoRestore" | "confirmProfile">>) => setS((st) => ({ ...st, ...patch })), []);
  const resetAll = useCallback(() => { setS(DEFAULT); toast.success("App data cleared"); }, []);

  return { ...s, ready, setTweak, applyMany, applyProfile, scan, createRestorePoint, restore, deleteRestorePoint, undoAll, update, resetAll };
}

type Store = ReturnType<typeof useStoreValue>;
const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const v = useStoreValue();
  return <Ctx.Provider value={v}>{children}</Ctx.Provider>;
}

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useStore outside provider");
  return v;
}
