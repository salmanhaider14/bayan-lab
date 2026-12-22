# Bayān Lab · مُخْتَبَرُ الْبَيَانِ

An **offline-first Next.js (App Router, TypeScript)** classical Arabic study studio for inspecting **roots (*jadhr*), Form I–X verb paradigms (*ṣarf*), syntax (*iʿrāb*), rhetoric (*balāgha*), and logical structure (*manṭiq*)** — connecting seamlessly to open Arabic lexicons & corpora when online while staying 100% functional offline with **zero API key required**.

---

## What's Inside (v0.2)

- **Paste Any Arabic Text → Instant Breakdown (`/`):** Classical prose, *abyāt* poetry (use `...` to split hemistichs), logical syllogisms, or modern *fuṣḥā* — plus **9 hand-verified classical passages**:
  1. **Al-Mutanabbī** — *ʿAlā Qadri Ahl al-ʿAzm* (*baḥr al-Ṭawīl*)
  2. **ʿAntara ibn Shaddād** — *Muʿallaqa* opening (*min zāʾida*, *baḥr al-Kāmil*)
  3. **Al-Jāḥiẓ** — *Kitāb al-Ḥayawān* (*al-maʿānī maṭrūḥa fī al-ṭarīq*)
  4. **Classical *Manṭiq*** — First-figure categorical syllogism (*al-shakl al-awwal*)
  5. **Classical Maxim** — *Mīzān al-Bayān*
  6. **Imruʾ al-Qays** — *Muʿallaqa* opening (*qifā nabki*, *jawāb al-ṭalab*)
  7. **Al-Mutanabbī** — *Idhā Ghāmarta fī Sharafin Marūm* (*baḥr al-Wāfir*)
  8. **Ibn Khaldūn** — *Al-Muqaddima* (*al-insān madaniyyun bi-l-ṭabʿ*, Form VIII assimilation)
  9. **Imām al-Shāfiʿī** — *Adab al-Munāẓara* (*raʾyī ṣawābun yaḥtamilu al-khaṭaʾ*)
- **Interactive Form I–X *Ṣarf* Verb Matrix (`/sarf`):** Enter any triliteral root to generate Past, Present, Command, *Maṣdar*, Active & Passive Participles offline — with semantic shifts, root-class diagnostics (sound, hollow, assimilated, defective, doubled, hamzated), and direct dictionary links.
- **Offline Quick Dictionary (`⌘ / Ctrl + K`):** Instant client-side search across **100+ classical roots**, English meanings, **Urdu cognates**, ***furūq* near-synonym distinctions**, curated passages, and live morphological root extraction for inflected words like `وبالبيان` or `الاستنباط`.
- **Interactive *Iʿrāb* Quiz Mode:** Hide final case endings directly in the passage and test yourself on `rafʿ / naṣb / jarr / jazm / mabnī` with instant explanations, score tracking, and 1-click **"Save to SM-2"**.
- **Typography & Study Customizer (`Aa`):** Switch between **Amiri**, **Noto Naskh Arabic**, and **IBM Plex Sans Arabic**; adjust font size & line height; toggle **inline root hints**, **case/mood color coding**, **POS underlines**, and **Urdu cognate bridges**; plus **Print Study Sheet** CSS (`@media print`).
- **RTL-Aware Keyboard Shortcuts:** `←`/`→` steps through words right-to-left, `1`/`2`/`3` switches *tashkīl* modes, `S` saves the selected word to SM-2, `P` opens the Paste modal, `⌘/Ctrl+K` opens quick search.
- **Roots Atlas (`/roots`):** Searchable offline root index with **Urdu cognates**, ***furūq*** notes, dialect bridges, Form I–X *Ṣarf* links, and roots extracted from your own reading history.
- **SM-2 Spaced-Repetition Deck (`/review`):** Contextual Meaning/Root/*Iʿrāb*/Pattern cards with real SM-2 interval scheduling and **Anki CSV export**.
- **Installable Offline PWA + Full JSON Backup:** Stale-while-revalidate service worker (`public/sw.js`), Web App Manifest (`/manifest.webmanifest`), live offline indicator pill, and full **Export / Import JSON Backup** (API keys excluded for safety).

---

## Public Dictionaries & Open Corpus Integrations

- **Live Multi-Source Lookup (`GET /api/lookup`, no API key required):**
  - **al-nuqta Open Corpus API** (`al-nuqta.com/api/v1`) — classical lexicons (*Maqāyīs al-Lugha* by Ibn Fāris, *Mufradāt* by al-Rāghib, *Lisān al-ʿArab*, Lane's Lexicon) + **Semitic cognates** (Hebrew, Aramaic, Syriac, Akkadian) via Buckwalter root conversion
  - **Qurani.ai Open Morphology API** (`api.qurani.ai`) — root occurrence counts & surface derivatives
  - **Wiktionary REST API** (`en.wiktionary.org/api/rest_v1`) — live Arabic-English definitions
  - Graceful caching & instant offline fallback to the built-in classical lexicon
- **Verified One-Click Deep Links (zero scraping):**
  - **Doha Historical Dictionary** (`dohadictionary.org/root/<root>`, Wikidata `P13761`)
  - **al-nuqta Classical Lexicons** (`al-nuqta.com/dictionary/<buckwalter_root>`)
  - **Almaany** (`AR→EN`, `AR→AR`, `AR→UR`)
  - **Hans Wehr Online** (`hanswehr.app`) & **Arabic Student's Dictionary** (`arabicstudentsdictionary.com`)
  - **Ejtaal Mawrid Reader** (`ejtaal.net/aa/`) & **Sharjah Historical Dictionary** (`almojam.org`)
  - **Wiktionary**

---

## Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. Works **immediately offline with no API key**.

To optionally enable **grounded Gemini 2.5 Flash or OpenAI `gpt-4o-mini` parsing** for custom pasted texts:
- Paste your key inside **Settings (⚙)** (stored strictly in browser `localStorage`), **or**
- Copy `.env.example` to `.env.local` and set `GEMINI_API_KEY` or `OPENAI_API_KEY`.

### Verification

```bash
npm test
npm run lint
npm run build
```

## License

MIT
