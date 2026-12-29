import fallback from "./fallback.json";

const REPO = "mosrvs2025/ultimate-android";
export const RELEASES = `https://github.com/${REPO}/releases`;
type Release = typeof fallback;
type GhAsset = { name: string; browser_download_url: string; state: string; size: number };
type GhRelease = {
  tag_name: string;
  draft: boolean;
  published_at: string;
  body: string | null;
  assets: GhAsset[];
};

// Adapted from the showcase note filters. Keep only the visitor section, never
// the file guide, checksums or engineering trailers that follow it.
const bookkeeping = /\b(tests?|specs?|readme|changelog|docs?|documentation|bump|lint|typecheck|build|ci|deploy|refactor|commit|branch|pr|gradle|regression|fixture|internals?|implementation|api|schema)\b/i;
const attribution = /\b(model|co-authored-by|signed-off-by|generated (with|by)|reviewed-by|author|credits?|claude|anthropic|opus|sonnet|haiku|fable|gpt|openai|gemini|grok|codex|copilot)\b|@/i;
const technical = /[`{}<>\\/=|]|::|\w\(|\b\w+_\w+|\b[a-z]+[A-Z]\w*|\b[A-Z][a-z0-9]+[A-Z]\w*|\.(?:kt|java|xml|md|json|ts|js|py|sh)\b/;

export function highlightsFromBody(body: string): string[] {
  const lines = body.replace(/```[\s\S]*?```/g, "").split(/\r?\n/);
  const start = lines.findIndex(line => /^#{1,6}\s+what['’]?s new\b/i.test(line.trim()));
  if (start < 0) return [];
  const notes = new Set<string>();
  for (const raw of lines.slice(start + 1)) {
    if (/^\s*#/.test(raw)) break;
    const line = raw.trim().replace(/^(?:[-*•]|\d+\.)\s+/, "")
      .replace(/\*\*|__/g, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/ Watch \d+\.\d+\.\d+\.?$/, "").trim();
    if (line.length < 10 || line.length > 300 || attribution.test(line)
      || bookkeeping.test(line) || technical.test(line)) continue;
    notes.add(line);
    if (notes.size === 6) break;
  }
  return [...notes];
}

// Include published pre-releases, which GitHub's /latest endpoint omits.
export function newestComplete(data: GhRelease[]): Release | undefined {
  const published = data.filter(r => !r.draft && Number.isFinite(Date.parse(r.published_at))
    && /^v?\d+\.\d+\.\d+(?:-[\w.-]+)?$/.test(r.tag_name))
    .sort((a, b) => Date.parse(b.published_at) - Date.parse(a.published_at));

  for (const [index, release] of published.entries()) {
    const tag = release.tag_name;
    const version = tag.replace(/^v/, "");
    function editionAsset(prefix: string) {
      const name = `${prefix}-${version}.apk`;
      return release.assets?.find(a => a.name === name && a.state === "uploaded"
        && a.size > 0 && a.browser_download_url === `${RELEASES}/download/${tag}/${name}`)?.browser_download_url;
    }
    const offline = editionAsset("Ultimate");
    const plus = editionAsset("Ultimate-Plus");
    const watch = editionAsset("Ultimate-Plus-Watch");
    if (!offline || !plus || !watch) continue;

    const history = published.slice(index + 1, index + 7).map(r => ({
      tag: r.tag_name,
      summary: highlightsFromBody(r.body ?? "")[0] ?? "View release notes",
    }));
    return { tag, offline, plus, watch, highlights: highlightsFromBody(release.body ?? ""), history };
  }
}

let lastGood: Release | undefined;

export async function getUltimateRelease(fetchImpl = fetch): Promise<Release> {
  try {
    const res = await fetchImpl(`https://api.github.com/repos/${REPO}/releases?per_page=20`, {
      headers: { Accept: "application/vnd.github+json", "User-Agent": "mosrvs.com" },
      signal: AbortSignal.timeout(5000),
    });
    if (res.ok) {
      const release = newestComplete(await res.json());
      if (!release) {
        // No confirmed downloads in the listing. Direct visitors to GitHub.
        return { ...(lastGood ?? fallback), offline: RELEASES, plus: RELEASES, watch: RELEASES };
      }
      lastGood = release;
    }
  } catch {
    // Timeout, network failure or malformed response. Keep the last complete set.
  }
  return lastGood ?? fallback;
}
