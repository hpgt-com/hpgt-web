// Innleggene som redaktørene har krysset av for «Legg ut på Facebook-siden til HPGT» (feltet facebook i .pages.yml).
// Leses av scripts/facebook/post.mjs i jobben «facebook» (deploy.yml), som legger dem ut på klubbens Facebook-side.
// Bare publiserte innlegg (ikke utkast). Alt her står allerede på de offentlige sidene.
import { getPosts, link, site } from "../lib/site";

export async function GET() {
  const posts = (await getPosts())
    .filter((p) => p.data.facebook)
    .map((p) => ({
      url: new URL(link(p), site.url).href,
      title: p.data.title,
      lead: p.data.lead ?? "",
      date: p.data.date.toISOString(),
    }));
  return new Response(JSON.stringify(posts), { headers: { "Content-Type": "application/json" } });
}
