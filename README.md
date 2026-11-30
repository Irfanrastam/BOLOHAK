# BoloHak

**Voice-first Right to Information (RTI) application generator for Indian citizens.**

Speak a civic problem in **English**, **हिन्दी (Hindi)**, or **മലയാളം (Malayalam)**. BoloHak guides you through a few short spoken follow-up questions and generates a formal, print-ready **Section 6(1) RTI Act, 2005** application — complete with a plain-language summary in your chosen language.

---

## The Problem & Who It's For
Filing an RTI application is one of the most powerful civic tools in India, yet millions of citizens are locked out by:
- **Language & legal-jargon barriers**: RTI letters require formal, neutral phrasing asking for specific official records rather than emotional complaints.
- **Department confusion**: Citizens often do not know which Public Information Officer (PIO) or department handles their issue.
- **Typing & form friction**: Small screens and complex forms discourage first-time filers.

**BoloHak** is built for everyday Indian citizens, community volunteers, and legal-aid clinics using budget Android phones.

## Supported Documents

| Document Type | ID | Addressee | Legal / Portal Reference |
| :--- | :--- | :--- | :--- |
| **RTI Application** | `rti` | Public Information Officer (PIO) | Section 6(1), RTI Act, 2005 |
| **RTI First Appeal** | `rti_appeal` | First Appellate Authority (FAA) | Section 19(1), RTI Act, 2005 |
| **Consumer Complaint** | `consumer` | Seller / Service Provider | Consumer Protection Act, 2019 (15-day notice, e-Daakhil, Helpline 1915) |
| **Police Complaint Letter** | `police` | Station House Officer (SHO) | Factual complaint (not an FIR); emergency 112 |
| **Public Grievance Letter** | `grievance` | Matched Public Authority (`authorities.json`) | CPGRAMS (`pgportal.gov.in`) / State portals / RTI follow-up |

## How to Add a New Document Type

The frontend dynamically loads document metadata and step prompts from `GET /api/documents` and `GET /api/documents/:id` — **no frontend code changes are required**:

1. Create `server/documents/<your_id>.js` exporting `id`, `icon`, `names` (`en`/`hi`/`ml`), `descriptions` (`en`/`hi`/`ml`), `steps`, `buildLetter(answers, language, extras)`, and `nextStepsBox(language)`.
2. Register the module in `server/documents/index.js` inside `REGISTRY`.
3. (Optional) Add preset demo data in `public/js/demo.js`.

## Demo
> **[Demo GIF Placeholder]** — *Record a 20-second clip of Demo Mode running in Malayalam/Hindi and producing a printable letter.*

---

## Quick Start (Zero Config, No API Keys Needed)

```bash
docker compose up --build
```

Then open **http://localhost:8080** in Chrome or Edge.

- **No `.env` file or API keys required**: BoloHak runs out-of-the-box using its free, rule-based template drafting engine.
- **HTTPS note**: Browser Web Speech API (`SpeechRecognition`) works on `http://localhost`, but **requires HTTPS** when deployed to a public domain.

### Running Locally Without Docker
```bash
npm install
npm start
```

### Running Tests
```bash
npm test       # Unit tests (node:test)
npm run smoke  # Boots server and verifies /api/health, /api/status, POST /api/draft
```

---

## Environment Variables

See [`.env.example`](.env.example). Every variable is optional:

| Variable | Default | Description |
| :--- | :--- | :--- |
| `PORT` | `8080` | Port the Express server listens on. |
| `LLM_API_KEY` | *(empty)* | Optional OpenAI-compatible API key. When unset, BoloHak uses the free `template` drafting provider and displays `"AI drafting: key not set, using template mode"`. |
| `LLM_BASE_URL` | `https://api.openai.com/v1` | Base URL for any OpenAI-compatible chat completions endpoint. |
| `LLM_MODEL` | `gpt-4o-mini` | Model name passed to the chat completions endpoint. |

---

## Architecture

```mermaid
flowchart LR
  U["Citizen (Mobile / Desktop Browser)"] -->|Voice: en-IN / hi-IN / ml-IN| WS["Web Speech API & speechSynthesis"]
  U -->|Typed fallback / Demo Mode| SM["Frontend State Machine (Steps 0–7)"]
  WS --> SM
  SM -->|POST /api/match| M["Department Matcher (/data/authorities.json)"]
  SM -->|POST /api/draft| D["Drafting Engine"]
  D -->|LLM_API_KEY unset or on error| T["Template Provider (Default, Free)"]
  D -->|LLM_API_KEY set| L["OpenAI-Compatible LLM Provider"]
  T --> R["Formal English RTI + Local Summary"]
  L --> R
```

- **Zero Data Retention**: BoloHak has no database and never stores or logs personal data (`name`, `address`, `transcript`) on the server.
- **Sample Authorities Data**: [`data/authorities.json`](data/authorities.json) contains ~15 sample public authorities with English, Hindi, and Malayalam keywords for prototype demonstration. Verify exact PIO jurisdiction before filing.

---

## Third-Party Dependencies & Risks

| Dependency | Cost | Availability & Risk | Production Path |
| :--- | :--- | :--- | :--- |
| **Browser Web Speech API** (`SpeechRecognition`) | Free | Chrome/Edge-centric; backed by Google cloud speech servers; requires HTTPS in production; unsupported in Firefox. | Integrate **Bhashini** or **Sarvam AI** Indic ASR/TTS APIs behind a server proxy for consistent cross-browser Indic accuracy. |
| **Browser `speechSynthesis`** | Free | Depends on OS/device installed voices (some budget phones lack `ml-IN` or `hi-IN` TTS packs). | Fall back to Bhashini/Indic TTS audio streams when local voices are absent. |
| **Optional LLM API** (`LLM_API_KEY`) | Pay-per-use | Rate limits, latency, or outage risk. | Automatic fallback to the zero-cost `template` provider on any failure. |

---

## Limitations
- **State-specific rules**: RTI application fees (e.g., Rs. 10 central vs. state variations), payment modes (IPO, court fee stamp, online portals), and BPL exemptions vary by state. Always verify before filing.
- **Browser speech support**: Best experienced in Chrome or Edge; other browsers automatically show a banner and typed-input fallback.

## Roadmap
- **Indic speech upgrade**: Swap Web Speech API for Bhashini / Sarvam Indic ASR & TTS for budget Android phones.
- **WhatsApp voice-note bot**: Forward a voice note in any Indian language and receive a ready-to-print PDF.
- **Offline mode**: On-device keyword matching and PWA caching for low-connectivity rural areas.
- **More document templates**: Municipal building/sanitation permits, pension/ration appeals, and labour wage claims.

## License
[MIT](LICENSE)
