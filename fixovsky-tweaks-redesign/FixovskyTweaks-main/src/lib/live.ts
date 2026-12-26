import { useEffect, useState } from "react";

export interface Reading { cpu: number; gpu: number; ram: number; ping: number; cpuTemp: number; gpuTemp: number; disk: number; down: number; up: number; }

const BASE: Reading = { cpu: 34, gpu: 61, ram: 47, ping: 22, cpuTemp: 58, gpuTemp: 64, disk: 12, down: 42, up: 8 };
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const jitter = (v: number, amt: number, lo: number, hi: number) => Math.round(clamp(v + (Math.random() - 0.5) * amt, lo, hi));

/**
 * SIMULATED sample readings for preview mode. These are random numbers, not hardware data.
 * Must be replaced by real system readings before the app is released.
 */
export function useLiveReadings(intervalMs = 1500, historyLen = 30) {
  const [r, setR] = useState<Reading>(BASE);
  const [history, setHistory] = useState<Reading[]>(() => Array.from({ length: historyLen }, () => BASE));
  useEffect(() => {
    const t = setInterval(() => {
      setR((p) => {
        const n: Reading = {
          cpu: jitter(p.cpu, 14, 8, 95), gpu: jitter(p.gpu, 16, 10, 99), ram: jitter(p.ram, 4, 30, 80),
          ping: jitter(p.ping, 8, 12, 60), cpuTemp: jitter(p.cpuTemp, 4, 42, 85), gpuTemp: jitter(p.gpuTemp, 4, 45, 86),
          disk: jitter(p.disk, 10, 0, 90), down: jitter(p.down, 20, 1, 120), up: jitter(p.up, 6, 0, 40),
        };
        setHistory((h) => [...h.slice(1 - historyLen), n]);
        return n;
      });
    }, intervalMs);
    return () => clearInterval(t);
  }, [intervalMs, historyLen]);
  return { r, history };
}
