import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Btn, Card, Meter, Page, Sparkline } from "@/components/fx";
import { useLiveReadings, type Reading } from "@/lib/live";

export const Route = createFileRoute("/monitor")({
  component: Monitor,
});

const TILES: { k: keyof Reading; label: string; unit: string; max: number }[] = [
  { k: "cpu", label: "CPU load", unit: "%", max: 100 },
  { k: "gpu", label: "GPU load", unit: "%", max: 100 },
  { k: "ram", label: "Memory", unit: "%", max: 100 },
  { k: "cpuTemp", label: "CPU temp", unit: "°C", max: 100 },
  { k: "gpuTemp", label: "GPU temp", unit: "°C", max: 100 },
  { k: "ping", label: "Latency", unit: " ms", max: 100 },
];

function Monitor() {
  const [paused, setPaused] = useState(false);
  const [rate, setRate] = useState(1500);
  const { r, history } = useLiveReadings(paused ? 1e9 : rate);

  return (
    <Page title="Hardware Monitor" summary="Sample live readings that refresh every few seconds." actions={<>
      <select value={rate} onChange={(e) => setRate(+e.target.value)} aria-label="Refresh rate" className="rounded-md border bg-raised px-3 py-2 text-sm text-foreground">
        <option value={750}>Fast</option><option value={1500}>Normal</option><option value={3000}>Slow</option>
      </select>
      <Btn variant="secondary" onClick={() => setPaused((p) => !p)}>{paused ? "Resume" : "Pause"}</Btn>
    </>}>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {TILES.map((t) => (
          <Card key={t.k}>
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-muted-foreground">{t.label}</span>
              <span className={`num text-2xl font-semibold ${t.unit === "°C" && r[t.k] > 80 ? "text-destructive" : "text-foreground"}`}>{r[t.k]}{t.unit}</span>
            </div>
            <Sparkline values={history.map((h) => h[t.k])} max={t.max} />
          </Card>
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Card title="Storage">
          <div className="space-y-4">
            <Meter label="C: Windows (1 TB NVMe)" value={64} />
            <Meter label="D: Games (2 TB SSD)" value={81} />
            <Meter label="Disk activity" value={r.disk} />
          </div>
        </Card>
        <Card title="Network">
          <div className="grid grid-cols-2 gap-4">
            <div><div className="text-sm text-muted-foreground">Download</div><div className="num text-3xl text-foreground">{r.down} <span className="text-base">Mb/s</span></div></div>
            <div><div className="text-sm text-muted-foreground">Upload</div><div className="num text-3xl text-foreground">{r.up} <span className="text-base">Mb/s</span></div></div>
          </div>
          <Sparkline values={history.map((h) => h.down)} max={120} />
        </Card>
      </div>
    </Page>
  );
}
