// Ren logikk for publiseringen til Facebook-siden (post.mjs), uten nettverk, så den kan testes (test/facebook.test.js).

/** Bare innlegg datert de siste så mange dagene legges ut. Hindrer at gamle innlegg legges ut når noen krysser av senere. */
export const MAX_AGE_DAYS = 14;
/** Aldri flere enn så mange per kjøring, i tilfelle noe er galt med listen. */
export const MAX_PER_RUN = 3;

/**
 * Innleggene som kan legges ut nå: gyldige, på hpgt.com, ikke eldre enn MAX_AGE_DAYS, eldste først.
 * @param {unknown} list innholdet i dist/facebook.json
 * @param {string} origin f.eks. "https://hpgt.com"
 */
export function candidates(list, origin, now = new Date()) {
  if (!Array.isArray(list)) throw new Error("facebook.json er ikke en liste");
  const oldest = now.getTime() - MAX_AGE_DAYS * 24 * 60 * 60 * 1000;
  return list
    .filter((p) => p && typeof p.url === "string" && typeof p.title === "string" && p.title.trim() !== "")
    .filter((p) => {
      let u;
      try { u = new URL(p.url); } catch { return false; }
      return u.origin === origin && u.pathname.startsWith("/") && !u.pathname.startsWith("/utkast/");
    })
    .filter((p) => {
      const t = Date.parse(p.date);
      return Number.isFinite(t) && t >= oldest;
    })
    .sort((a, b) => Date.parse(a.date) - Date.parse(b.date));
}

/** Teksten på Facebook: tittel, ingress og adressen. Adressen står i teksten så vi kan se at innlegget er lagt ut. */
export function message(post) {
  const lead = typeof post.lead === "string" ? post.lead.trim() : "";
  return [post.title.trim(), lead, post.url].filter(Boolean).join("\n\n");
}

/** Adressen uten spørring og avsluttende skråstrek. Lenker via l.facebook.com pakkes ut (parameteren u). */
function normalize(href) {
  let u;
  try { u = new URL(href); } catch { return null; }
  if (/^(l|lm)\.facebook\.com$/.test(u.hostname) && u.searchParams.get("u")) return normalize(u.searchParams.get("u"));
  return `${u.origin}${u.pathname.replace(/\/+$/, "")}`;
}

/**
 * Er innlegget allerede lagt ut på siden? Ja hvis et av sidens innlegg
 * - har adressen i teksten (Facebook fjerner den ofte når den er lik lenkekortet, så det holder ikke alene),
 * - har et lenkekort til adressen (attachments), eller
 * - begynner med samme tittel.
 * Heller ett innlegg for lite enn det samme flere ganger.
 * @param {{ url: string, title: string }} post
 * @param {{ message?: string, attachments?: { data?: { url?: string, target?: { url?: string } }[] } }[]} feed
 *   innleggene på siden (Graph API: published_posts?fields=message,attachments{url,target})
 */
export function alreadyPosted(post, feed) {
  const url = normalize(post.url);
  const title = post.title.trim();
  return feed.some((f) => {
    if (!f) return false;
    const msg = typeof f.message === "string" ? f.message : "";
    if (msg.split(/\s+/).some((w) => normalize(w) === url)) return true;
    if (msg.trim().split("\n")[0].trim() === title) return true;
    const links = (f.attachments?.data ?? []).flatMap((a) => [a?.url, a?.target?.url]);
    return links.some((l) => typeof l === "string" && normalize(l) === url);
  });
}
