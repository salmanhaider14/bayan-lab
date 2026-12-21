# Bayān Lab · مُخْتَبَرُ الْبَيَانِ

A **Next.js (App Router, TypeScript)** classical Arabic reading studio for inspecting **roots (*jadhr*), morphological patterns (*awzān*), syntax (*iʿrāb*), rhetoric (*balāgha*), and logical structure (*manṭiq*)** — with one-click references into **Doha Historical Dictionary**, **Almaany**, **Sharjah Historical Dictionary**, **Ejtaal Mawrid Reader**, **Arabic Student's Dictionary (Hans Wehr)**, and live **Wiktionary** lookups.

Works out of the box **with zero API key required** (curated hand-verified library + deterministic offline Arabic stemmer & classical lexicon), and upgrades cleanly to **grounded Gemini 2.5 Flash or OpenAI `gpt-4o-mini` parsing** when you configure an API key.

---

## Features

- **Paste Any Arabic Text → Instant Breakdown (`/`):** Paste classical prose, *abyāt* poetry (use `...` to split hemistichs), logical syllogisms, or modern *fuṣḥā* — or explore 5 hand-verified classical passages:
  - **Al-Mutanabbī** — *ʿAlā Qadri Ahl al-ʿAzm* (root echoes, *muqābala*, *baḥr al-Ṭawīl*)
  - **ʿAntara ibn Shaddād** — Opening of the *Muʿallaqa* (*min zāʾida*, *baḥr al-Kāmil*)
  - **Al-Jāḥiẓ** — *Kitāb al-Ḥayawān* (*al-maʿānī maṭrūḥa fī al-ṭarīq*, *qaṣr* via *innamā*)
  - **Classical *Manṭiq*** — First-figure categorical syllogism (*al-shakl al-awwal*)
  - **Classical Maxim** — *Mīzān al-Bayān* (Form X *yastaqīmu*, *kāna* subjunctive, *ṭibāq*)
- **Progressive *Tashkīl* Reader:** Toggle between **Unvoweled**, **Case Endings** (highlights *only* the final *iʿrāb* mark!), and **Full Tashkīl**.
- **Shared-Root Illumination:** Click any word to instantly highlight every other word in the passage sharing its triliteral/quadriliteral root.
- **Compiler-Style Word Inspector:**
  - Proclitic / stem / suffix segmentation chips
  - Root (*jadhr*) + passage siblings + related derivatives + dialect bridges
  - Pattern (*wazn*), verb form (Form I–X), and semantic shift note
  - Classical Arabic & English *iʿrāb* with confidence badges & scholarly alternatives
  - Inline **local parse override** editor (saved to `localStorage`)
  - Live **Wiktionary REST API** query button (`GET /api/lookup`)
  - Verified deep links to **Doha Historical Dictionary** (`dohadictionary.org/root/<root>`, Wikidata P13761), **Almaany** (`AR→EN`, `AR→AR`, `AR→UR`), **Sharjah Historical Dictionary**, **Ejtaal Mawrid Reader**, **Wiktionary**, and **Arabic Student's Dictionary (Hans Wehr)**
- **Interactive *Manṭiq* Structure & *Balāgha* Tabs:** Click any logical step (Claim / Premise / Contrast / Conclusion) to highlight its Arabic clause in the reader.
- **Roots Explorer (`/roots`):** Searchable atlas combining the built-in classical lexicon, curated passages, and roots extracted from your own pasted history.
- **SM-2 Spaced-Repetition Deck (`/review`):** Bookmark any word's meaning, root, or *iʿrāb* directly from the inspector; review with real SM-2 interval scheduling (`Again` / `Hard` / `Good` / `Easy`) and export to **Anki CSV**.
- **Light Parchment & Dark Reading Lamp Themes** + **BYO API Keys** (stored strictly in browser `localStorage` or server env vars).

---

## Architecture

```text
src/
├── app/
│   ├── api/
│   │   ├── analyze/route.ts    # Curated match -> cache -> Gemini/OpenAI -> offline fallback
│   │   └── lookup/route.ts     # Live Wiktionary REST API + local lexicon + verified links
│   ├── roots/page.tsx          # Roots Atlas across lexicon, library & user history
│   ├── review/page.tsx         # SM-2 spaced repetition deck & Anki CSV export
│   ├── globals.css             # Manuscript-modern design system (Vanilla CSS tokens)
│   ├── layout.tsx              # Amiri, IBM Plex Sans Arabic, Newsreader, IBM Plex Sans/Mono
│   └── page.tsx                # Main Interactive Studio
├── components/                 # Focused client UI modules
└── lib/
    ├── arabic/                 # Pure TypeScript normalization, stemmer, particles, lexicon, links
    ├── ai/analyze-llm.ts       # Grounded Gemini 2.5 Flash & OpenAI analyzers (Zod v4 validated)
    ├── curated/passages.ts     # 5 hand-verified classical passages
    ├── schemas.ts              # Strict Zod v4 schemas & types
    ├── sm2.ts                  # SM-2 scheduler & Anki CSV exporter
    └── storage.ts              # localStorage persistence (history, deck, overrides, BYO keys)
```

---

## Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

### Optional: Enable Live AI Parsing

The app works immediately without any API key. To enable full contextual *tashkīl*, *iʿrāb*, translations, and *manṭiq* extraction on arbitrary pasted texts:

- **Option A (in-browser):** Click **Settings (⚙)** and paste your Gemini API key (stored only in your browser's `localStorage`).
- **Option B (server env):** Copy `.env.example` to `.env.local` and set `GEMINI_API_KEY` or `OPENAI_API_KEY`.

### Tests & Verification

```bash
npm test
npm run lint
npm run build
```

---

## Public Dictionary & Reference Credits

Deep links use respectful, verified public URLs without scraping:
- **Doha Historical Dictionary of Arabic** — `https://www.dohadictionary.org/root/<root>` (Wikidata P13761)
- **Almaany Dictionary** — `https://www.almaany.com/{en,ar,ur}/dict/ar-{en,ar,ur}/<word>/`
- **Sharjah Historical Dictionary** — `https://www.almojam.org/`
- **Ejtaal Mawrid Reader** — `https://ejtaal.net/aa/` (Lane's Lexicon, Hans Wehr, *Lisān al-ʿArab*)
- **Arabic Student's Dictionary (Hans Wehr)** — `https://www.arabicstudentsdictionary.com/`
- **Wiktionary REST API** — `https://en.wiktionary.org/api/rest_v1/page/definition/<word>`

---

## Roadmap

- Optional PostgreSQL + Prisma + `pgvector` sync for cross-device root graphs & shared verified passages
- Audio recitation & dialect comparison packs (Levantine, Egyptian, Gulf, Iraqi)
- Open-source morphological dictionary import (CAMeL / Aramorph-style tables) for deterministic candidate validation before LLM calls

## License

MIT
