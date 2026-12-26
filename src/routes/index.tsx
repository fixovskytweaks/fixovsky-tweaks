import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Check } from "lucide-react";
import { Badge, Btn, Card, Empty, Meter, Page, timeAgo } from "@/components/fx";
import { ScanButton } from "@/components/ScanButton";
import { useStore } from "@/lib/store";
import { useLiveReadings } from "@/lib/live";
import { TWEAKS, PROFILES, readinessScore } from "@/lib/tweaks";

export const Route = createFileRoute("/")({
  component: Dashboard,
});

function Dashboard() {
  const s = useStore();
  const { r } = useLiveReadings();
  const score = readinessScore(s.applied);
  const recs = TWEAKS.filter((t) => !s.applied[t.id] && t.risk === "Safe").sort((a, b) => b.impact - a.impact).slice(0, 5);
  const appliedCount = TWEAKS.filter((t) => s.applied[t.id]).length;
  const profile = PROFILES.find((p) => p.id === s.profile);

  return (
    <Page title="Dashboard" summary="Your PC at a glance, with the safest improvements first." actions={<ScanButton />}>
      <section className="hero-surface grid gap-10 rounded-lg border p-7 md:grid-cols-[auto_1fr] md:items-center md:p-10">
        <ScoreGauge score={score} />
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2.5">
            <Badge tone="accent">{appliedCount} tweaks active</Badge>
            <Badge>{profile ? `${profile.name} profile` : "No profile"}</Badge>
            <Badge>{s.lastScan ? `Scanned ${timeAgo(s.lastScan)}` : "Not scanned yet"}</Badge>
          </div>
          <p>Apply recommended tweaks to raise your score. Every change is reversible from Restore &amp; Backups.</p>
          <Link to="/optimizer"><Btn variant="secondary">Choose a profile <ArrowRight size={16} /></Btn></Link>
        </div>
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        <Card title="Live usage" aside={<Link to="/monitor" className="text-sm text-primary hover:underline">Details</Link>}>
          <div className="space-y-6">
            <Meter label="CPU load" value={r.cpu} />
            <Meter label="GPU load" value={r.gpu} />
            <Meter label="Memory in use" value={r.ram} />
            <Meter label="Network latency" value={r.ping} unit=" ms" />
          </div>
        </Card>
        <Card title="Recommended next steps" aside={recs.length > 0 && s.lastScan ? <Btn variant="quiet" onClick={() => s.applyMany(recs.map((t) => t.id), "recommendations")}>Apply all</Btn> : null}>
          {!s.lastScan ? (
            <Empty title="Nothing scanned yet">Run a PC scan and your recommended tweaks will be listed here.</Empty>
          ) : recs.length === 0 ? (
            <Empty title="All safe tweaks applied">Nice. Explore the library for more.</Empty>
          ) : (
            <ul className="divide-y">
              {recs.map((t) => (
                <li key={t.id} className="flex items-center justify-between gap-4 py-4">
                  <div>
                    <div className="font-medium text-foreground">{t.name}</div>
                    <div className="text-xs text-muted-foreground">{t.category} · impact {"●".repeat(t.impact)}</div>
                  </div>
                  <Btn variant="secondary" className="px-3" onClick={() => s.setTweak(t.id, true)} aria-label={`Apply ${t.name}`}><Check size={14} /> Apply</Btn>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </Page>
  );
}

function ScoreGauge({ score }: { score: number }) {
  return (
    <div className="relative mx-auto h-48 w-48" role="img" aria-label={`Sample readiness score ${score} out of 100`}>
      <svg viewBox="0 0 200 200" className="h-full w-full" aria-hidden>
        {Array.from({ length: 51 }, (_, i) => (
          <line key={i} x1="100" y1="8" x2="100" y2={i % 5 === 0 ? 26 : 20} strokeWidth="2.5"
            stroke={i * 2 <= score ? "var(--primary)" : "var(--line-strong)"}
            transform={`rotate(${-135 + i * 5.4} 100 100)`} />
        ))}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="num text-6xl font-semibold text-foreground">{score}</span>
        <span className="text-xs text-muted-foreground">Sample score</span>
      </div>
    </div>
  );
}
