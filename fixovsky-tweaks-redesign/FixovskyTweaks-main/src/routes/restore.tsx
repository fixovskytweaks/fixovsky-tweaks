import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Trash2 } from "lucide-react";
import { Btn, Card, Empty, Page, timeAgo } from "@/components/fx";
import { useStore } from "@/lib/store";
import { isDesktop } from "@/lib/platform";
import { openRestorePointDialog } from "@/lib/realTweaks";

export const Route = createFileRoute("/restore")({
  component: Restore,
});

function Restore() {
  const s = useStore();
  const [name, setName] = useState("");
  const active = Object.values(s.applied).filter(Boolean).length;

  return (
    <Page title="Restore & Backups" summary="Undo any tweak and return to a saved restore point." actions={
      <Btn variant="danger" disabled={active === 0 || isDesktop()} onClick={() => { if (window.confirm("Undo every active tweak?")) s.undoAll(); }}>Undo all tweaks</Btn>
    }>
      <Card title="Create a restore point">
        <form className="flex flex-col gap-2 sm:flex-row" onSubmit={(e) => {
          e.preventDefault();
          if (isDesktop()) {
            openRestorePointDialog().catch((err) => window.alert(String(err)));
            return;
          }
          s.createRestorePoint(name.trim());
          setName("");
        }}>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Name (optional)" maxLength={60} className="flex-1 rounded-md border bg-void px-3 py-2 text-foreground outline-none placeholder:text-muted-foreground focus:border-primary" />
          <Btn type="submit">Save restore point</Btn>
        </form>
        <p className="mt-2 text-xs text-muted-foreground">{isDesktop() ? "Opens Windows System Protection. Press Create there to save a restore point." : `Saves the ${active} tweaks active right now.`}</p>
      </Card>
      <div className="grid gap-6 md:grid-cols-2">
        <Card title="Restore points">
          {s.restorePoints.length === 0 ? <Empty title="No restore points yet">One is saved automatically before each profile is applied.</Empty> : (
            <ul className="divide-y">
              {s.restorePoints.map((r) => (
                <li key={r.id} className="flex items-center justify-between gap-2 py-3">
                  <div className="min-w-0">
                    <div className="truncate font-medium text-foreground">{r.name}</div>
                    <div className="text-xs text-muted-foreground">{timeAgo(r.date)} · {Object.values(r.applied).filter(Boolean).length} tweaks</div>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <Btn variant="secondary" className="px-3" onClick={() => s.restore(r.id)}>Restore</Btn>
                    <Btn variant="quiet" className="px-2" aria-label={`Delete ${r.name}`} onClick={() => s.deleteRestorePoint(r.id)}><Trash2 size={16} /></Btn>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card title="Change history">
          {s.log.length === 0 ? <Empty title="No changes yet" /> : (
            <ul className="max-h-96 space-y-2 overflow-auto text-sm">
              {s.log.map((l) => <li key={l.id} className="flex justify-between gap-3"><span>{l.text}</span><span className="shrink-0 text-xs text-muted-foreground">{timeAgo(l.date)}</span></li>)}
            </ul>
          )}
        </Card>
      </div>
    </Page>
  );
}
