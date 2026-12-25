import { connection } from "next/server";

/** Fixed list on purpose: this route never fetches a caller-supplied URL. */
const TARGETS: Record<string, string> = {
  ultimate: "https://github.com/mosrvs2025/ultimate-android/releases/latest",
  aetheris: "https://aetheris.mosrvs.com",
  ultron: "https://ultron.mosrvs.com",
  portfolio: "https://www.mauricegarcia.com",
  web: "https://ultimate-web-five.vercel.app",
  realmbreak: "https://mr.mauricegarcia.com",
  lab: "https://www.mauricegarcia.com/products",
  studio: "https://www.youtube.com/@itstherealmoe",
};

async function ask(id: string, url: string) {
  const start = performance.now();
  try {
    const r = await fetch(url, {
      method: "HEAD",
      redirect: "manual",
      cache: "no-store",
      signal: AbortSignal.timeout(6000),
    });
    const ms = Math.round(performance.now() - start);
    // GitHub redirects /latest to /tag/<version>, which tells us the version.
    const tag =
      id === "ultimate"
        ? (r.headers.get("location")?.match(/\/tag\/([\w.+-]+)$/)?.[1] ?? null)
        : null;
    return { id, ok: r.status < 400, ms, tag };
  } catch {
    return { id, ok: false, ms: 0, tag: null };
  }
}

export async function GET() {
  await connection();
  const all = await Promise.all(
    Object.entries(TARGETS).map(([id, url]) => ask(id, url)),
  );
  return Response.json(
    {
      probes: Object.fromEntries(all.map(({ id, ok, ms }) => [id, { ok, ms }])),
      release: all.find((a) => a.id === "ultimate")?.tag ?? null,
    },
    {
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=240",
      },
    },
  );
}
