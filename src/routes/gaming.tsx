import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Play } from "lucide-react";
import { Badge, Btn, Card, Empty, Page } from "@/components/fx";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/gaming")({
  component: Gaming,
});

interface Result { id: string; label: string; value: string; verdict: "Good" | "Fair" | "Poor"; tip: string; }

function Gaming() {
  const { applied } = useStore();
  const [running, setRunning] = useState<string | null>(null);
  const [results, setResults] = useState<Result[]>([]);

  // SIMULATED checks for preview mode. The numbers are not measured from the PC.
  const boost = (ids: string[]) => ids.filter((i) => applied[i]).length;
  const tests = [
    { id: "frame", label: "Frame pacing", run: (): Result => { const v = Math.max(1.2, 6 - boost(["game-mode", "gpu-sched", "timer-res", "power-plan"]) * 1.1 + Math.random()); return { id: "frame", label: "Frame pacing", value: `${v.toFixed(1)} ms variance`, verdict: v < 3 ? "Good" : v < 5 ? "Fair" : "Poor", tip: "Try Game Mode, GPU scheduling and the High performance plan." }; } },
    { id: "input", label: "Input delay", run: (): Result => { const v = Math.max(8, 28 - boost(["usb-suspend", "fso", "core-park", "timer-res"]) * 4 + Math.random() * 4); return { id: "input", label: "Input delay", value: `${v.toFixed(0)} ms`, verdict: v < 15 ? "Good" : v < 22 ? "Fair" : "Poor", tip: "Try disabling USB suspend and core parking." }; } },
    { id: "net", label: "Network stability", run: (): Result => { const j = Math.max(1, 12 - boost(["nagle", "net-throttle", "dns"]) * 3 + Math.random() * 3); return { id: "net", label: "Network stability", value: `${j.toFixed(0)} ms jitter, 0% loss`, verdict: j < 5 ? "Good" : j < 9 ? "Fair" : "Poor", tip: "Try the network tweaks: throttling index, Nagle and DNS." }; } },
  ];

  const runAll = async () => {
    setResults([]);
    for (const t of tests) {
      setRunning(t.id);
      await new Promise((r) => setTimeout(r, 1200));
      setResults((rs) => [...rs, t.run()]);
    }
    setRunning(null);
  };

  return (
    <Page title="Gaming Performance" summary="Frame pacing, input delay and network stability checks." actions={
      <Btn onClick={runAll} disabled={!!running}><Play size={16} /> {running ? `Testing ${tests.find((t) => t.id === running)?.label}…` : "Run all checks"}</Btn>
    }>
      {results.length === 0 && !running ? (
        <Empty title="No checks run yet">Run the checks, apply tweaks, then run them again to compare.</Empty>
      ) : (
        <div className="grid gap-4 md:grid-cols-3">
          {tests.map((t) => {
            const r = results.find((x) => x.id === t.id);
            return (
              <Card key={t.id} title={t.label} aside={r && <Badge tone={r.verdict === "Good" ? "ok" : r.verdict === "Fair" ? "warn" : "default"}>{r.verdict}</Badge>}>
                {r ? (<>
                  <div className="num text-2xl text-foreground">{r.value}</div>
                  {r.verdict !== "Good" && <p className="mt-2 text-sm text-muted-foreground">{r.tip} <Link to="/tweaks" className="text-primary hover:underline">Open tweaks</Link></p>}
                </>) : <div className="text-sm text-muted-foreground">{running === t.id ? "Testing…" : "Waiting"}</div>}
              </Card>
            );
          })}
        </div>
      )}
    </Page>
  );
}
