# ✍️ Writing Agent

[English](README.md) | [Français](README.fr.md) | [Español](README.es.md) | [中文](README.zh.md) | [Nederlands](README.nl.md) | [Русский](README.ru.md) | [한국어](README.ko.md)

**Schrijf met AI in je eigen stem en vergelijk het concept met duizenden gepubliceerde boeken en nieuwsartikelen.**
*Aangedreven door de Ghost Protocol-methodologie*

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-20%2B-green.svg)](https://nodejs.org/)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

> Deze pagina is een samenvatting van versie 3.0. De volledige, actuele documentatie is in het [Engels](README.md).

Writing Agent is een open-source CLI-tool. Hij schrijft blogs, posts, e-mails en andere teksten op basis van een stemprofiel dat jij beheert en feiten die jij aanlevert. Daarna voert hij 40 controles uit, zoals op hakkerige zinnen, clichés en herhaalde zinsopeningen.

De grenzen zijn gemeten met 2.092 fragmenten uit boeken, tijdschriften en kranten in het publieke domein en 4.088 artikelen van Wikinews.

**Wat hij niet belooft.** De tool probeert AI-detectoren niet te omzeilen en geen enkele tool kan de uitslag garanderen. Vermeld het gebruik van AI als een school, uitgever of platform dat vraagt.

### Nieuw in v3.0 (december 2026)

- **Geen verzonnen verhalen.** Het concept gebruikt alleen wat je in `--context` zet. Ontbreekt er een feit, dan staat er een notitie `[ADD: ...]`.
- **Vergeleken met echte teksten.** 96% van de boekfragmenten en 98% van de nieuwsartikelen slaagt.
- **Schrijfnotities.** `ghost craft` toont 15 technieken van goede schrijvers, met een voorbeeld en de bron.

---

## Inhoudsopgave

- [Hoe het werkt](#hoe-het-werkt)
- [Architectuur](#architectuur)
- [Installatie](#installatie)
- [Snel starten](#snel-starten)
- [CLI-referentie](#cli-referentie)
- [Contenttypes](#contenttypes)
- [Het 40-punts QA-systeem](#het-40-punts-qa-systeem)
- [Platformadapters](#platformadapters)
- [Stemprofielen](#stemprofielen)
- [Configuratie](#configuratie)
- [Wiki & voorbeelden](#wiki--voorbeelden)
- [Onderzoek & citaties](#onderzoek--citaties)
- [Bijdragen](#bijdragen)
- [Licentie](#licentie)

---

## Hoe het werkt

Ghost Protocol v3 werkt volgens vier kernwetten:

1. Gebruik alleen je eigen feiten.
2. Jouw stem gaat voor.
3. Leer de techniek, kopieer de woorden niet.
4. Vergelijk het concept met gepubliceerde teksten.

### De 5-fase pipeline

```
┌─────────────────────────────────────────────────────────────────────┐
│                      GHOST PROTOCOL PIPELINE                        │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  ┌──────────┐   ┌──────────┐   ┌──────────┐   ┌──────────┐   ┌──┐ │
│  │ STAGE 1  │──▶│ STAGE 2  │──▶│ STAGE 3  │──▶│ STAGE 4  │──▶│5 │ │
│  │ Profile  │   │ Pattern  │   │  40-Pt   │   │ Platform │   │  │ │
│  │ Intake   │   │ Inject   │   │   QA     │   │ Adapt    │   │  │ │
│  └──────────┘   └──────────┘   └────┬─────┘   └──────────┘   └──┘ │
│                                     │                               │
│                              FAIL? ◀┘                               │
│                                │                                    │
│                         ┌──────▼──────┐                             │
│                         │  Targeted   │                             │
│                         │  Revision   │──── Loop back to Stage 2    │
│                         └─────────────┘                             │
└─────────────────────────────────────────────────────────────────────┘
```

---

## Installatie

### Vereisten

- Node.js 20+
- npm of yarn
- Een Anthropic API-sleutel (voor Claude) OF OpenAI API-sleutel (voor GPT-4)

### Installeren

```bash
git clone https://github.com/itallstartedwithaidea/writing-agent.git
cd writing-agent
npm install
npm link
cp config/default.yaml config/local.yaml
```

---

## Snel starten

### Een LinkedIn-post schrijven

```bash
ghost write --type linkedin --topic "Why most Google Ads accounts waste 40% of budget on branded search they'd get organically"
```

### Een blogpost schrijven

```bash
ghost write --type blog --topic "The ROAS trap: why your client thinks they're winning while actually losing" --length 1500
```

### Een Reddit-reactie schrijven

```bash
ghost write --type reddit-comment --context "Someone asked: What's the biggest Google Ads mistake you see?" --tone casual
```

### Detectie-QA op bestaande tekst uitvoeren

```bash
ghost check --file my-article.md
ghost check --text "paste your text here"
ghost check --file my-article.md
```

---

## Contenttypes

| Type | CLI-flag | Beschrijving | Standaardlengte |
|------|----------|-------------|---------------|
| Blogpost | `blog` | Lange-vorm expertcontent voor websites/Substack | 1200 woorden |
| LinkedIn-post | `linkedin` | Professioneel thought leadership, scroll-stoppend | 200 woorden |
| Reddit-post | `reddit` | Kennisdeling op peerniveau, community-stem | 400 woorden |
| Reddit-reactie | `reddit-comment` | Directe reactie, casual, specifiek | 150 woorden |
| Substack-artikel | `substack` | Nieuwsbrief-stijl, persoonlijk, serieel | 1500 woorden |
| Witboek | `whitepaper` | Data-onderbouwd, gezaghebbend, gestructureerd | 3000 woorden |
| E-mail | `email` | Direct, geen opvulling, actiegericht | 150 woorden |
| Instagram-bijschrift | `instagram` | Visueel-eerst, persoonlijkheid voorop | 150 woorden |
| Facebook-bericht | `facebook` | Boeiend, deelbaar, community | 200 woorden |
| X/Twitter | `twitter` | Krachtig, opinionated, thread-ready | 280 tekens |
| Websitetekst | `website` | Conversiegericht, duidelijk, voordeel-geleid | 500 woorden |
| Antwoord | `reply` | Context-aangepast, waardetoevoegend | 100 woorden |

---

## Het 40-punts QA-systeem

Elk concept doorloopt 40 controles. 20 worden in de tekst gemeten; de rest zijn herinneringen die niet meetellen. Een concept slaagt zonder harde fouten en met hoogstens 3 lichte fouten. De volledige lijst staat in [de wiki](docs/wiki/03-the-40-checks-explained.md) (Engels).

---

## Journalistiek onderzoek (v2.0)

### Wat echte schrijvers doen (wat AI niet doet)

| Patroon | Echt schrijven | AI-schrijven |
|---|---|---|
| **Alinealengte** | 1-2 zinnen (nieuws), varieert sterk (features) | 3-5 zinnen, verdacht uniform |
| **Zinslengte** | 7-52 woorden bereik binnen één artikel | 15-25 woorden consistent |
| **Opening** | Scène, specifiek feit, of nieuws-lede | "In de snel veranderende wereld van vandaag..." |
| **Overgangen** | Abrupte sprongen, sectie-onderbrekingen, "Maar." | "Dat gezegd hebbende," "Dus wat betekent dit?" |
| **Data** | 15,2%, $36,8M, 0-van-5 in 23 balbezit | "aanzienlijke toename," "de data toont" |
| **Metaforen** | Eén en klaar. Nooit meer gerefereerd. | Eén metafoor door het hele stuk |
| **Stem** | 2-3 specifieke persoonlijkheidsmomenten per 800 woorden | Persoonlijkheidsmarkers in elke alinea |
| **Einde** | Citaat, specifiek feit, of stopt gewoon | Samenvattingslijst of "Wat is de takeaway?" |

---

## Onderzoek & citaties

Ghost Protocol is gebouwd op onderzoek van 50+ bronnen plus het v2-journalistiekcorpus. Volledige academische citaties staan in `docs/wiki/09-research-and-citations.md`.

---

## Bijdragen

Zie [CONTRIBUTING.md](CONTRIBUTING.md) voor richtlijnen. Belangrijke gebieden waar bijdragen welkom zijn:

- **Nieuwe platformadapters** (TikTok, Discord, Slack, etc.)
- **Stemprofiel-templates** voor verschillende industrieën
- **Aanvullende QA-controles** naarmate nieuwe detectiemethoden opkomen
- **Detector API-integraties** voor nieuwe detectietools
- **Taalondersteuning** buiten het Engels
- **Benchmark-datasets** voor tests

---

## Licentie

MIT-licentie. Zie [LICENSE](LICENSE) voor details.

---

## Disclaimer

Writing Agent is ontworpen om schrijvers te helpen authentieke, hoogwaardige content te produceren. Het is niet ontworpen om academische oneerlijkheid, fraude of misleiding te faciliteren. Het doel van de tool is ervoor te zorgen dat AI-geassisteerd schrijven de kwaliteit, stem en authenticiteit behoudt die lezers verwachten en verdienen. Gebruik verantwoord.

---

<p align="center">
  <strong>Gebouwd door <a href="https://itallstartedwithaidea.com">It All Started With A Idea</a></strong><br>
  <em>Onderdeel van het <a href="https://ahmeego.com/">ahmeego.com</a>-ecosysteem</em>
</p>
