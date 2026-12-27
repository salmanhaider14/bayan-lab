# Bayān Lab · مُخْتَبَرُ الْبَيَانِ

An **offline-first Next.js (App Router, TypeScript)** classical Arabic study studio for inspecting **roots (*jadhr*), Form I–X verb paradigms (*ṣarf*), syntax (*iʿrāb*), rhetoric (*balāgha*), and logical structure (*manṭiq*)** — connecting seamlessly to open Arabic lexicons & corpora when online while staying 100% functional offline with **zero API key required**.

---

## What's Inside (v0.3)

- **Zero-Key Live Enrichment + Smarter Arabic Grammar (`/`):** Paste any prose, *abyāt* poetry (use `...` to split hemistichs), logical syllogisms, or modern *fuṣḥā* — no API key required:
  - **Compound clitic & particle decomposition:** `لي`, `لك`, `له`, `بها`, `فيها`, `عليه`, `منهم`, `منا`, `عنا`, `إنا` (hamza-aware vs. `أنا`), `إنه`, `ولكنه`, `ففيها`, `كانت`, `لست`, `لو`, `لولا`, etc.
  - **Real syntactic governance rules:** `ḥarf jarr → majrūr`, `ḥarf naṣb → manṣūb`, `ḥarf jazm → majzūm`, `inna → ism inna`, **dual/plural nominative signs** (`-انِ`, `-ونَ`), and **`kāna` + preposed `shibh jumla` + delayed `ism kāna`** (e.g., `لو كان لي قلبان` → `لي` marked as fronted *khabar kāna*, `قلبان` marked as delayed *ism kāna marfūʿ bi-l-alif*).
  - **On-site auto-lookup (no redirecting away!):** Clicking any word automatically loads Wiktionary definitions (with stem/lemma fallback), expandable **classical lexicons** (*Kitāb al-ʿAyn*, *Maqāyīs*, *Lisān al-ʿArab*, Lane's Lexicon), **pre-Islamic poetry comparisons**, **Semitic cognates**, and **Quranic corpus stats + sample verses** right inside the Word Inspector, with a session cache and collapsible secondary external links.
  - **9 hand-verified classical passages:** Al-Mutanabbī (×2), ʿAntara, Al-Jāḥiẓ, Classical *Manṭiq* syllogism, Maxim, Imruʾ al-Qays, Ibn Khaldūn, and Imām al-Shāfiʿī.
- **Interactive Form I–X *Ṣarf* Verb Matrix (`/sarf`):** Enter any triliteral root to generate Past, Present, Command, *Maṣdar*, Active & Passive Participles offline — with semantic shifts, root-class diagnostics (sound, hollow, assimilated, defective, doubled, hamzated), and direct dictionary links.
- **Offline Quick Dictionary (`⌘ / Ctrl + K`):** Instant client-side search across **160+ classical roots**, English meanings, **Urdu cognates**, ***furūq* near-synonym distinctions**, curated passages, and live morphological root extraction for inflected words like `وبالبيان` or `الاستنباط`.
- **Interactive *Iʿrāb* Quiz Mode:** Hide final case endings directly in the passage and test yourself on `rafʿ / naṣb / jarr / jazm / mabnī` with instant explanations, score tracking, and 1-click **"Save to SM-2"**.
- **Typography & Study Customizer (`Aa`):** Switch between **Amiri**, **Noto Naskh Arabic**, and **IBM Plex Sans Arabic**; adjust font size & line height; toggle **inline root hints**, **case/mood color coding**, **POS underlines**, and **Urdu cognate bridges**; plus **Print Study Sheet** CSS (`@media print`).
- **RTL-Aware Keyboard Shortcuts:** `←`/`→` steps through words right-to-left, `1`/`2`/`3` switches *tashkīl* modes, `S` saves the selected word to SM-2, `P` opens the Paste modal, `⌘/Ctrl+K` opens quick search.
- **Roots Atlas (`/roots`):** Searchable offline root index with **Urdu cognates**, ***furūq*** notes, dialect bridges, Form I–X *Ṣarf* links, and roots extracted from your own reading history.
- **SM-2 Spaced-Repetition Deck (`/review`):** Contextual Meaning/Root/*Iʿrāb*/Pattern cards with real SM-2 interval scheduling and **Anki CSV export**.
- **Installable Offline PWA + Full JSON Backup:** Stale-while-revalidate service worker (`public/sw.js`), Web App Manifest (`/manifest.webmanifest`), live offline indicator pill, and full **Export / Import JSON Backup** (all API keys excluded for safety).

---

## Public Dictionaries & Zero-Key Open APIs

- **Live On-Site Enrichment (`POST /api/analyze` & `GET /api/lookup`, zero API key required):**
  - **Mishkal** (`tahadz.com/mishkal/ajaxGet`) — automatic vowelization (*tashkīl*) on unvoweled non-particle tokens (clearly labeled automated/unverified)
  - **al-nuqta Open Corpus API** (`al-nuqta.com/api/v1`) — expandable classical lexicons (*Kitāb al-ʿAyn*, *Maqāyīs al-Lugha*, *Mufradāt*, *Lisān al-ʿArab*, Lane's Lexicon), **ancient Semitic cognates** (Ugaritic, Phoenician, Aramaic, Hebrew, Sabaic, Akkadian), and **pre-Islamic poetry usage summaries**
  - **Qurani.ai Open Morphology API** (`api.qurani.ai`) — root occurrence counts, surah counts, sample derivatives & sample verses
  - **Wiktionary REST API** (`en.wiktionary.org/api/rest_v1`) — live Arabic-English definitions with automatic stem/lemma fallback
  - 1-hour server cache + client session cache + instant offline fallback to the built-in classical lexicon
- **Verified Secondary External Links (collapsed in Word Inspector):**
  - **Doha Historical Dictionary** (`dohadictionary.org/root/<root>`)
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

Open `http://localhost:3000`. Works **immediately with zero API key**.

To optionally enable full contextual **LLM *iʿrāb*, *tashkīl*, & *manṭiq* trees** for custom pasted texts:
- Paste your key inside **Settings (⚙)** (stored strictly in browser `localStorage`) — supports **Gemini Helium / 3.5 Flash-Lite** (Google AI Studio free tier, editable model ID with auto-fallback), **Groq Llama 3.3 70B** (free tier), **OpenRouter** (`:free` models supported), **OpenAI `gpt-4o-mini`**, or **local Ollama / LM Studio** (`http://localhost:11434/v1`).
- Or copy `.env.example` to `.env.local` and set `GEMINI_API_KEY`, `GROQ_API_KEY`, `OPENROUTER_API_KEY`, or `OPENAI_API_KEY`.

### Verification

```bash
npm test
npm run lint
npm run build
```

## License

MIT
