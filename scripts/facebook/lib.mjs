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

/**
 * Er innlegget allerede lagt ut? Ser etter adressen i teksten til sidens siste innlegg.
 * @param {string} url
 * @param {{ message?: string }[]} feed innleggene på siden (Graph API: published_posts?fields=message)
 */
export function alreadyPosted(url, feed) {
  return feed.some((f) => typeof f?.message === "string" && f.message.split(/\s+/).includes(url));
}
