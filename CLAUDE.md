# supenghe.com — Supeng He's academic personal website

## Stack and deployment (decided 2026-10-06)
- Quarto website (this repo) → GitHub Pages (branch `gh-pages`) → custom domain supenghe.com.
- GitHub repo: `kevinhsp/kevinhsp.github.io`, public. Source branch `main`.
- Publishing: GitHub Actions `.github/workflows/publish.yml` runs on every push to `main`:
  `quarto-dev/quarto-actions/setup@v2` + `quarto-dev/quarto-actions/publish@v2` with
  `target: gh-pages` and `permissions: contents: write`. The very first publish was done locally on 2026-10-06 with
  `quarto publish gh-pages --no-prompt --no-browser`, after creating an empty `gh-pages` branch on
  origin via `git commit-tree` (Quarto's own branch creation does an orphan checkout in the working
  tree). The gh-pages target creates no `_publish.yml`; none is needed.
- Computations: `execute: freeze: auto` in `_quarto.yml`. Python cells run locally only; `_freeze/`
  is committed so CI never needs Python/Jupyter. After editing any page with code cells, run
  `quarto render` and commit the updated `_freeze/`.
- Custom domain: `CNAME` in the repo root contains `supenghe.com` and is copied into the site via
  `project: resources`.
- DNS lives on Cloudflare. Change a record only when Supeng asks for that exact change (the four A
  records were switched to DNS only in Supeng's Chrome on 2026-12-22, at Supeng's request). Required records:
  A `@` → 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153;
  CNAME `www` → kevinhsp.github.io. All five must be "DNS only" (grey cloud, not proxied),
  otherwise GitHub cannot issue the TLS certificate. GitHub Settings → Pages: custom domain
  supenghe.com, then "Enforce HTTPS" once the DNS check passes. If the certificate request does not
  start by itself, remove the custom domain and add it again right away (this worked on 2026-12-22;
  the site was unreachable for about 2 seconds).

## Local tooling (Windows 11)
- Python: project virtualenv `.venv` (Python 3.13, created by PyCharm) with `jupyter` and
  `matplotlib`. Quarto does NOT pick up `.venv` by itself: `_environment.local` (gitignored, machine-specific)
  sets `QUARTO_PYTHON=E:/-personal_web/.venv/Scripts/python.exe`. On a new machine, recreate that file
  or activate `.venv` before running quarto.
- Quarto and GitHub CLI are installed with winget (user scope). This is Windows: no brew.
- Git pushes use gh as the credential helper, configured repo-locally only
  (`git config --local credential.helper`), so the global git config is untouched.
- Line endings: `core.autocrlf=true` is fine; Quarto normalizes newlines before hashing
  frozen inputs, so CRLF/LF differences never invalidate `_freeze/`.
- Commands:
  - `quarto preview --no-browser` — local preview
  - `quarto render` — full render into `_site/`, refreshes `_freeze/`
  - `quarto check` — verify Quarto and Jupyter detection
  - `quarto publish gh-pages --no-prompt --no-browser` — manual publish (CI normally does this)

## Site structure
- `index.qmd` — home page (no photo yet; Supeng may add one later, 2026-12-22). Title block: name and position
  line. `.intro`: links (`.links`, GitHub only until Supeng gives an email and LinkedIn URL) and bio
  paragraph (ASU W. P. Carey RA with Kan Xu, Ohio State AI-agents RA, bold "I am applying to PhD
  programs for Fall 2027", wording set by Supeng on 2026-12-03; no industry background, Supeng
  2026-12-22: the page is mainly about the research interests), "Research interests" (the three questions from Supeng's SOP), "Current research", "Selected projects" (four
  links with a plain-language line each, next to a small replay of the agent), "Education".
- `research.qmd` — currently only "Work in Progress" (no working papers or presentations yet; add
  those sections only when there is a real entry). Entry format: bold title, "with co-authors"
  line, one-paragraph description, italic status line.
- `projects.qmd` — hand-written page with the four projects of Supeng's resume, in resume order
  (Supeng, 2026-12-22). Written for a business-school IS reader: every project starts with a one-line
  tagline in plain words, says what was done and what came out ("Result."), and keeps the jargon in
  the grey "Technical details" note. RLHF, Deep RL and GPT are text with one static `.exhibit` next
  to it (`.split`); only the computer-use agent is animated (renamed from "Screen-Understanding
  Agent" by Supeng on 2026-12-22, GitHub repo included), because Supeng found forced
  animations wrong for the other three.
- `assets/projects/` — `projects.css` (layout of the page and of "Selected projects" on the home
  page) and `agent.js`, which draws the agent replay into each `.stage` from `data/agent.json` and
  the screenshots in `img/` (two saved sessions). The replay runs only while visible and shows a
  still for `prefers-reduced-motion`; `data-compact` gives the small home page version. The exhibits
  are real output, never simulated: an answer pair from the reward model's test set with the model's
  own prediction (score gap -1.264 vs -1.952, logistic, 67%), MuJoCo pictures of the TD3 policy
  before and after training (`robot-*.webp`), and text sampled from the GPT with random weights and
  with the saved checkpoint. The exhibit texts are plain Markdown in `projects.qmd`.
- Blog — hidden for now (Supeng, 2026-12-03): files are kept, but `_quarto.yml` excludes
  `blog.qmd`, `posts/` and `projects/` (which only holds the old sample page) from render. To bring
  the blog back: delete the `"!blog.qmd"` and `"!posts/"` lines and add the navbar item.
- `blog.qmd` — listing of `posts/`; each post is `posts/<slug>/index.qmd`
- `cv.qmd` + `cv.pdf` — hidden for now (decided 2026-11-23): `_quarto.yml` excludes `cv.qmd` via
  `project: render: ["*.qmd", "!cv.qmd"]`, and CV is not in the navbar or links. To publish the CV:
  replace `cv.pdf`, delete the `"!cv.qmd"` line, add CV back to the navbar and to `.links` in
  `index.qmd`.
- `photo.jpg` — placeholder, unreferenced and therefore not published. To add a real photo: replace
  it, then add the line `![](photo.jpg){.photo fig-alt="Supeng He"}` right after `::: {.intro}` in
  `index.qmd`. The layout then moves name, position, links and bio to the right of the photo.
- `favicon.png` — browser tab icon, "SH" on navy.
- `404.qmd`
- `_quarto.yml` — navbar Research and Projects, no search box, never collapsed; site description and
  `open-graph` for search results and link previews (each page also has a `description-meta`; keep
  it in line with the page text); footer GitHub only (add email/LinkedIn when
  provided); theme flatly + `custom.scss`; `execute: freeze: auto`; `resources`: `CNAME`,
  `assets/fonts/**` and `assets/projects/**`; preload of the two main fonts
- `.gitignore` — `/.quarto/`, `/_site/`, plus local-only `/.venv/`, `/.idea/`, `/_environment.local`
- `custom.scss` — overrides on flatly: Source Serif 4 headings + Source Sans 3 body (served from
  `assets/fonts/`, latin subsets, so the text does not jump while loading), smaller type scale (h1 1.85rem, h2 1.4rem, h3 1.2rem, lead
  1.1rem), navy navbar and headings and deep-blue links instead of flatly's grey-blue and teal, and
  one 1000px column shared by navbar, pages and footer. `body-classes: cv-layout` (Home and Research)
  puts section titles in a narrow left column with the text on the right, like a CV; below 800px
  everything is one column. Keep it small.
- Look and feel (decided 2026-10-06): conservative business-school style — navy navbar (flatly),
  deep-blue accents, white background, no gimmicks. The agent replay is the one exception
  (Supeng, 2026-12-22).

## About Supeng (source of truth for site content)
- Name: Supeng He
- Position line: Research Assistant with Kan Xu, W. P. Carey School of Business,
  Arizona State University
- Target field: Information Systems (PhD programs, Fall 2027 intake; most deadlines Dec 2026).
- Education: MS Computer Science, Rice University; MS Business Analytics and Project Management,
  University of Connecticut; BA Business, Drew University (minors in Data Science and Mathematics).
  Supeng's SOP and resume list a third minor, Economics; the site keeps the two minors Supeng
  gave until Supeng confirms.
- GitHub: kevinhsp · Email: not published yet (ask Supeng which address) · LinkedIn: not provided.
- Research interests and project descriptions come from Supeng's own SOP and project notes.
  Never invent content, publications, presentations or titles.

## Content rules
- No empty sections, no "coming soon", no skills list, no news feed, no visible TODO text on the
  live site.
- Research descriptions stay high-level: no unpublished results or numbers, no data-provider or
  company names, nothing beyond what Supeng would say in an SOP.
- Project numbers come from the project's own logs or checkpoints, and the text says which model or
  framework was used (SmolLM2 for reward model and PPO, Spinning Up for the RL code, Karpathy's
  lecture for the GPT).
- Write for a business-school IS professor: plain words first, technical terms only where explained
  or in a "Technical details" note (Supeng, 2026-12-22).

## Working rules
- Talk to Supeng in Chinese (中文). Code, file names and commit messages stay in English.
- Ask before any destructive git operation (reset --hard, force push, branch deletion,
  rewriting history, deleting tracked files).
- Keep explanations short.

## Setup status
- [x] Tooling installed (quarto, gh, python + jupyter + matplotlib)
- [x] Site scaffolded and rendered locally
- [x] GitHub repo created and `main` pushed (https://github.com/kevinhsp/kevinhsp.github.io)
- [x] First `quarto publish gh-pages` done
- [x] GitHub Actions publish workflow green (first run 2026-10-06, 29 s, no Python needed)
- [x] Pages source set to `gh-pages` (via gh api; custom domain supenghe.com already recorded)
- [x] Cloudflare DNS records added (placeholder CNAME deleted 2026-11-23, A records set to DNS only
  2026-12-22; GitHub's domain check passes for supenghe.com and www)
- [x] TLS certificate issued by GitHub on 2026-12-22 for supenghe.com and www (GitHub renews it)
- [ ] Enforce HTTPS on (only after Supeng's OK)

## Reference sites studied (2026-10-06)
Structure of the home and research pages follows what well-made predoc/RA sites do:
- https://glenntfung.github.io/ — research fellow in quantitative marketing at Kellogg: photo + contact links, one bio paragraph (role, focus, background), then recent writing.
- https://sumitjatwar.github.io/ — information-systems predoc: one-sentence research focus, papers with status and target venue, experience, education, toolkit, CV.
- https://ktjhofmann.github.io/ — economist: Working Papers / Work in Progress / Publications; entries = bold title, co-authors, status, abstract, links.
- https://www.econ.umd.edu/graduate/instructions-setting-personal-websites — landing page must state status and field in one sentence and link to CV and Research.
