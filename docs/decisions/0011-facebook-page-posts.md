# 0011: Innlegg legges ut automatisk på Facebook-siden, ikke i gruppa

- **Status:** Foreslått
- **Dato:** 2026-12-16

## Bakgrunn
Nyheter og arrangementer skrives i Pages CMS og publiseres på hpgt.com, men mange medlemmer følger klubben på Facebook.
Å legge hvert innlegg ut der for hånd blir ofte glemt. Ønsket var at innlegg fra Pages CMS havner i klubbens
Facebook-gruppe, postet som klubbens Facebook-side (HPGT).

Meta stengte Groups API (også tillatelsen `publish_to_groups`) for alle API-versjoner i april 2024. Ingen app kan
lenger poste i en gruppe, heller ikke som en side som er medlem av gruppa. Det gjelder også Zapier, Make og lignende.
Til en Facebook-side kan en app fortsatt poste med Pages API (`pages_manage_posts`).

## Beslutning
- Innlegg får feltet `facebook` («Legg ut på Facebook-siden til HPGT») i Pages CMS, av som standard.
- Bygget lager `/facebook.json` med de publiserte innleggene som har feltet på (`src/pages/facebook.json.ts`).
- Jobben `facebook` i `deploy.yml` kjører etter `publish` og legger dem ut på siden med Graph API
  (`scripts/facebook/post.mjs`): tittel, ingress og adresse, med lenkeforhåndsvisning fra sidens `og:`-tagger.
  Innlegget står som siden HPGT, ikke som redaktøren, og redaktøren trenger ikke Facebook-innlogging.
- Hva som er lagt ut fra før, leses fra Facebook-siden selv (adressen står i teksten). Ingen tilstand i repoet, så
  en ny kjøring eller en kjøring som feilet halvveis, legger ikke ut noe to ganger. Bare innlegg datert de siste 14
  dagene, og høyst tre per kjøring.
- Tokenet er et sidetoken for en systembruker i klubbens Meta Business-konto, som ikke er knyttet til en person og
  ikke utløper. Det ligger bare i GitHub-miljøet `facebook` (begrenset til `main`), som bare jobben `facebook` bruker.
- Gruppa deles til for hånd fra Facebook-siden (Del → Gruppe), eller med «Kopier lenke» under innlegget.

## Konsekvenser
- Redaktørene krysser av én gang, og innlegget kommer på siden uten mer arbeid.
- Gruppa er fortsatt et manuelt steg.
- Klubben må ha en Meta-app og en Business-konto som eier siden, og Meta kan kreve at virksomheten verifiseres.
- Graph API-versjonen i `post.mjs` må byttes omtrent annethvert år, før Meta slutter å støtte den.
- Feiler jobben, er nettstedet likevel publisert, og det lages en sak.

## Alternativer som ble vurdert
- **Poste i gruppa med API:** ikke mulig etter april 2024.
- **Nettleserautomatisering innlogget som en person:** bryter vilkårene til Meta og kan få kontoen eller siden sperret.
- **Zapier, Make, IFTTT:** samme begrensning for grupper, og en tredjepart får sidetokenet.
- **Lagre Facebook-ID-en i innlegget:** krever at publiseringen skriver til `main`, som er beskyttet.
