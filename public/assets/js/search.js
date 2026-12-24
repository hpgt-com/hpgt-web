// Søk på /sok/ (og /en/search/). Henter søkeindeksen (/sok.json) én gang og søker i nettleseren.
// Alle ord må finnes. Treff i tittelen teller mest, faste sider teller mer enn innlegg, og gamle innlegg teller mindre
// (score). Resultatene bygges med DOM (textContent), ikke HTML-strenger.
(() => {
  const form = document.querySelector("[data-search]");
  if (!form) return;
  const field = form.querySelector("input");
  const out = document.querySelector("[data-search-results]");
  const status = document.querySelector("[data-search-status]");
  const en = document.documentElement.lang === "en";
  const base = form.dataset.base || "";
  const T = en
    ? { loading: "Loading …", none: "No results for", results: (n) => `${n} result${n === 1 ? "" : "s"}`, failed: "Search is not available right now." }
    : { loading: "Laster …", none: "Ingen treff på", results: (n) => `${n} treff`, failed: "Søket er ikke tilgjengelig akkurat nå." };
  // Må gi like mange tegn som originalen, ellers markeres feil tekst: NFD, ikke NFKD, som gjør «…» til tre tegn.
  const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  let index = null;

  // Hvor godt en side passer. Faste sider og kurs har ingen dato (d) og får et tillegg, og innlegg eldre enn tre år
  // teller mindre, så «bli medlem» ikke gir medlemsmøter fra 2012 øverst. Gamle innlegg finnes fortsatt lenger ned.
  const OLD = 3 * 365 * 24 * 3600 * 1000;
  const score = (d, words) => {
    const page = !d.d;
    const old = !page && Date.now() - Date.parse(d.d) > OLD;
    const phrase = words.join(" ");
    let p = page ? 4 : 0;
    for (const o of words) {
      if (d.nt.includes(o)) p += old ? 6 : 10;
      p += Math.min(d.nx.split(o).length - 1, old ? 1 : 4); // antall treff i teksten
    }
    if (page && d.nt.startsWith(phrase)) p += 3; // «konkurranse»: siden Konkurranser før hvert enkelt år
    if (words.length > 1 && (d.nt.includes(phrase) || d.nx.includes(phrase))) p += 6; // ordene står etter hverandre
    if (en && d.s === "en") p += 20; // engelske sider først på engelsk
    return p;
  };

  const load = async () => {
    if (index) return index;
    status.textContent = T.loading;
    const r = await fetch(`${base}/sok.json`);
    if (!r.ok) throw new Error(r.status);
    index = (await r.json()).map((d) => ({ ...d, x: d.x.normalize("NFC") })).map((d) => ({ ...d, nt: norm(d.t), nx: norm(d.x) }));
    return index;
  };

  // Utdrag rundt første treff, med søkeordene markert
  const excerpt = (d, words) => {
    const i = Math.max(0, ...words.map((o) => d.nx.indexOf(o)).filter((i) => i >= 0).slice(0, 1));
    const from = Math.max(0, i - 60);
    let s = (from ? "… " : "") + d.x.slice(from, from + 220) + (from + 220 < d.x.length ? " …" : "");
    const p = document.createElement("p");
    const rx = new RegExp(`(${words.map((o) => o.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "gi");
    // Marker i originalteksten der normalisert tekst matcher (enkel variant: samme lengde for vanlige bokstaver)
    let last = 0;
    for (const m of norm(s).matchAll(rx)) {
      p.append(s.slice(last, m.index));
      const mark = document.createElement("mark");
      mark.textContent = s.slice(m.index, m.index + m[0].length);
      p.append(mark);
      last = m.index + m[0].length;
    }
    p.append(s.slice(last));
    return p;
  };

  const search = async () => {
    const q = field.value.trim();
    const url = new URL(location.href);
    q ? url.searchParams.set("q", q) : url.searchParams.delete("q");
    history.replaceState(null, "", url);
    out.replaceChildren();
    if (q.length < 2) { status.textContent = ""; return; }
    let all;
    try { all = await load(); } catch { status.textContent = T.failed; return; }
    const words = norm(q).split(/\s+/).filter((o) => o.length > 1);
    const hits = all
      .filter((d) => (en ? true : d.s === "nb"))
      .map((d) => {
        if (!words.every((o) => d.nt.includes(o) || d.nx.includes(o))) return null;
        return { d, p: score(d, words) };
      })
      .filter(Boolean)
      .sort((a, b) => b.p - a.p || (b.d.d || "").localeCompare(a.d.d || ""))
      .slice(0, 40);
    status.textContent = hits.length ? T.results(hits.length) : `${T.none} «${q}»`;
    for (const { d } of hits) {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = base + d.u;
      const title = document.createElement("b");
      title.textContent = d.t;
      const meta = document.createElement("span");
      meta.className = "search__meta";
      meta.textContent = [d.k, d.d && new Date(d.d).toLocaleDateString(en ? "en-GB" : "nb-NO", { day: "numeric", month: "long", year: "numeric" })].filter(Boolean).join(" · ");
      a.append(meta, title, excerpt(d, words));
      li.append(a);
      out.append(li);
    }
  };

  let timer;
  field.addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(search, 150); });
  form.addEventListener("submit", (e) => { e.preventDefault(); search(); });
  const q = new URL(location.href).searchParams.get("q");
  if (q) { field.value = q; search(); }
  field.focus();
})();
