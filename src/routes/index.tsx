import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Card, Meter, Page } from "@/components/fx";
import { useSnapshot } from "@/lib/live";
import { listRealTweaks, type RealTweak } from "@/lib/realTweaks";

export const Route = createFileRoute("/")({ component: Dashboard });

function Dashboard() {
  const { s, error } = useSnapshot();
  const [tweaks, setTweaks] = useState<RealTweak[]>([]);
  const [tweakError, setTweakError] = useState("");
  useEffect(() => { listRealTweaks().then(setTweaks).catch((e) => setTweakError(String(e))); }, []);
  const on = tweaks.filter((t) => t.state === "applied").length;

  return (
    <Page title="Dashboard" summary="Live readings and tweak status from this PC.">
      {(error || tweakError) && <p role="alert" className="text-sm text-warn">{error || tweakError}</p>}
      <div className="grid gap-4 md:grid-cols-3">
        <Card title="Tweaks on">
          <div className="num text-4xl text-foreground">{tweaks.length ? `${on} of ${tweaks.length}` : "…"}</div>
          <Link to="/tweaks" className="mt-3 inline-block text-sm text-primary hover:underline">Open tweaks</Link>
        </Card>
        <Card title="Processes">
          <div className="num text-4xl text-foreground">{s ? s.processes : "…"}</div>
        </Card>
        <Card title="Usage">
          {s ? (
            <div className="space-y-4">
              <Meter label="CPU" value={Math.round(s.cpu)} />
              <Meter label="Memory" value={Math.round(s.ram)} />
            </div>
          ) : <p className="text-sm text-muted-foreground">Reading…</p>}
        </Card>
      </div>
    </Page>
  );
}
