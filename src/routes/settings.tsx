import { createFileRoute } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Btn, Card, Page, Toggle } from "@/components/fx";
import { useStore, type Accent } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/settings")({
  component: SettingsPage,
});

const ACCENTS: { id: Accent; label: string; swatch: string }[] = [
  { id: "gold", label: "Brass", swatch: "#d4a85a" },
  { id: "ice", label: "Ice", swatch: "#7cc4d8" },
  { id: "blue", label: "Blue", swatch: "#6f9ee8" },
  { id: "green", label: "Green", swatch: "#7fbf8e" },
  { id: "red", label: "Red", swatch: "#e0766b" },
];

function SettingsPage() {
  const s = useStore();
  return (
    <Page title="Settings" summary="Colour scheme and app settings.">
      <Card title="Accent colour">
        <div className="flex flex-wrap gap-3">
          {ACCENTS.map((a) => (
            <button key={a.id} onClick={() => s.update({ accent: a.id })} aria-pressed={s.accent === a.id}
              className={cn("flex items-center gap-2 rounded-md border px-3 py-2 text-sm transition", s.accent === a.id ? "border-primary text-foreground" : "hover:border-line-strong")}>
              <span className="h-4 w-4 rounded-full" style={{ background: a.swatch }} /> {a.label}
            </button>
          ))}
        </div>
      </Card>
      <Card title="Safety">
        <div className="space-y-4">
          <Row title="Save a restore point automatically" sub="Before applying a profile or many tweaks at once."><Toggle label="Auto restore point" checked={s.autoRestore} onChange={(v) => s.update({ autoRestore: v })} /></Row>
          <Row title="Confirm before applying a profile" sub="Shows the list of tweaks first."><Toggle label="Confirm profile" checked={s.confirmProfile} onChange={(v) => s.update({ confirmProfile: v })} /></Row>
        </div>
      </Card>
      <Card title="App data">
        <Row title="Clear all preview data" sub="Removes applied tweaks, restore points and history."><Btn variant="danger" onClick={() => { if (window.confirm("Clear all app data?")) s.resetAll(); }}>Clear</Btn></Row>
      </Card>
      <p className="text-xs text-muted-foreground">Fixovsky Tweaks · preview build. All tweaks are free.</p>
    </Page>
  );
}

function Row({ title, sub, children }: { title: string; sub: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div><div className="font-medium text-foreground">{title}</div><div className="text-sm text-muted-foreground">{sub}</div></div>
      {children}
    </div>
  );
}
