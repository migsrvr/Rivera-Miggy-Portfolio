# Name-search playbook: "Miggy Rivera" → miggyrivera.tech

Written 2026-12-09. The aim is for Google, Bing, and AI assistants (ChatGPT Search, Copilot, Perplexity, Gemini, Claude) to treat *Miggy Rivera, software developer, Metro Manila* as one person whose home page is https://www.miggyrivera.tech/.

## Realistic targets

| Query | Winnable? | Why |
| --- | --- | --- |
| `Miggy Rivera` | **Yes** | No famous person uses this name. Current results are unrelated "Miguel Rivera" pages. |
| `Miggy Rivera developer`, `Miggy Rivera JRU`, `Miggy Rivera AWS` | **Yes** | The site already covers these topics. |
| `Miggy` alone | **No** | Wikipedia's disambiguation page and Miguel Cabrera hold it, along with other well-known people. A personal site can't outrank them. People who already visit the site may still see it because of personalization. |

## Already done in code

- Canonical URLs, Open Graph and Twitter cards, sitemap, a `robots.txt` that allows search and AI crawlers, `llms.txt` and `llms-full.txt`, IndexNow on deploy, and Google and Bing verification files.
- Person structured data with: name and alternate names (Miggy G. Rivera, migsrvr), location (Metro Manila, PH), school (Jose Rizal University), current employers, organizations, and `sameAs` profile links.
- The home title reads "Miggy Rivera — Software developer in Metro Manila, Philippines". The FAQ and `llms.txt` open with a single identity sentence.

## 1. Admin content (5 minutes, then Publish and `npm run deploy`)

1. **Introduction:** fix the typo "Artificial Intelligience" → "Intelligence". It currently appears in Google snippets and AI answers.
2. **Location:** `Metro Manila, Philippines`. **School or university:** `Jose Rizal University`.
3. **Search description** (up to 160 characters): for example, *"Miggy Rivera is a software developer and Jose Rizal University IT student in Metro Manila, Philippines, building web apps, backends, and AI tools."*
4. **Other public profiles:** add every profile you own (Devpost, Credly, Dev.to, X, Instagram), one per line.

## 2. Search engine consoles (once, then check monthly)

- **Google Search Console** (https://search.google.com/search-console):
  1. Sitemaps → submit `https://www.miggyrivera.tech/sitemap.xml`.
  2. URL Inspection → *Request indexing* for `/`, `/projects/`, and `/links/`.
  3. Performance → filter by the query `miggy rivera` to watch impressions and position.
- **Bing Webmaster Tools** (https://www.bing.com/webmasters): submit the sitemap and use URL Submission. Bing also powers ChatGPT Search, Copilot, and DuckDuckGo, so this matters for AI answers.

## 3. Backlinks you control (highest impact)

Add a small footer line — **"Built by [Miggy Rivera](https://www.miggyrivera.tech/)"** — to every site you built:

- awssbgjru.me
- aws-photobooth.vercel.app
- Care Cures
- mediseena.vercel.app
- pax-virentia.vercel.app
- Hima-Paiflow showcase
- Session
- the others listed on the Projects page

On GitHub, set each repository's **Website** field to its live URL, and link to the portfolio in the repo README.

## 4. One consistent identity everywhere

Use the same name (**Miggy Rivera**), the same photo, the same one-line bio, and the portfolio link on all of these:

- GitHub profile: Website field, plus a profile README that links to the portfolio.
- LinkedIn: Contact info → Website, and a *Featured* link to the portfolio.
- Devpost, Credly, and any hackathon or certification profiles.
- Social bios.

## 5. Ask organizations to link to you

Ask AWS Student Builder Group – JRU, WorkFlow PH, and Top Realty Corporation to link your name to the portfolio on their officer, team, or about pages. Links from organizations you actually belong to are strong evidence that you are who the site says you are.

## 6. Publish content AI assistants can cite

Write 2–3 short case studies, for example *"How I built Mediseena's prescription OCR"* or *"Building the AWS SBG–JRU registration system"*. Post them on Dev.to, Hashnode, or as LinkedIn articles, and have each one link back to the portfolio's project page. AI assistants mostly cite pages with clear, specific explanations like these.

## 7. Knowledge panel

When Google starts showing a panel for "Miggy Rivera", choose **Claim this knowledge panel** and sign in with the account that has Search Console access. Do **not** create Wikipedia or Wikidata entries for yourself. They are removed under those sites' notability rules.

## Checking progress

- Google: search `site:miggyrivera.tech` to see indexed pages, then search `"Miggy Rivera"`.
- Ask ChatGPT (with search on), Perplexity, and Copilot: *"Who is Miggy Rivera, the developer from Metro Manila?"* Their answers should cite miggyrivera.tech.
- Expect results within weeks of indexing. Backlinks from steps 3–5 are what move rankings.
