import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { getUltimateRelease, RELEASES } from "./releases";

// Revalidate the whole document together, including when GitHub rate-limits us.
export const dynamic = "force-static";
export const revalidate = 600;

function escapeHtml(text: string) {
  return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}

export async function GET() {
  const [template, release] = await Promise.all([
    readFile(join(process.cwd(), "app/ultimate/template.html"), "utf8"),
    getUltimateRelease(),
  ]);
  const { tag, plus, offline, watch, highlights, history } = release;
  const fields: Record<string, string> = {
    tag: escapeHtml(tag),
    plus: escapeHtml(plus),
    offline: escapeHtml(offline),
    watch: escapeHtml(watch),
    highlights: highlights.map(note =>
      `<p><svg aria-hidden="true"><use href="#arrow"/></svg>${escapeHtml(note)}</p>`
    ).join("\n") || `<a class="textlink" href="${RELEASES}/tag/${encodeURIComponent(tag)}">Read the release notes on GitHub ↗</a>`,
    history: history.map(item =>
      `<li><b>${escapeHtml(item.tag)}</b><a href="${RELEASES}/tag/${encodeURIComponent(item.tag)}">${escapeHtml(item.summary)}</a></li>`
    ).join("\n"),
  };
  return new Response(template.replace(/{{(\w+)}}/g, (_, key) => fields[key]), {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
