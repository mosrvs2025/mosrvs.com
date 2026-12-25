export type Dest = "mix" | "fold" | "ring" | "echo";
export type Shape = "sine" | "tri" | "saw" | "square" | "pulse" | "bump";

export type BayLink = { label: string; href: string };

export type Bay = {
  id: string;
  name: string;
  tag: string;
  blurb: string;
  host: string;
  color: string;
  links: BayLink[];
  parts: string[];
  /** Words the console accepts after `open`. */
  aliases: string[];
  voice: { shape: Shape; ratio: number; amp: number; semitone: number };
};

export const CONNECT = "https://mauricegarcia.com/connect";

export const BAYS: Bay[] = [
  {
    id: "ultimate",
    name: "Ultimate+",
    tag: "Android launcher and power toolkit",
    blurb:
      "A custom Android launcher and power-user toolkit. Zero ads, zero telemetry. Alfie the assistant, SSH hosts, rules automation, and a storage and footprint inspector.",
    host: "mosrvs.com/ultimate",
    color: "#f04e23",
    links: [
      { label: "Tour Ultimate+", href: "/ultimate" },
      {
        label: "APK releases",
        href: "https://github.com/mosrvs2025/ultimate-android/releases",
      },
    ],
    parts: [
      "Alfie assistant",
      "SSH hosts",
      "Rules automation",
      "Storage inspector",
      "Footprint",
    ],
    aliases: ["ultimate", "ultimate+", "android", "apk"],
    voice: { shape: "sine", ratio: 1, amp: 0.62, semitone: -12 },
  },
  {
    id: "aetheris",
    name: "Aetheris",
    tag: "Astrology, tarot and astral dioramas",
    blurb:
      "A cosmic intelligence and esoteric synthesis universe: Astral Dioramas, natal charts, astrology, numerology and tarot.",
    host: "aetheris.mosrvs.com",
    color: "#24a09b",
    links: [{ label: "Enter Aetheris", href: "https://aetheris.mosrvs.com" }],
    parts: [
      "Astral Dioramas",
      "Natal charts",
      "Astrology",
      "Numerology",
      "Tarot",
    ],
    aliases: ["aetheris", "astro", "stars", "tarot"],
    voice: { shape: "tri", ratio: 3, amp: 0.42, semitone: 3 },
  },
  {
    id: "ultron",
    name: "Ultron",
    tag: "Discord bot and server dashboard",
    blurb:
      "The Discord intelligence bot for Mo's Lab. It broadcasts build logs on its own and runs a live server dashboard.",
    host: "ultron.mosrvs.com",
    color: "#d8385e",
    links: [{ label: "Open the dashboard", href: "https://ultron.mosrvs.com" }],
    parts: ["Discord intelligence", "Build-log broadcasts", "Live dashboard"],
    aliases: ["ultron", "bot", "discord"],
    voice: { shape: "square", ratio: 2, amp: 0.26, semitone: 7 },
  },
  {
    id: "portfolio",
    name: "mauricegarcia.com",
    tag: "Portfolio and playable films",
    blurb:
      "Maurice Moe's personal site: portfolio, interactive playable films, the product lab, and the direct line for getting in touch.",
    host: "mauricegarcia.com",
    color: "#4a7fd6",
    links: [
      { label: "Visit the portfolio", href: "https://mauricegarcia.com" },
      { label: "Get in touch", href: CONNECT },
    ],
    parts: ["Portfolio", "Playable films", "Product lab", "Contact"],
    aliases: [
      "portfolio",
      "mauricegarcia",
      "mauricegarcia.com",
      "maurice",
      "home",
    ],
    voice: { shape: "sine", ratio: 2, amp: 0.4, semitone: 0 },
  },
  {
    id: "web",
    name: "Ultimate Web",
    tag: "Browser tools that never upload",
    blurb:
      "Browser utilities that run entirely on your device, with zero uploads. Home of the Squeeze video compressor.",
    host: "ultimate-web-five.vercel.app",
    color: "#86ad6c",
    links: [
      {
        label: "Squeeze a video",
        href: "https://ultimate-web-five.vercel.app",
      },
    ],
    parts: ["Squeeze", "Local only", "Zero upload"],
    aliases: ["web", "squeeze", "ultimate-web", "ultimateweb"],
    voice: { shape: "bump", ratio: 4, amp: 0.36, semitone: 10 },
  },
  {
    id: "realmbreak",
    name: "Realmbreak",
    tag: "Mixed-reality arena fight",
    blurb:
      "An original mixed-reality arena fight staged in your real room. Runs in the Quest browser over WebXR, with a 3D version for desktop.",
    host: "mr.mauricegarcia.com",
    color: "#f2c21a",
    links: [{ label: "Break the realm", href: "https://mr.mauricegarcia.com" }],
    parts: ["WebXR", "Quest browser", "3D desktop fallback"],
    aliases: ["realmbreak", "mr", "xr", "vr"],
    voice: { shape: "saw", ratio: 3, amp: 0.3, semitone: 5 },
  },
  {
    id: "lab",
    name: "Product Lab",
    tag: "Fraud and ops suite",
    blurb:
      "Seven working tools for fraud and operations teams, built in the lab and live to try.",
    host: "mauricegarcia.com/products",
    color: "#7db4cf",
    links: [
      {
        label: "Try the tools",
        href: "https://www.mauricegarcia.com/products",
      },
    ],
    parts: [
      "RiskReplay",
      "DisputeDeck",
      "RefundRadar",
      "LeadFirewall",
      "AgentLatch",
      "ScopeCanvas",
      "CaseCanvas",
    ],
    aliases: ["lab", "products", "fraud"],
    voice: { shape: "pulse", ratio: 5, amp: 0.3, semitone: 12 },
  },
  {
    id: "studio",
    name: "Creative & AI Studio",
    tag: "Music videos, ads and odd games",
    blurb:
      "Original music videos, custom AI ad production, experimental browser games (Unrung, Worlds) and audiovisual playgrounds.",
    host: "@itstherealmoe",
    color: "#ee8fa6",
    links: [
      { label: "YouTube", href: "https://www.youtube.com/@itstherealmoe" },
      { label: "X", href: "https://x.com/itstherealmoe" },
      { label: "Instagram", href: "https://www.instagram.com/itstherealmoe" },
      { label: "TikTok", href: "https://www.tiktok.com/@itstherealmoe" },
    ],
    parts: ["Music videos", "AI ad production", "Unrung", "Worlds"],
    aliases: ["studio", "youtube", "creative", "itstherealmoe"],
    voice: { shape: "tri", ratio: 6, amp: 0.26, semitone: -5 },
  },
];

export const DESTS: { id: Dest; name: string; hint: string }[] = [
  { id: "mix", name: "Mix", hint: "straight through" },
  { id: "fold", name: "Fold", hint: "bends the peaks" },
  { id: "ring", name: "Ring", hint: "multiplies the rest" },
  { id: "echo", name: "Echo", hint: "repeats, fading" },
];
