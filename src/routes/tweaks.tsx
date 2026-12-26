import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Badge, Btn, Card, Empty, Page, Toggle } from "@/components/fx";
import { RealTweaks } from "@/components/RealTweaks";
import { useStore } from "@/lib/store";
import { CATEGORIES, TWEAKS, type Category } from "@/lib/tweaks";
import { isDesktop } from "@/lib/platform";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/tweaks")({
  component: Tweaks,
});

function Tweaks() {
  if (isDesktop()) {
    return (
      <Page title="Tweaks Library" summary="Real Windows changes. Each one can be turned off again, and the app remembers the values it replaced.">
        <RealTweaks />
      </Page>
    );
  }
  return <PreviewTweaks />;
}

function PreviewTweaks() {
  const s = useStore();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<Category | "All">("All");
  const list = useMemo(() => TWEAKS.filter((t) => (cat === "All" || t.category === cat) && (t.name + t.what).toLowerCase().includes(q.toLowerCase())), [q, cat]);
  const off = list.filter((t) => !s.applied[t.id] && t.risk === "Safe");

  return (
    <Page title="Tweaks Library" summary="Every tweak says what it changes and can be undone." actions={
      <Btn variant="secondary" disabled={off.length === 0} onClick={() => s.applyMany(off.map((t) => t.id), "safe tweaks")}>Apply all safe ({off.length})</Btn>
    }>
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <label className="flex flex-1 items-center gap-2 rounded-md border bg-raised px-3 py-2">
          <Search size={16} className="text-muted-foreground" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search tweaks" className="w-full bg-transparent text-foreground outline-none placeholder:text-muted-foreground" />
        </label>
        <div className="flex gap-1 overflow-x-auto">
          {(["All", ...CATEGORIES] as const).map((c) => (
            <button key={c} onClick={() => setCat(c)} className={cn("shrink-0 rounded-full border px-3 py-1.5 text-sm transition", cat === c ? "border-primary bg-primary text-primary-foreground" : "hover:border-primary")}>{c}</button>
          ))}
        </div>
      </div>
      <Card>
        {list.length === 0 ? <Empty title="No tweaks match">Try a different search.</Empty> : (
          <ul className="divide-y">
            {list.map((t) => (
              <li key={t.id} className="flex items-center justify-between gap-8 py-6">
                <div className="min-w-0">
                  <div className="font-medium text-foreground">{t.name}</div>
                  <div className="mt-1 text-sm leading-relaxed text-muted-foreground">{t.what}</div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Badge>{t.category}</Badge>
                    <Badge tone={t.risk === "Safe" ? "ok" : "warn"}>{t.risk}</Badge>
                    <Badge tone="accent">Impact {"●".repeat(t.impact)}</Badge>
                  </div>
                </div>
                <Toggle label={t.name} checked={!!s.applied[t.id]} onChange={(v) => s.setTweak(t.id, v)} />
              </li>
            ))}
          </ul>
        )}
      </Card>
    </Page>
  );
}
