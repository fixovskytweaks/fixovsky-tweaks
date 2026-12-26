export type Category = "Gaming" | "Power" | "Network" | "System" | "Privacy" | "Visuals";
export type Risk = "Safe" | "Moderate";

export interface Tweak {
  id: string;
  name: string;
  what: string;
  category: Category;
  impact: 1 | 2 | 3;
  risk: Risk;
}

/** Sample tweak library shown in preview mode. Nothing is applied to a real PC. */
export const TWEAKS: Tweak[] = [
  { id: "game-mode", name: "Enable Windows Game Mode", what: "Windows favours your game while it runs.", category: "Gaming", impact: 2, risk: "Safe" },
  { id: "gpu-sched", name: "Hardware-accelerated GPU scheduling", what: "Lets the graphics card manage its own memory for lower latency.", category: "Gaming", impact: 2, risk: "Safe" },
  { id: "fso", name: "Disable fullscreen optimizations", what: "Uses true exclusive fullscreen in older games for steadier frames.", category: "Gaming", impact: 1, risk: "Safe" },
  { id: "timer-res", name: "Request finer timer resolution", what: "Asks for a more precise system timer for steadier frame pacing.", category: "Gaming", impact: 2, risk: "Moderate" },
  { id: "power-plan", name: "High performance power plan", what: "Stops the CPU from downclocking between frames. Uses more power.", category: "Power", impact: 3, risk: "Safe" },
  { id: "core-park", name: "Disable CPU core parking", what: "Keeps all cores awake so work is not delayed waking them.", category: "Power", impact: 2, risk: "Moderate" },
  { id: "usb-suspend", name: "Disable USB selective suspend", what: "Prevents mice and headsets from sleeping mid-game.", category: "Power", impact: 1, risk: "Safe" },
  { id: "net-throttle", name: "Remove network throttling index", what: "Resets a multimedia setting that can limit packet handling.", category: "Network", impact: 2, risk: "Safe" },
  { id: "nagle", name: "Disable Nagle's algorithm", what: "Sends small game packets immediately instead of batching them.", category: "Network", impact: 2, risk: "Moderate" },
  { id: "dns", name: "Use a faster DNS resolver", what: "Switches to a low-latency public DNS for quicker lookups.", category: "Network", impact: 1, risk: "Safe" },
  { id: "startup", name: "Trim startup apps", what: "Stops non-essential apps launching at boot.", category: "System", impact: 3, risk: "Safe" },
  { id: "search-index", name: "Pause search indexing while gaming", what: "Avoids background disk activity during play.", category: "System", impact: 1, risk: "Safe" },
  { id: "temp-clean", name: "Clear temporary files", what: "Frees disk space used by leftover temp files.", category: "System", impact: 1, risk: "Safe" },
  { id: "telemetry", name: "Reduce diagnostic data", what: "Sends only required diagnostic data to Microsoft.", category: "Privacy", impact: 1, risk: "Safe" },
  { id: "ads-id", name: "Turn off advertising ID", what: "Stops apps using your ad ID for personalised ads.", category: "Privacy", impact: 1, risk: "Safe" },
  { id: "transparency", name: "Turn off transparency effects", what: "Disables see-through window effects to save GPU time.", category: "Visuals", impact: 1, risk: "Safe" },
  { id: "animations", name: "Reduce window animations", what: "Makes menus and windows open instantly.", category: "Visuals", impact: 1, risk: "Safe" },
];

export const CATEGORIES: Category[] = ["Gaming", "Power", "Network", "System", "Privacy", "Visuals"];

export type ProfileId = "balanced" | "gaming" | "competitive" | "lowend" | "custom";

export const PROFILES: { id: ProfileId; name: string; blurb: string; tweaks: string[] }[] = [
  { id: "balanced", name: "Balanced", blurb: "Everyday speed-ups with no trade-offs.", tweaks: ["game-mode", "startup", "temp-clean", "telemetry", "ads-id", "dns"] },
  { id: "gaming", name: "Gaming", blurb: "Smoother frames for most games.", tweaks: ["game-mode", "gpu-sched", "power-plan", "net-throttle", "startup", "search-index", "usb-suspend"] },
  { id: "competitive", name: "Competitive", blurb: "Lowest input delay and latency.", tweaks: ["game-mode", "gpu-sched", "fso", "timer-res", "power-plan", "core-park", "usb-suspend", "net-throttle", "nagle", "dns", "startup", "search-index", "animations"] },
  { id: "lowend", name: "Low-End", blurb: "Squeeze more out of older hardware.", tweaks: ["game-mode", "power-plan", "startup", "search-index", "temp-clean", "transparency", "animations"] },
  { id: "custom", name: "Custom", blurb: "Pick every tweak yourself.", tweaks: [] },
];

export function readinessScore(applied: Record<string, boolean>) {
  const max = TWEAKS.reduce((s, t) => s + t.impact, 0);
  const got = TWEAKS.reduce((s, t) => s + (applied[t.id] ? t.impact : 0), 0);
  return Math.round(52 + (got / max) * 46);
}
