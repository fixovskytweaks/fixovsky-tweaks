import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Badge, Btn, Card, Page } from "@/components/fx";
import { ScanButton } from "@/components/ScanButton";
import { useStore } from "@/lib/store";
import { PROFILES, TWEAKS, type ProfileId } from "@/lib/tweaks";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/optimizer")({
  component: Optimizer,
});

function Optimizer() {
  const s = useStore();
  const nav = useNavigate();
  const [confirm, setConfirm] = useState<ProfileId | null>(null);

  const choose = (id: ProfileId) => {
    if (id === "custom") { s.applyProfile("custom"); nav({ to: "/tweaks" }); return; }
    if (s.confirmProfile) setConfirm(id); else s.applyProfile(id);
  };
  const pending = PROFILES.find((p) => p.id === confirm);

  return (
    <Page title="PC Optimizer" summary="Scan your PC and apply a profile in one click." actions={<ScanButton variant="secondary" />}>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {PROFILES.map((p) => {
          const active = s.profile === p.id;
          return (
            <Card key={p.id} className={cn("flex flex-col transition", active && "border-primary glow")}>
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold">{p.name}</h2>
                {active && <Badge tone="accent">Active</Badge>}
              </div>
              <p className="mt-1 flex-1 text-sm text-muted-foreground">{p.blurb}</p>
              <div className="mt-3 text-xs text-muted-foreground">{p.id === "custom" ? "You choose" : `${p.tweaks.length} tweaks`}</div>
              <Btn className="mt-4" variant={active ? "secondary" : "primary"} onClick={() => choose(p.id)}>
                {p.id === "custom" ? "Open tweaks library" : active ? "Re-apply" : "Apply profile"}
              </Btn>
            </Card>
          );
        })}
      </div>

      {pending && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-void/80 p-4" role="dialog" aria-modal="true" aria-label={`Apply ${pending.name}`}>
          <Card className="w-full max-w-md">
            <h2 className="text-xl font-semibold">Apply {pending.name}?</h2>
            <p className="mt-1 text-sm text-muted-foreground">These tweaks will be switched on{s.autoRestore ? " and a restore point saved first" : ""}:</p>
            <ul className="mt-3 max-h-60 space-y-1 overflow-auto text-sm">
              {pending.tweaks.map((id) => <li key={id}>• {TWEAKS.find((t) => t.id === id)?.name}</li>)}
            </ul>
            <div className="mt-5 flex justify-end gap-2">
              <Btn variant="quiet" onClick={() => setConfirm(null)}>Cancel</Btn>
              <Btn onClick={() => { s.applyProfile(pending.id); setConfirm(null); }}>Apply</Btn>
            </div>
          </Card>
        </div>
      )}
      <p className="text-sm text-muted-foreground">Want to undo? <Link to="/restore" className="text-primary hover:underline">Go to Restore &amp; Backups</Link>.</p>
    </Page>
  );
}
