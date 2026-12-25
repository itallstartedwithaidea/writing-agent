# ✍️ Writing Agent

[English](README.md) | [Français](README.fr.md) | [Español](README.es.md) | [中文](README.zh.md) | [Nederlands](README.nl.md) | [Русский](README.ru.md) | [한국어](README.ko.md)

**Escribe con IA en tu propia voz y compara el borrador con miles de libros y noticias publicados.**
*Impulsado por la metodología Ghost Protocol*

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-20%2B-green.svg)](https://nodejs.org/)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

> Esta página resume la versión 3.0. La documentación completa y actual está en [inglés](README.md).

Writing Agent es una herramienta CLI de código abierto. Redacta artículos, publicaciones, correos y otros textos a partir de un perfil de voz que tú controlas y de los datos que tú aportas. Después hace 40 comprobaciones: frases entrecortadas, frases hechas, comienzos repetidos y otros hábitos.

Los rangos se midieron con 2.092 muestras de libros, revistas y periódicos de dominio público y 4.088 artículos de Wikinews.

**Lo que no promete.** No intenta evitar los detectores de IA y ninguna herramienta puede garantizar su resultado. Indica que usaste IA cuando un centro educativo, un editor o una plataforma lo exija.

### Novedades en v3.0 (diciembre de 2026)

- **Sin historias inventadas.** El borrador solo usa lo que escribes en `--context`. Si falta un dato, deja una nota `[ADD: ...]`.
- **Comparado con textos reales.** El 96 % de las muestras de libros y el 98 % de las noticias pasan.
- **Notas de oficio.** `ghost craft` muestra 15 recursos de buenos escritores, con un ejemplo y su fuente.

---

## Tabla de contenidos

- [Cómo funciona](#cómo-funciona)
- [Arquitectura](#arquitectura)
- [Instalación](#instalación)
- [Inicio rápido](#inicio-rápido)
- [Referencia CLI](#referencia-cli)
- [Tipos de contenido](#tipos-de-contenido)
- [El sistema QA de 40 puntos](#el-sistema-qa-de-40-puntos)
- [Adaptadores de plataforma](#adaptadores-de-plataforma)
- [Perfiles de voz](#perfiles-de-voz)
- [Configuración](#configuración)
- [Wiki y ejemplos](#wiki--ejemplos)
- [Investigación y citas](#investigación--citas)
- [Contribuir](#contribuir)
- [Licencia](#licencia)

---

## Cómo funciona

Ghost Protocol v3 opera sobre cuatro leyes fundamentales:

1. Usa solo tus datos.
2. Tu voz es lo primero.
3. Aprende el recurso, no copies las palabras.
4. Compara el borrador con textos publicados.

### El pipeline de 5 etapas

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

## Arquitectura

### Vista general del sistema

```
writing-agent/
├── src/
│   ├── cli.js                  # CLI entry point
│   ├── ghost.js                # Main orchestrator
│   ├── benchmark.js            # Scores files with the QA system
│   ├── agents/
│   │   ├── profile-agent.js    # Stage 1: Content profiling & voice loading
│   │   ├── writer-agent.js     # Stage 2: Human pattern injection engine
│   │   ├── qa-agent.js         # Stage 3: 40-point QA scoring
│   │   ├── adapter-agent.js    # Stage 4: Platform adaptation
│   │   └── polish-agent.js     # Stage 5: Final human pass simulation
│   ├── checks/
│   │   └── index.js            # All 40 checks and the runner
│   ├── templates/
│   │   └── content-types.js    # The 12 content types
│   └── utils/
│       ├── config.js           # Loads default.yaml, local.yaml and env vars
│       ├── detector-api.js     # Multi-detector API client
│       ├── docx-export.js      # Word (.docx) output
│       ├── normalizer.js       # Unicode/whitespace normalization
│       ├── phrase-blacklist.js # AI phrase kill list
│       ├── sentence-tools.js   # Sentence splitting, length analysis
│       └── text-analysis.js    # Text statistics
├── config/
│   ├── default.yaml            # Default configuration
│   └── voice-profiles.yaml     # Voice profile definitions
├── docs/wiki/                  # Full documentation (10 pages)
├── examples/outputs/           # Before/after examples
├── scripts/benchmark.js        # Same as `ghost benchmark`
└── tests/
```

> **Nota:** Los nombres de clases de agentes hacen referencia a la taxonomía de agentes Disney de [ahmeego.com](https://ahmeego.com/) para consistencia con el ecosistema existente de 25+ agentes.

**Puntos de integración:**

| Repo | Integración | Propósito |
|------|-------------|---------|
| `advertising-hub` | Writing Agent se registra como agente de contenido junto a los 25+ agentes existentes | Creación de contenido dentro del flujo de gestión publicitaria |
| `google-ads-mcp` | Writing Agent obtiene datos de rendimiento de campañas vía herramientas MCP | Métricas reales y datos de casos para contenido auténtico |
| `ContextOS` | Perfiles de voz, memoria de sesión e historial de contenido almacenados en ContextOS | Calibración de voz persistente entre sesiones |
| `intel-harvester` | La inteligencia de contenido competitivo alimenta el descubrimiento de temas | Ángulos originales que no existen en los datos de entrenamiento IA |
| `google-ads-audit-engine` | Los hallazgos de auditoría se convierten en puntos de prueba en el contenido | Datos específicos y verificables que los detectores no pueden señalar |

---

## Instalación

### Prerrequisitos

- Node.js 20+
- npm o yarn
- Una clave API de Anthropic (para Claude) O clave API de OpenAI (para GPT-4)

### Instalar

```bash
git clone https://github.com/itallstartedwithaidea/writing-agent.git
cd writing-agent
npm install
npm link
cp config/default.yaml config/local.yaml
```

---

## Inicio rápido

### Escribir un post de LinkedIn

```bash
ghost write --type linkedin --topic "Why most Google Ads accounts waste 40% of budget on branded search they'd get organically"
```

### Escribir un artículo de blog

```bash
ghost write --type blog --topic "The ROAS trap: why your client thinks they're winning while actually losing" --length 1500
```

### Escribir un comentario de Reddit

```bash
ghost write --type reddit-comment --context "Someone asked: What's the biggest Google Ads mistake you see?" --tone casual
```

### Ejecutar QA de detección en texto existente

```bash
ghost check --file my-article.md
ghost check --text "paste your text here"
ghost check --file my-article.md
```

---

## Tipos de contenido

| Tipo | Flag CLI | Descripción | Longitud predeterminada |
|------|----------|-------------|---------------|
| Artículo de blog | `blog` | Contenido experto de formato largo para sitios/Substack | 1200 palabras |
| Post LinkedIn | `linkedin` | Liderazgo de pensamiento profesional, atrapante | 200 palabras |
| Post Reddit | `reddit` | Intercambio de conocimiento entre pares, voz comunitaria | 400 palabras |
| Comentario Reddit | `reddit-comment` | Respuesta directa, casual, específica | 150 palabras |
| Artículo Substack | `substack` | Estilo newsletter, personal, serial | 1500 palabras |
| Libro blanco | `whitepaper` | Basado en datos, autoritario, estructurado | 3000 palabras |
| Email | `email` | Directo, sin relleno, orientado a la acción | 150 palabras |
| Caption Instagram | `instagram` | Visual primero, personalidad al frente | 150 palabras |
| Post Facebook | `facebook` | Atractivo, compartible, comunitario | 200 palabras |
| X/Twitter | `twitter` | Contundente, opinado, listo para threads | 280 caracteres |
| Texto web | `website` | Orientado a conversión, claro, centrado en beneficios | 500 palabras |
| Respuesta | `reply` | Adaptado al contexto, con valor añadido | 100 palabras |

---

## El sistema QA de 40 puntos

Cada borrador pasa por 40 comprobaciones. 20 se miden en el texto y las demás son recordatorios que no puntúan. Un borrador pasa sin fallos graves y con un máximo de 3 fallos leves. La lista completa está en [la wiki](docs/wiki/03-the-40-checks-explained.md) (en inglés).

---

## Investigación periodística (v2.0)

### Lo que hacen los escritores reales (que la IA no hace)

| Patrón | Escritura real | Escritura IA |
|---|---|---|
| **Longitud de párrafo** | 1-2 oraciones (noticias), varía enormemente (reportajes) | 3-5 oraciones, uniformidad sospechosa |
| **Longitud de oración** | Rango de 7 a 52 palabras en un mismo artículo | 15-25 palabras consistentemente |
| **Apertura** | Escena, hecho específico o lead periodístico | "En el mundo en constante evolución de hoy..." |
| **Transiciones** | Saltos abruptos, cortes de sección, "Pero." | "Dicho esto," "¿Qué significa todo esto?" |
| **Datos** | 15.2%, $36.8M, 0-de-5 en 23 posesiones | "aumento significativo," "los datos muestran" |
| **Metáforas** | Una y listo. Nunca más referenciada. | Una metáfora hilvanada en todo el texto |
| **Voz** | 2-3 momentos de personalidad por cada 800 palabras | Marcadores de personalidad en cada párrafo |
| **Finales** | Cita, hecho específico, o simplemente se detiene | Lista resumen o "¿Cuál es la conclusión?" |
| **Concesiones** | Incluye info que complica la tesis | Cada punto refuerza la tesis |
| **Atribución** | Expertos nombrados con títulos y roles | "Los expertos dicen," "Los líderes del sector coinciden" |

---

## Investigación y citas

Ghost Protocol está construido sobre investigación de más de 50 fuentes más el corpus periodístico v2. Las citas académicas completas están en `docs/wiki/09-research-and-citations.md`.

---

## Contribuir

Ver [CONTRIBUTING.md](CONTRIBUTING.md) para las directrices. Áreas clave donde se aceptan contribuciones:

- **Nuevos adaptadores de plataforma** (TikTok, Discord, Slack, etc.)
- **Plantillas de perfiles de voz** para diferentes industrias
- **Verificaciones QA adicionales** a medida que surgen nuevos métodos de detección
- **Integraciones de API de detectores** para nuevas herramientas de detección
- **Soporte de idiomas** más allá del inglés
- **Conjuntos de datos de benchmark** para pruebas

---

## Licencia

Licencia MIT. Ver [LICENSE](LICENSE) para detalles.

---

## Descargo de responsabilidad

Writing Agent está diseñado para ayudar a los escritores a producir contenido auténtico y de alta calidad. No está diseñado para facilitar la deshonestidad académica, el fraude o el engaño. El propósito de la herramienta es asegurar que la escritura asistida por IA mantenga la calidad, voz y autenticidad que los lectores esperan y merecen. Úselo responsablemente.

---

<p align="center">
  <strong>Creado por <a href="https://itallstartedwithaidea.com">It All Started With A Idea</a></strong><br>
  <em>Parte del ecosistema <a href="https://ahmeego.com/">ahmeego.com</a></em>
</p>
