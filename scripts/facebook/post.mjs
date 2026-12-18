// Legger ut nye innlegg på klubbens Facebook-side. Kjøres av jobben «facebook» i .github/workflows/deploy.yml, etter
// at nettstedet er publisert, med listen fra bygget (dist/facebook.json, src/pages/facebook.json.ts).
//
//   node scripts/facebook/post.mjs <facebook.json>
//
// Miljø: FACEBOOK_PAGE_ID (variabel) og FACEBOOK_PAGE_TOKEN (hemmelighet) i GitHub-miljøet «facebook».
// Uten dem vises bare hva som ville blitt lagt ut. Ingen avhengigheter: bare Node og Graph API.
// Hvorfor ikke gruppa: Meta har stengt Groups API (docs/decisions/0011-facebook-page-posts.md).
import { readFile } from "node:fs/promises";
import { candidates, message, alreadyPosted, MAX_PER_RUN } from "./lib.mjs";

const ORIGIN = "https://hpgt.com";
// Versjonen av Graph API. Meta støtter hver versjon i omtrent to år; bytt til en nyere før den utløper.
const GRAPH = "https://graph.facebook.com/v27.0";

const file = process.argv[2];
if (!file) throw new Error("Bruk: node scripts/facebook/post.mjs <facebook.json>");
const pageId = process.env.FACEBOOK_PAGE_ID ?? "";
const token = process.env.FACEBOOK_PAGE_TOKEN ?? "";

const list = candidates(JSON.parse(await readFile(file, "utf8")), ORIGIN);
console.log(`${list.length} innlegg med «Legg ut på Facebook-siden til HPGT» fra de siste dagene.`);
if (list.length === 0) process.exit(0);

if (!pageId || !token) {
  console.log("::notice::FACEBOOK_PAGE_ID eller FACEBOOK_PAGE_TOKEN mangler, så ingenting legges ut. Ville lagt ut (om de ikke alt er der):");
  for (const p of list) console.log(`- ${p.title} (${p.url})`);
  process.exit(0);
}
if (!/^\d+$/.test(pageId)) throw new Error("FACEBOOK_PAGE_ID er ikke et tall");

/** Kall til Graph API. Tokenet går i et hode, aldri i adressen, så det ikke havner i logger. */
async function graph(path, { method = "GET", body } = {}) {
  const res = await fetch(`${GRAPH}/${path}`, {
    method,
    headers: { Authorization: `Bearer ${token}`, ...(body ? { "Content-Type": "application/x-www-form-urlencoded" } : {}) },
    body: body ? new URLSearchParams(body) : undefined,
    signal: AbortSignal.timeout(30_000),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.error) {
    const e = data.error ?? {};
    throw new Error(`Graph API ${method} ${path.split("?")[0]}: ${res.status} ${e.type ?? ""} ${e.code ?? ""} ${e.message ?? ""}`.trim());
  }
  return data;
}

/** Facebook henter tittel og bilde fra siden (og:-taggene), så den må være ute før vi legger den ut. */
async function waitUntilLive(url) {
  for (let i = 0; i < 6; i++) {
    const res = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(15_000) }).catch(() => null);
    if (res?.status === 200) return true;
    await new Promise((r) => setTimeout(r, 15_000));
  }
  return false;
}

// Sidens siste innlegg: det som er lagt ut før (også av en tidligere kjøring) hoppes over.
const feed = (await graph(`${pageId}/published_posts?fields=message,attachments{url,target}&limit=100`)).data ?? [];
console.log(`Leste ${feed.length} innlegg fra Facebook-siden for å se hva som alt er lagt ut.`);
let posted = 0;
let failed = 0;
for (const p of list) {
  if (alreadyPosted(p, feed)) {
    console.log(`Allerede på Facebook-siden: ${p.title}`);
    continue;
  }
  if (posted >= MAX_PER_RUN) {
    console.log(`::warning::Mer enn ${MAX_PER_RUN} nye innlegg på én gang; resten legges ut ved neste publisering: ${p.title}`);
    continue;
  }
  if (!(await waitUntilLive(p.url))) {
    console.log(`::error::${p.url} svarer ikke med 200, så det legges ikke ut nå.`);
    failed++;
    continue;
  }
  const { id } = await graph(`${pageId}/feed`, { method: "POST", body: { message: message(p), link: p.url } });
  console.log(`Lagt ut: ${p.title} (${id})`);
  posted++;
}
console.log(`${posted} lagt ut.`);
if (failed) process.exit(1);
