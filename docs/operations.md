# Drift: kontoer, hemmeligheter og rutiner

Driftshåndboken for hpgt.com. Den skal gjøre det mulig for en ny administrator å ta over uten å spørre den forrige.
Hvordan nettstedet henger sammen, står i [architecture.md](architecture.md), og hvorfor det er bygd slik, i
[decisions/](decisions/README.md).

**Regel:** endres oppsett, kontoer eller nøkler, oppdateres denne filen i samme pull request (eller i en egen pull
request samme dag, hvis endringen ble gjort i et dashbord).

## Hvor endres hva?

| Innstilling | Hvor |
|---|---|
| Adresse, e-postadresser, org.nr., Vipps, Facebook og Instagram, lenken til flysteder, statussiden (`statusPage`) | `src/data/site.json` |
| Forhåndsvisningsmodus (`prototype`), standardbildet for deling (`shareImage`), tokenet for Web Analytics (`webAnalytics`), adressen til GoatCounter (`goatcounter`) | `src/data/site.json` |
| Menyer og seksjoner (en side med eget punkt i toppmenyen, som Tandem, kan også stå som knapp i en seksjon uten å flytte seksjonsmarkeringen) | `src/data/menu.json` |
| Innhold, styret, RadioID-registeret, standardbilder | Pages CMS |
| Nettstedsnøkkelen for Turnstile, ID-ene til GitHub-appen | GitHub → `hpgt-web` → Settings → Environments → `production` (variabler) |
| Hemmeligheter (Turnstile-hemmeligheten, appnøkkelen, Cloudflare-tokenet) | Cloudflare og `production`, aldri i filer (se [Hemmeligheter og variabler](#hemmeligheter-og-variabler)) |
| DNS, videresendingen fra `www`, DNSSEC og soneinnstillingene for hpgt.com | `infra/hpgt.com/terraform.tfvars` i det private repoet [hpgt-com/operations](https://github.com/hpgt-com/operations) (se `infra/README.md` der) |

En verdi ligger utenfor repoet bare når den er hemmelig eller bare publiseringsjobben skal bruke den. Alt annet står i
`site.json` og endres med én pull request.

## Hva ligger i Git, og hva gjør ikke

Git er fasiten for alt som kan ligge der. Resten settes for hånd i et dashbord og står derfor her, så det ikke blir
glemt.

| I Git (endres med pull request) | Utenfor Git (settes for hånd, beskrevet under) |
|---|---|
| Innhold, design, kode | Hemmeligheter i Cloudflare og i GitHub-miljøene |
| Bygg og publisering (`.github/workflows/`) | Cloudflare: egne domener (custom domains) på Workeren og Turnstile-widgeten |
| Cloudflare-oppsettet for Workeren (`wrangler.jsonc`), også at `workers.dev`-adressen og forhåndsvisningsadressene er slått av | GitHub-miljøene og variablene deres |
| Sikkerhetshoder og videresendinger (`public/_headers`, `_redirects`) | GitHub-appene og hvor de er installert |
| Regelsettet for `main`, også unntaket for Pages CMS-appen, i `github.json` i `hpgt-com/operations` (settes med `scripts/apply-settings.mjs` der) | Pages CMS: hvem som er invitert |
| Hva redaktørene ser (`.pages.yml`) | Anthropic: federation-regelen og tjenestekontoen |
| DNS, videresendingen fra `www`, DNSSEC og soneinnstillingene (OpenTofu i `infra/` i hpgt-com/operations) | |

## Kontoer

| Konto | Hva | Eier / hvem har tilgang |
|---|---|---|
| GitHub-organisasjonen `hpgt-com` | Repoene `hpgt-web`, `flying-sites`, `status`, `guidelines`, `repo-template`, `.github` og de private `form-submissions` og `operations`. Plan: GitHub Team, gratis gjennom GitHub for Nonprofits (GitHub Support-sak 4796969) | Eierne av organisasjonen (2FA påkrevd) |
| Cloudflare-kontoen «HPGT» | Workeren `hpgt-web`, DNS for hpgt.com, Turnstile, Web Analytics | Medlemmene av kontoen |
| Namecheap | Registrar for hpgt.com (navnetjenerne peker til Cloudflare) | Den som har tilgangen hos registraren |
| Google Workspace | E-post på @hpgt.com (MX, SPF, DKIM, DMARC og TLS-RPT ligger i Cloudflare DNS). Gruppen `drift@hpgt.com` tar imot TLS-RPT-rapportene. `postmaster@` og `abuse@` er reservert i Workspace og håndteres av Google | Administratoren av Workspace |
| platform.claude.com (Anthropic) | Oversettelse til engelsk, betalt med forhåndskjøpt kreditt | Administratorene av organisasjonen |
| GoatCounter | Besøksstatistikk og klikkhendelser for hpgt.com (`hpgt-web`) og flysteder (`hpgt-flysteder`), én konto med to nettsteder | Brukerne av kontoen (Settings → Users) |
| Meta Business-kontoen til HPGT (business.facebook.com) | Eier Facebook-siden HPGT, appen «HPGT Site» (App ID 179648635481376) og systembrukeren «hpgt.com» som legger ut innlegg fra nettstedet (se [Facebook-siden](#facebook-siden)) | Administratorene av Business-kontoen |
| Pages CMS (app.pagescms.org) | Editoren. Administratorer logger inn med GitHub, redaktører med e-post | Administratorer inviterer redaktører |

Når noen går ut av styret: fjern dem fra hver konto over, og sjekk at minst to personer fortsatt har eiertilgang til
GitHub-organisasjonen og til Cloudflare.

**GitHub Team (nonprofit):** hvert medlem av organisasjonen bruker en lisens. Rabatten (100 %) skal dekke hver av dem.
Etter at et medlem er lagt til: sjekk at Settings → Billing and licensing i `hpgt-com` viser $0. Gjør den ikke det,
eller ber GitHub om at nonprofit-statusen fornyes, svar på supportsaken over eller søk på nytt på
github.com/solutions/industry/nonprofits. Uten planen virker de offentlige repoene som før. Bare regelsettene og
godkjennerne i miljøene i de private repoene (`form-submissions` og `operations`) slutter å gjelde.

## Hemmeligheter og variabler

| Navn | Hvor | Type | Hva | Fornyes |
|---|---|---|---|---|
| `CLOUDFLARE_API_TOKEN` | GitHub `hpgt-web` → Environments → `production` | Hemmelighet | Publiserer Workeren `hpgt-web`, og bare den. Lages under Cloudflare → Workers & Pages → hpgt-web → Settings → Builds → «API token for external CI/CD» | Årlig |
| `CLOUDFLARE_ACCOUNT_ID` | Samme miljø | Hemmelighet | Hvilken Cloudflare-konto | Aldri |
| `TURNSTILE_SITEKEY` | Samme miljø | Variabel | Den offentlige nøkkelen til Turnstile-widgeten «hpgt.com skjemaer». Settes inn ved publisering | Med en ny widget |
| `GH_APP_ID`, `GH_APP_INSTALLATION_ID` | Samme miljø | Variabel | GitHub-appen «HPGT Web Forms» og installasjonen dens, som bare gjelder det private repoet `hpgt-com/form-submissions` | Aldri |
| `TURNSTILE_SECRET` | Cloudflare → Workers & Pages → hpgt-web → Settings → Variables and Secrets | Hemmelighet | Workerens kontroll av Turnstile-svar | Hvis den kan ha lekket |
| `GITHUB_APP_PRIVATE_KEY` | Samme sted | Hemmelighet | Den private nøkkelen til appen (.pem). Workeren lager tokens for én time med den | Hvis den kan ha lekket |
| `ANTHROPIC_ORGANIZATION_ID`, `ANTHROPIC_FEDERATION_RULE_ID`, `ANTHROPIC_SERVICE_ACCOUNT_ID`, `ANTHROPIC_WORKSPACE_ID` | GitHub `hpgt-web` → Environments → `translation` | Variabler | Hvilken federation-regel og tjenestekonto innloggingen bruker. Ingen nøkkel er lagret | Aldri |
| `APP_CLIENT_ID` | GitHub `hpgt-web` → Settings → Secrets and variables → Actions → Variables | Variabel | Client ID til klubbens felles GitHub-app «HPGT Automation» (før «HPGT Web Dependabot»), som her slår på automatisk merge av npm-oppdateringer fra Dependabot, så merge starter publiseringen. Ikke hemmelig. Mangler den, merges npm manuelt | Aldri |
| `APP_PRIVATE_KEY` | GitHub `hpgt-web` → Environments → `automerge` | Hemmelighet | Den private nøkkelen til appen (.pem). Arbeidsflyten lager et token for én time med den | Hvis den kan ha lekket |
| `FACEBOOK_PAGE_ID` | GitHub `hpgt-web` → Environments → `facebook` | Variabel | ID-en til Facebook-siden HPGT | Aldri |
| `FACEBOOK_PAGE_TOKEN` | Samme miljø | Hemmelighet | Sidetoken for systembrukeren i Meta Business. Kan bare legge ut på og lese innleggene til siden. Utløper ikke | Hvis det kan ha lekket, eller systembrukeren byttes |
| Tokenet for Cloudflare Web Analytics | `src/data/site.json` → `webAnalytics` | I Git (offentlig) | Anonym besøksstatistikk. Tom = av | – |
| Adressen til GoatCounter | `src/data/site.json` → `goatcounter` | I Git (offentlig) | Anonym besøksstatistikk og klikkhendelser (`hpgt-web.goatcounter.com`, samme GoatCounter-konto som flysteder). Tom = av | – |

Alle miljøene (`production`, `translation`, `automerge` og `facebook`) er begrenset til grenen `main`.

**Utløpsdatoene** for alle tokens og nøkler i klubben (og domenet) ligger i det private repoet
[hpgt-com/operations](https://github.com/hpgt-com/operations) (`expiry.json`), ikke her: en ukentlig sjekk der oppretter
en sak før noe utløper. Oppdater datoen der hver gang et token eller en nøkkel fornyes eller byttes.

## Rutiner

### Invitere en ny redaktør
1. Logg inn på app.pagescms.org med GitHub, åpne `hpgt-web` → **Collaborators** → **Invite** med e-postadressen.
2. Redaktøren får en e-post og logger inn med den. Redaktøren ser bare det `.pages.yml` viser.
3. Fjern redaktøren samme sted når vedkommende ikke lenger skal skrive.

### Forhåndsvise et innlegg før det publiseres, og dele det
1. Kryss av for **Utkast (forhåndsvisning)** på innlegget i Pages CMS og lagre. Etter 2–3 minutter kan det leses på
   `hpgt.com/utkast/<address>/` (for eksempel `hpgt.com/utkast/mitt-innlegg/`). Utkast vises ikke på forsiden, under
   Nytt, i søket eller i nettstedskartet, og de har `noindex`. Adressen er ikke hemmelig: alle med lenken kan lese det.
2. Når det er klart: fjern krysset og lagre. Innlegget publiseres da på sin vanlige adresse, og utkastadressen
   forsvinner.
3. Med **Legg ut på Facebook-siden til HPGT** på legges innlegget ut på klubbens Facebook-side noen minutter etter
   publisering, som siden (se [Facebook-siden](#facebook-siden)).
4. Publiserte innlegg har en **Kopier lenke**-knapp nederst. Den kopierer adressen til innlegget, som limes inn i et
   nytt innlegg i klubbens Facebook-gruppe (Facebook henter bildet og tittelen). Facebook lar ikke apper publisere i
   grupper, og delingsvinduet kan ofte ikke dele til en gruppe, så dette gjøres for hånd. Er innlegget lagt ut på
   Facebook-siden, kan en administrator av siden i stedet dele det derfra: Del → Gruppe, som HPGT.
5. Konkurransesidene (Pages CMS → «Konkurranser») har samme hake. Et utkast vises på
   `hpgt.com/utkast/klubben/konkurranser/ÅR/`, ikke i oversikten på Konkurranser eller i søket, og har `noindex`.

### Facebook-siden

Jobben `facebook` i «Bygg og publiser» legger ut innlegg som har **Legg ut på Facebook-siden til HPGT** på
(`scripts/facebook/post.mjs`, [0011](decisions/0011-facebook-page-posts.md)). Bare publiserte innlegg datert de siste
14 dagene, høyst tre per kjøring. Innlegget får tittel, ingress og adressen, og Facebook henter bildet fra siden.
Jobben ser hva som er lagt ut ved å lese sidens innlegg: et innlegg regnes som lagt ut hvis tittelen står først i
teksten, eller lenkekortet eller teksten peker til adressen (Facebook fjerner ofte adressen fra teksten). Slettes alle
utgavene av et innlegg på Facebook innen 14 dager, legges det ut igjen ved neste publisering. Fjern haken i Pages CMS først. Uten `FACEBOOK_PAGE_ID` og
`FACEBOOK_PAGE_TOKEN` viser jobben bare hva den ville lagt ut.

**Sette det opp (én gang), i Meta Business-kontoen som eier siden:**
1. developers.facebook.com → My Apps → Create App → typen **Business**, knyttet til Business-kontoen til HPGT. Navn
   f.eks. «HPGT hpgt.com». Legg til bruksområdet for å administrere sider (Pages API).
   Klubben har fra før appen «HPGT Site» (fra WordPress-tiden), som kan brukes i stedet: nullstill *App secret*
   (App settings → Basic), fjern gamle WordPress-adresser og roller, knytt den til Business-kontoen
   (business.facebook.com → Settings → Accounts → Apps → Add → Connect an app ID) og gjenopprett Graph API-tilgangen
   hvis Meta har slått den av (Alerts i dashbordet). Den er av typen «None» og trenger ikke noe produkt: tillatelsene
   velges når tokenet lages (steg 4). En gjenopprettet app får bare bruke den nyeste API-versjonen, så `GRAPH` i
   `scripts/facebook/post.mjs` må være den nyeste.
   Sett appen i **Live**-modus (personvernerklæring: `https://hpgt.com/personvern/`). I utviklingsmodus ser bare de
   med en rolle i appen innleggene den legger ut.
2. business.facebook.com → Settings → Users → **System users** → Add: en systembruker med rollen Employee.
3. Gi systembrukeren tilgang til siden HPGT (Assign assets → Pages → «Create content») og til appen.
4. Generate new token for systembrukeren: velg appen, utløp **Never**, og tillatelsene `pages_manage_posts`,
   `pages_read_engagement` og `pages_show_list`.
5. Hent sidetokenet: `GET https://graph.facebook.com/v27.0/me/accounts` med systembrukerens token. Svaret har
   `id` (side-ID-en) og `access_token` (sidetokenet) for HPGT. Gjør dette på din egen maskin; lim aldri tokenet inn i
   en sak, en chat eller en fil i repoet.
6. GitHub `hpgt-web` → Settings → Environments → New environment `facebook`, begrenset til `main`. Legg inn variabelen
   `FACEBOOK_PAGE_ID` og hemmeligheten `FACEBOOK_PAGE_TOKEN`.
7. Test: lag et innlegg med haken på og sjekk loggen til jobben `facebook` og Facebook-siden.

Meta kan be om at virksomheten (klubben) verifiseres før appen får bruke tillatelsene. Så lenge bare klubbens egne
roller bruker appen, trengs ikke full App Review.

**Verifisering av klubben** (Business-kontoen → Security Center → Business Verification): typen er **Institution**
(ideell organisasjon), navnet er «Harstad Hang- og Paragliderklubb» nøyaktig som i Enhetsregisteret, og det
alternative navnet er HPGT. Meta finner klubben i offentlige registre. Velg treffet med samme telefonnummer som i
Enhetsregisteret. Trengs et dokument, kan du bruke en utskrift fra brreg.no (uten roller).

**Data access renewal (årlig):** Meta krever at appen gjennomgås omtrent en gang i året. Appen kan ikke settes i Live
før det er gjort, og den blir begrenset hvis fristen går ut. Meta varsler under Required actions og på e-post. Svarene
som ble brukt i desember 2026:
- Allowed usage: bekreft `public_profile` og `email` (de brukes ikke).
- Data processors: GitHub, Inc., «IT solutions and services, including cloud storage and processing», USA
  (tokenet ligger som hemmelighet i GitHub Actions).
- Ansvarlig: Harstad Hang- og Paragliderklubb (org.nr. 996 870 618), Norge. Henvendelser fra myndigheter: No,
  og None of the above.
- Personvernerklæring: `https://hpgt.com/personvern/`. Nettsted: `https://hpgt.com`. Facebook Login: No.
  Instruksjonene for gjennomgang forklarer at appen bare brukes på serversiden til å legge ut på klubbens egen side.

**Graph API-versjonen** står i `scripts/facebook/post.mjs` (`GRAPH`). Den er v27.0 (november 2026). Meta støtter hver
versjon i omtrent to år; bytt til en nyere i en pull request før den går ut (Meta sender e-post til utviklerne av
appen).

### Fornye Cloudflare-tokenet (årlig)
1. Cloudflare → Workers & Pages → `hpgt-web` → Settings → Builds → **Create token**. Navn:
   `hpgt-web publish (worker hpgt-web)`, levetid 12 måneder.
2. GitHub → `hpgt-web` → Settings → Environments → `production` → `CLOUDFLARE_API_TOKEN` → lim inn.
3. Actions → «Bygg og publiser» → **Run workflow**. Når den er grønn: slett det gamle tokenet under Cloudflare → Manage
   Account → Account API Tokens.
4. Sett den nye utløpsdatoen i `expiry.json` i det private repoet `hpgt-com/operations` (pull request). Den ukentlige
   sjekken «Utløper snart» der oppretter en sak 45 dager før neste utløp.

Når tokenet har gått ut, blir «Bygg og publiser» rød på jobben `publish`, og endringer fra Pages CMS går ikke ut før
tokenet er byttet.

### Behandle en RadioID-innmelding
1. En sak kommer i det **private** repoet `hpgt-com/form-submissions` med etiketten `radioid` (følg det med
   **Watch → Custom → Issues** for å få e-post). Innmeldingene inneholder navn og kommentarer og ligger derfor aldri i et
   offentlig repo. Bare den ferdige oppføringen publiseres, i `radio-id.json`.
2. Oppdater registeret i Pages CMS (RadioID) og lagre.
3. Lukk saken.

### Legge inn en sponsor for en konkurranse
1. Pages CMS → «Konkurranser» → året → «Sponsorer» → legg til firmanavn, logo og lenke (https://…). Lagre.
2. Logoene vises nederst på konkurransesiden under «Sponsorer», og hver logo lenker til bedriften. Har teksten allerede
   en overskrift «Sponsorer» med logoer (de gamle sidene), brukes den i stedet.

### Legge inn en sponsor
1. Pages CMS → «Sponsorer» → legg til firmanavn, logo (helst SVG, ellers PNG med gjennomsiktig bakgrunn), lenke og
   eventuelt «Vises fra og med» og «Vises til og med». Lagre. Siden publiseres med en gang.
2. Stripen «Støttet av» vises nederst på alle sidene så lenge minst én sponsor er aktiv. Bygget trimmer og skalerer
   logoene. Logoene står i gråtoner rett på bakgrunnen og får farger når man peker på dem (på mobil når man trykker). I mørk visning byttes lyst
   og mørkt i logoen, så fargene blir litt lysere. En logo med egen farget bakgrunn blir stående som en firkant, så be
   om en versjon med gjennomsiktig bakgrunn.
3. Datoene gjelder i norsk tid. «Bygg og publiser» kjører hver natt kl. 00:05 norsk tid, men publiserer
   bare når en sponsor starter eller går ut den dagen (jobben `dates`, `scripts/sponsor-dates.mjs`). Andre netter
   stopper den etter noen sekunder.
4. GitHub slår av planlagte kjøringer i et offentlig repo når det ikke har vært aktivitet på 60 dager. «Hold planene i
   live» (`.github/workflows/keepalive.yml`) slår dem på igjen via API-et den 1. hver måned, uten commits. Kommer det
   likevel e-post om at en arbeidsflyt er slått av, slå den på under Actions → «Bygg og publiser» → **Enable workflow**,
   eller kjør den for hånd på datoen.

### Behandle en feilmelding («Meld feil»)
1. Hver side har lenken «Meld feil på denne siden» nederst (engelsk: «Report an error on this page»). Den åpner
   `/meld-feil/` (`/en/report-error/`) med adressen til siden fylt inn. Meldingen blir en sak i det **private** repoet
   `hpgt-com/form-submissions` med etiketten `feedback`. Navn og e-post er valgfritt og oppgis bare av dem som vil ha
   svar.
2. Rett feilen i Pages CMS (eller med en pull request), svar hvis avsenderen har lagt igjen kontaktinformasjon, og lukk
   saken.

### Hva overvåker hva

Fire uavhengige sjekker. Følg repoene som er nevnt under (Watch → Custom → Issues) for å få e-postene.

| Sjekk | Kjører hvor, hvor ofte | Sjekker | Varsler med |
|---|---|---|---|
| **Upptime** ([status.hpgt.com](https://status.hpgt.com), `hpgt-com/status`) | GitHub Actions, hvert 5. minutt. Uavhengig av Cloudflare | hpgt.com, skjemaene (`/api/radioid` svarer 405), flysteder.hpgt.com, datatjenesten (`status.json` sier `"ok":true`) | En sak i `hpgt-com/status`, som lukkes når alt virker igjen. Den offentlige statussiden viser oppetid og hendelser |
| **Helsesjekk** (`.github/workflows/health.yml`) | GitHub Actions, hver time | Sidene svarer, sikkerhetshodene (også ved feil i Workeren), den ekte Turnstile-nøkkelen, videresendingen fra `www`, sertifikatet ≥ 14 dager | En sak med etiketten `bug` her, som lukkes når alt er i orden |
| **Varsler fra Cloudflare** | Cloudflare | DDoS-angrep, misbruksrapporter, blokkeringer, sertifikatet (Universal SSL), ukentlig Web Analytics | E-post (se «Overvåke skjemaene» under) |
| **Utløpsdatoer** («Utløper snart» i det private `hpgt-com/operations`) | GitHub Actions, mandager | Tokens, nøkler og domenet, 45 dager i forveien (90 for domenet) | En sak i `hpgt-com/operations` |

flying-sites har også egne sjekker (helsesjekk av datatjenesten hver time, nattlig sikkerhetskopi, UptimeRobot); se
`docs/operations.md` der. Planlagte arbeidsflyter stopper etter 60 dager uten aktivitet i et offentlig repo (GitHub
sender e-post først). Her og i `hpgt-com/competition` slår `.github/workflows/keepalive.yml` dem på igjen hver måned;
ellers slås de på under Actions. Upptime committer med noen minutters mellomrom, så dens egen plan stopper
aldri.

**Oppsettet for Upptime:** sjekkene står i `.upptimerc.yml` i `hpgt-com/status` (endres med pull request). Den kjører
med GitHub-appen «HPGT Status» (bare installert på det repoet, Contents og Issues; nøkkelen ligger i miljøet `status`),
ikke et personlig token, og appen står på unntakslisten i regelsettet for det repoet fordi den committer resultatene
til `main`. Siden er GitHub Pages fra grenen `gh-pages`, på `status.hpgt.com` (Cloudflare DNS: `status` CNAME
`hpgt-com.github.io`, DNS only). Lenken «Driftsstatus» i bunnteksten er `site.json` → `statusPage`.

### Overvåke skjemaene (logger og varsler)
- **Logger:** Cloudflare → Workers & Pages → `hpgt-web` → **Observability**. Workeren skriver bare egne linjer, uten
  IP-adresse, nettleser eller innhold: `form path=/api/radioid status=201` for hvert skjemakall, `form-error stage=…` når
  GitHub-appen eller GitHub feiler, og `csp-report directive=… disposition=… blocked=… path=…` for hver CSP-rapport.
  Cloudflares egen logg per kall er slått av (`invocation_logs: false` i `wrangler.jsonc`), fordi den tar med
  IP-adressen. Linjene lagres i inntil 7 dager (Observability Free). Kontoen har ikke Workers Paid, så loggingen koster
  aldri noe: ved den daglige gratisgrensen (0,5 GB) stopper den til neste dag.
- **CSP-rapporter:** nettleserne sender brudd på CSP-en, også Trusted Types, til `/api/csp-report`
  (`worker/csp-report.js`). Søk etter `csp-report` i loggen. Et brudd på Trusted Types (`require-trusted-types-for`,
  `disposition=enforce`) betyr at noe på siden ble stoppet: et skript som setter HTML eller en skriptadresse fra en
  streng, i vår kode eller hos Turnstile eller Web Analytics.
- Hva det skal ses etter: mange `403` (Turnstile feilet eller feil opprinnelse) eller `429` (takstbegrensning) betyr at
  noen hamrer på skjemaene; `502` betyr at GitHub-appen eller nøkkelen dens ikke virker (se «Når publiseringen feiler»
  under).
- **Varsler:** Cloudflare → Manage Account → **Notifications**, på e-post. De ligger utenfor koden og står derfor her.
  De gjelder hele sonen hpgt.com, også flysteder.hpgt.com og data.hpgt.com, som er Workere i samme sone.

  | Varsel | Hva det betyr | Hva som gjøres |
  |---|---|---|
  | `hpgt.com zone – HTTP DDoS Attack Alert` | Cloudflare har stoppet et angrep | Vanligvis ingenting. Se under Security → Events hvis nettstedet var tregt |
  | `hpgt.com zone – Cloudflare abuse report alert` | Noen har rapportert domenet til Cloudflare | Les rapporten, svar ved behov |
  | `hpgt.com zone – Alerts for New Blocks` | Cloudflare Trust & Safety har blokkert innhold; nettstedet kan være utilgjengelig | Sjekk dashbordet, be om ny vurdering hvis det er feil |
  | `hpgt.com zone – Universal SSL Alert` | Sertifikatet kunne ikke valideres eller fornyes | Sjekk SSL/TLS → Edge Certificates og DNS-postene |
  | `hpgt.com zone – Web Analytics Metrics Update` | Jevnlige besøkstall | Ingenting, det er informasjon |
  | `Default budget alert (auto-created)` | Forbruk på et betalt produkt | Ingenting så lenge kontoen er på gratisplanen |

  Cloudflare varsler ikke når Cloudflare-API-tokenet går ut. Det gjør «Utløper snart» i hpgt-com/operations (se
  [Fornye Cloudflare-tokenet](#fornye-cloudflare-tokenet-årlig)).
- **Helsesjekk:** `.github/workflows/health.yml` sjekker hpgt.com utenfra hver time: sidene, sikkerhetshodene, den ekte
  Turnstile-nøkkelen, Workeren (`/api/` svarer 405 på GET), videresendingen fra `www` og at sertifikatet har minst
  14 dager igjen. Når noe er galt, oppretter den en sak med etiketten `bug` (følg repoet for å få e-post) og lukker den
  når alt er i orden igjen. GitHub slår av planen etter 60 dager uten commit; det kommer en e-post om det, og den slås
  på igjen under Actions → «Helsesjekk».

### Bytte nøkkelen til GitHub-appen «HPGT Web Forms»
1. hpgt-com → Settings → Developer settings → GitHub Apps → HPGT Web Forms → **Generate a private key**.
2. Lim inn innholdet i .pem-filen som `GITHUB_APP_PRIVATE_KEY` i Cloudflare (se tabellen), og slett filen.
3. Test skjemaet, og slett den gamle nøkkelen på siden til appen.

### Legge til en side i den engelske versjonen
1. Legg filnavnet til siden (uten `.md`) til i `PAGES` i `scripts/translate/translate.mjs`.
2. Skal den norske adressen ha en engelsk, legg den til i `src/lib/english-paths.mjs`.
3. Pull request. Oversettelsen skjer ved neste publisering.

### Legge til et nytt skjema
Bruk Turnstile-widgeten «hpgt.com skjemaer» med en ny `action`, gi sakene en egen etikett i `hpgt-com/form-submissions`
(eller et eget privat repo hvis andre skal lese dem, se ADR 0007), legg siden til i `FORM_PAGES` i
`src/components/Head.astro` og i `public/_headers`, og sjekk `action` i Workeren. Ingen ny widget eller nye nøkler.

### Sette regelsettet for `main`
Regelsettet, også unntaket for Pages CMS-appen, står i `github.json` i `hpgt-com/operations`, og settes med
`node scripts/apply-settings.mjs --apply` der (se README-en i operations). Uten unntaket feiler lagring i Pages CMS med
«Changes must be made through a pull request».

### Rulle tilbake en publisering
- **Raskest:** Cloudflare → Workers & Pages → `hpgt-web` → **Deployments** → velg forrige versjon → **Rollback**.
- **Varig:** `git revert` av endringen i en pull request. Neste publisering legger da ut riktig versjon, og Git er
  fasiten igjen. En tilbakerulling bare i Cloudflare overskrives av neste publisering.

### Når publiseringen feiler

| Symptom | Sannsynlig årsak | Løsning |
|---|---|---|
| `build` feiler etter lagring i Pages CMS | Et ugyldig felt (dato, type, et bilde som mangler) | Les feilmeldingen, rett innlegget i CMS-et |
| `publish` feiler med en autentiseringsfeil | Cloudflare-tokenet har gått ut eller er slettet | Forny tokenet (se over) |
| `guard` feiler, og saken «Publisering stoppet: Pages CMS endret filer utenfor innholdet» opprettes | En commit lagret rett på `main` (fra Pages CMS, uten pull request) endret filer utenfor innholdet. GitHub kan også unnlate å knytte en sammenslått pull request til committen (sett med #99); da godtar `guard` committen hvis tittelen slutter med «(#N)» og GitHub har registrert akkurat den som sammenslåingen av pull request N | Finn ut hvem som lagret og hvorfor. Var det ikke meningen: `git revert` av committen i en pull request, og sjekk kontoen til redaktøren. Var det meningen: gjør endringen på nytt i en pull request. Publiseringen fortsetter når filene er som ved siste publisering |
| `guard` feiler med «Kunne ikke slå opp …», «Uventet svar …» eller «git … feilet» | Et oppslag i GitHub eller en Git-kommando feilet, så endringen kunne ikke kontrolleres helt | Kjør arbeidsflyten på nytt. Den publiserer aldri etter en ufullstendig kontroll |
| `guard` feiler med «Fant ikke forrige publisering …» | Den sist publiserte committen finnes ikke (historikken er skrevet om), eller ingen publisering har lyktes, så det er ingenting å sammenligne med | Se gjennom committene på `main` siden siste publisering, og kjør så «Bygg og publiser» for hånd (Actions → Run workflow). En manuell kjøring kontrollerer bare siste commit, og loggen viser hvem som kjørte den |
| `build` stopper på `check-media` | En fil i `public/media/` som ikke er et bilde eller en PDF | Fjern den, eller erstatt den med et bilde eller en PDF |
| `publish` stopper på «Sett inn skjemaenes ID-er» | En variabel i `production` mangler eller har feil format | Rett variabelen og kjør på nytt |
| `translate` advarer om innloggingen | Anthropic-federation, kreditten eller ID-ene | Nettstedet publiseres likevel, med de forrige oversettelsene. Sjekk platform.claude.com |
| `facebook` feiler, og saken «Facebook: innlegg ble ikke lagt ut på Facebook-siden» opprettes | Sidetokenet er ugyldig (systembrukeren eller appen er endret), Graph API-versjonen er utgått, eller innlegget svarte ikke med 200 | Nettstedet er publisert. Se loggen. Lag et nytt sidetoken (se [Facebook-siden](#facebook-siden)), eller kjør «Bygg og publiser» på nytt. Det som alt er lagt ut, hoppes over |
| Et skjema (RadioID eller «Meld feil») svarer «Noe gikk galt hos oss» | Appnøkkelen, installasjonen av appen eller ID-ene | Sjekk at appen er installert på `form-submissions` og at nøkkelen i Cloudflare er riktig |

## Domenet

Navnetjenerne for hpgt.com hos Namecheap peker til Cloudflare. `hpgt.com` og `www.hpgt.com` er egne domener (custom
domains) på Workeren, `www` sendes videre (301) til `hpgt.com`, og `prototype` er `false` i `site.json` (se
[decisions/0003](decisions/0003-cloudflare-workers.md)). DNS-postene, videresendingen og DNSSEC er kode i
`infra/hpgt.com/terraform.tfvars` i hpgt-com/operations og endres med pull request der, ikke i dashbordet.

E-posten ligger hos Google og påvirkes ikke av nettstedet, men DNS-postene for den (MX, SPF, DKIM `google._domainkey`,
DMARC og TLS-RPT `_smtp._tls`) ligger i Cloudflare DNS. DMARC-rapportene går til Cloudflare (Email → DMARC Management).
TLS-RPT-rapportene (feil i kryptert levering til Google) går til gruppen `drift@hpgt.com` i Google Workspace, som må
tillate e-post fra eksterne avsendere.

**DNSSEC** er på: Cloudflare signerer sonen (`dnssec = true`), og DS-posten (koblingen fra `.com` til nøkkelen hos
Cloudflare) ligger hos registraren, Namecheap → Domain List → hpgt.com → Advanced DNS → DNSSEC. Ingenting å gjøre i det
daglige. **Før navnetjenerne noen gang flyttes bort fra Cloudflare:** fjern DS-posten hos Namecheap først, vent et
døgn, slå så av DNSSEC (`dnssec = false` i `infra/hpgt.com/terraform.tfvars`, pull request i hpgt-com/operations) og
flytt. I motsatt rekkefølge slutter hpgt.com, også e-posten, å virke for alle som har en resolver som sjekker
signaturene, til det er rettet opp.

## Sikkerhetskopi

Alt innhold og all kode ligger i Git, med hele historikken, og er også klonet lokalt hos administratorene. Hver søndag
kopieres historikken i tillegg, kryptert, til en lagringstjeneste utenfor GitHub, og kopien prøves ved å gjenopprette
den. Jobben og fremgangsmåten for gjenoppretting står i hpgt-com/operations (README «Sikkerhetskopi av repoene»).
Skjemainnsendingene er ikke med, fordi de skal kunne slettes. Det finnes ingen database. Hemmelighetene ligger ikke i Git: de skal ikke ligge andre steder enn der tabellen over sier, og ved
behov lages nye i stedet.
