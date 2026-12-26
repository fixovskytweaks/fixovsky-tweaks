import { useEffect, useRef, useState } from "react";
import { ScanLine } from "lucide-react";
import { toast } from "sonner";
import { Btn } from "./fx";
import { useStore } from "@/lib/store";

export function ScanButton({ variant = "primary" as const }: { variant?: "primary" | "secondary" }) {
  const { scan } = useStore();
  const [p, setP] = useState<number | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => () => { if (timer.current) clearInterval(timer.current); }, []);

  const run = () => {
    setP(0);
    timer.current = setInterval(() => {
      setP((v) => {
        const n = (v ?? 0) + 8 + Math.random() * 10;
        if (n >= 100) {
          if (timer.current) clearInterval(timer.current);
          scan();
          toast.success("Scan complete", { description: "Recommendations are ready." });
          return null;
        }
        return n;
      });
    }, 160);
  };

  return (
    <Btn variant={variant} onClick={run} disabled={p !== null}>
      <ScanLine size={16} /> {p === null ? "Run PC scan" : `Scanning… ${Math.round(p)}%`}
    </Btn>
  );
}
