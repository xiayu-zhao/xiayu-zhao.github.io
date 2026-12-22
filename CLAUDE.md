# CLAUDE.md

Personal academic website of Xiayu (Summer) Zhao, a Ph.D. candidate in Civil Engineering at UIUC. Live at https://xiayu-zhao.github.io.
It is a Jekyll site built on the academicpages / Minimal Mistakes template.

## Workflow

- The owner edits in VS Code with Claude Code and pushes/opens PRs with **GitHub Desktop**. The steps are in [README-XY.md](README-XY.md).
- Work happens on a feature branch, then a PR goes into `master`. GitHub Actions deploys automatically after `master` is updated.
- Only commit, push or open a PR when the owner asks.
- The owner moves between computers. **This file is the handoff**: after meaningful work, update "Recent work / state" below so the next session can pick it up.
- Ruby, Jekyll and Docker may not be installed locally, so changes often can't be built here. Check Liquid, SCSS variable order and paths by hand, and tell the owner to check the deployed site.

## Where things live

| What | Where |
|---|---|
| Site config, sidebar author links | `_config.yml` |
| Top navigation | `_data/navigation.yml` |
| About / home page (includes the News list) | `_pages/about.md` |
| **My Life** page (`/my-life/`) | `_pages/markdown.md` (file name is historical) |
| Cat photo album (`/my-life/cat/`) | `_pages/my-cat.md`; images in `images/cat/web/` |
| Life-doctrine essay | `_pages/four-dimensional-life-doctrine.md` |
| Research projects (`/research/`) | `_pages/research.md`. Results come from the full CV; keep them in sync. |
| Research garden (home and Research pages) | `_includes/research-garden.html`, drawn by `assets/js/research-garden.js` (plants, flowers, details panel, day/night switch) and `assets/js/garden-scene.js` (house, sky, robots, cats). Day and night colors are the `--g-*` variables in `_refinement.scss`. Plants (research areas, colors, left-to-right order) are in `_data/garden.yml`. On the home page it is an include; on the Research page, `garden_top: true` in the front matter puts it above the sidebar and text (`_layouts/single.html`). |
| Awards | `_pages/awards.md` |
| CV page (the one linked in the nav) | `_pages/cv.md`. Keep it in sync with the LaTeX CV. |
| LaTeX CV and its PDF (linked from the CV page) | `CV_latex/CV_XiayuZhao.tex` plus `publications.tex`. Rebuild with `pdflatex` (MiKTeX is installed) run twice from inside `CV_latex/`. |
| Source notes the owner gives for CV updates | `cv_sources/` (for example `PatentList.txt`, `updating-review_list.txt`) |
| `_data/cv.json` | Leftover template placeholder data that isn't used. Ignore it. |
| Publications | `_publications/*.md` (synced from Google Scholar) |
| News posts | `_posts/YYYY-MM-DD-slug.md` (shown at `/year-archive/`) |
| Custom `<head>` (fonts, favicons) | `_includes/head/custom.html` |
| Font variables | `_sass/_themes.scss` |
| Site-wide style overrides (blue theme, typography, cards, gallery) | `_sass/layout/_refinement.scss`, imported last in `assets/css/main.scss` |

## Conventions

- **Adding news**: create a post in `_posts/`, add a line to the News list in `_pages/about.md` (`<li><time datetime="YYYY-MM">Mon YYYY</time><span>…</span></li>`), and cross-link it from the relevant page (Awards, My Life) if it fits.
- **Adding a paper to the research garden**: set `garden: <key>` in its `_publications` front matter, with a key from `_data/garden.yml` (or `garden: [<key>, <key>]` for a two-colored flower shared by two plants that are next to each other), and `garden_label`, a short name of at most two lines split by `|` (about 12 characters each). A paper without it does not appear in the garden. Keep these fields when re-syncing from Scholar.
- **Colors** are CSS custom properties at the top of `_refinement.scss` (a blue palette). Reuse `var(--theme-heading)`, `var(--theme-accent)` and so on rather than hard-coding colors.
- **The site is dark-mode only.** The owner found the serif font too faint on the light background. `data-theme="dark"` is hard-coded on `<html>` in `_layouts/default.html` and `cv-layout.html`, the toggle was removed from `_includes/masthead.html`, and `setTheme` always uses dark. That change is in both `assets/js/_main.js` and the prebuilt `assets/js/main.min.js`; Node isn't installed locally, so `main.min.js` was patched by hand. The unused light variables are still in the CSS.
- **Portrait photo** appears only on the home page (`page.url == "/"` check in `_includes/author-profile.html`). Other pages still show the sidebar name and links.
- **Tab icon**: a "Z" with a dot, styled after the Dear Z. site icon, in the site's blues. The files are `images/favicon.svg`, `favicon.ico`, `favicon-*.png` and `apple-touch-icon-180x180.png`, all generated with Pillow.
- **Font**: the main typeface is **Cormorant Garamond** (with Noto Serif SC for Chinese), chosen to match the owner's game site Dear Z. It is set through `$main-font` in `_themes.scss` and loaded from Google Fonts in `head/custom.html`. Code and news dates stay monospace. Regular (400) looked too thin to the owner, so body text uses Medium (500) and headings and bold use 700. Only weights listed in the Google Fonts URL are available; add any new weight there too.
- **Images**: keep full-resolution originals, and serve resized copies (about 1600px full size plus about 640px `-thumb`) made with Python/Pillow, which is available locally.
- Internal links use `{{ '/path/' | relative_url }}`.
- **Shell quirk**: in Bash heredocs on this machine, an escaped backslash (`"\\begin"`) inside a Python string arrives as `"\begin"`, which Python reads as a backspace character. For scripts that contain LaTeX backslashes, write a `.py` file and run it instead.

## Related sites (separate repos)

- Dear Z. (indie game site): https://xiayu-zhao.github.io/DearZ-web/ ; its preview image is saved here as `images/dearz-card.jpg`
- BubbleTodo: https://xiayu-zhao.github.io/BubbleTodo

## Recent work / state

- 2026-09: blue theme (branch `blue_theme`); Scholar publications synced; tennis news added (Sept 2026, Champaign Park District Labor Day tournament).
- 2026-09-30: added a cat album page (the cat is named **Cheese**, and the album has no captions) and a Dear Z. card to My Life; linked The Sentinel's tennis coverage; switched the main font to Cormorant Garamond.
- Tennis wording, decided by the owner: **consolation champion, Intermediate Open Singles, Champaign Park District Labor Day Tennis Tournament**. Don't call it "first place". The post URL still contains `first-place`, and was left alone to avoid breaking links.
- 2026-10-07: added a "Patent & Software Copyright Applications" section to the LaTeX CV and the website CV (4 patents and 3 software copyrights, all in process with UIUC OTM), and updated the reviewer lists (5 journals, 8 conferences), from `cv_sources/`.
- 2026-10-07 (revision): the patent section is now titled "Patent & Software Copyright" and sits directly before Publications. Its note says the applications are processed by UIUC OTM "for United States Provisional Application". Research Interests were rewritten from the 2024-2026 papers. Removed the China Architecture Design & Research Institute internship, the empty "Professional Committees" heading, and the "two similar 2021 records" note (from the CV, the website and the `_publications` front matter). `CV_latex/publications.tex` is generated by `scripts/build_cv_publications.py`, so edit that script rather than the `.tex` file.
- 2026-10-07: Research Interests shortened to about half (same text in the PDF and on the website). **The PDF CV must stay at 6 pages.** That needed margins of 0.7in, section spacing of 9pt/5pt and tighter spacing between publication entries. Check `pdfinfo` after every CV edit.
- 2026-10-08: the owner's title is now **"Ph.D. Candidate"** everywhere (CV, website, sidebar bio). Dissertation title added. The CV header "Web" link now points to https://xiayu-zhao.github.io/ (the RAISe lab URL was removed there). MCS coursework is summarized by category from `cv_sources/courses-uiuc.txt`. The Tsinghua and Tianjin degrees use the owner's wording ("Master's Degree" / "Bachelor's Degree"). Removed the Tianjin VR-lab Student Assistant and Model Slicing Co-designer entries. ICRA 2027 is the first conference-reviewer item. In the PDF, "Invited Interviews, Exhibitions and Speeches" now comes after Professional Leadership & Service, with the empty Invited Interviews placeholder removed. The PDF is still 6 pages.
- 2026-10-08 (minor revision): removed "construction safety" from the MCS coursework, the Master's Thesis entry, the Penn State TA and team names, and the IASS 2023 abstract. Renamed the section to "Exhibitions and Invited Speeches". **Publication curation, decided by the owner:** the 2021 "Research Progress and Application Status of 3D Printing Construction Technology" record was deleted from `_publications/` (it is a near-duplicate of the "...Current Applications..." paper), and the tafoni paper (Architectural Intelligence 2022) is filed as `category: conferences`. Don't bring either back when re-syncing from Google Scholar. The owner chose to keep the scholarships and awards that now appear under both the Bachelor's degree and Awards & Honors, and to keep the RAISe lab links on the website.
- 2026-11-24: added a one-page CV, `CV_latex/CV_XiayuZhao_1page.tex` / `.pdf` (10pt Times via `newtxtext`, 0.42in margins, 11 selected publications, everything else condensed into run-in lines). It is hand-written, not generated, so update it by hand when the full CV changes, and check `pdfinfo` shows 1 page. The CV page (`_pages/cv.md`) links to it next to the full-CV download.
- 2026-11-24 (revision, applied to the one-page CV, the full LaTeX CV and `_pages/cv.md`): the name on the CVs is now **"Xiayu Zhao"**, without "(Summer)". The site title, sidebar, About page, Awards page and essay still say "Xiayu (Summer) Zhao". The CV headers link the RAISe Lab name to https://raiselab.cee.illinois.edu/ and show "Personal Webpage | Google Scholar | LinkedIn" links. The Ph.D. GPA is now 3.93. The Penn State Icon Lab entry was removed (the PSU fellowship and scholarship stay). The UIUC RA entry has 4 bullets on RAISe work. Added a reviewer journal (Journal of Infrastructure Intelligence and Resilience) and ISARC 2027. Skills now include Blender, ROS 2, Gazebo, PX4/MAVLink, Arduino, PyTorch, OpenCV, DRL, LLM agents, Git and Linux. **These were inferred from the papers; the owner should confirm them.** The one-page CV now fills the page (section spacing 4.5pt/2pt, 13 publications).
- 2026-11-25: removed "KUKA" from both CVs and the NeurIPS track label from the one-page CV. The NeurIPS paper is marked **"(Core Contributor)"** in both PDFs. In the full CV this comes from `cv_note: Core Contributor` in its `_publications` front matter, which `scripts/build_cv_publications.py` prints after the venue. Keep `cv_note` when re-syncing from Scholar.
- 2026-11-30: **one-page CV v2** (`CV_latex/CV_XiayuZhao_1page_v2.tex` / `.pdf`), a fellowship-nomination version made from the advisor's comments in `cv_sources/1-page_CV_revision_comments_HJ.md`. v1 (`CV_XiayuZhao_1page.*`) is unchanged and is still the one the website links to. Facts the owner confirmed: the degrees are M.Arch. (Tsinghua) and B.Arch. (Tianjin); the 2025 Olympiad in Engineering Science award is a **Gold Medal**; all 4 technologies are filed as U.S. provisional patent applications and the 3 software copyrights are submitted; ICRA 2027 reviewing is completed and ISARC 2027 is still pending. The owner keeps full-text PDFs of the papers in **`cv_sources/paper_files/`**. Read them with `pdftotext -raw` before quoting any result. Every number in v2 was checked against these files on 2026-11-30:
  - **RRD-SegNet [J2]:** precision 85.2%, recall 76.8%, mAP50 74.1%; field-test F1 0.720-0.945 at 1.62 ms/frame.
  - **SaHa hexapod [J3]:** in simulation, pitches up to 6/12 (26.6°) and over 90% hazard detection. In physical trials on a 4/12 (18.4°) shingled roof mock-up, pitch and roll variation was 33% and 39% lower than a baseline tripod gait, and edges were detected from all 8 approach directions.
  - **Soft platform [J1]:** in simulation, stable contact on slopes up to 30° where the rigid H-Truss baseline failed, 95.3% contact-detection accuracy and 89.8% stable-contact accuracy. The physical soft-leg prototype was tested on a benchtop only, and the paper gives no numbers for it.
  - **OES landing gear [C4]:** physical drop tests showed 68% lower impact force and 15 kPa peak pressure.
  - **NSF:** the NSF line reads "first author of 5 NSF-supported papers [J1, J3, C2–C4]". Those papers acknowledge ECCS-2525502/2525503.
  - **NeurIPS:** the PDF confirms the core-contributor mark and "NeurIPS 2025, Track on Datasets and Benchmarks".
  - **New items not yet in `_publications` or the full CV:** two ASCE book chapters (2026) in *Global Frontiers of Robotics in Construction, Civil Infrastructure, and the Built Environment*. Ch. 6, pp. 127-152, is first-author and is listed in v2 as [B1]. Ch. 7, pp. 153-170, lists Tianyu Ren as first author. There is also an arXiv preprint, arXiv:2610.36511 ("Do AI Scientists Know What's New?", second author).
  - **v2 publication count:** 23 peer-reviewed papers, 2 chapters and 1 preprint; 14 first-author.
  - **Still unconfirmed:** the details of the CEE robotics seminar TA role and of the undergraduate mentoring.
- 2026-11-30: created `cv_sources/paper_files/` with paper PDFs named `<Scholar year>-<venue>-<first five title words>.pdf`. 9 of the 26 Scholar items were downloaded automatically (NeurIPS, arXiv, 3 ISARC, 2 OES, CDRF, Architectural Intelligence). The other 17 (ASCE Library, Wiley, ScienceDirect and CNKI, which block automated downloads) are left for the owner to add by hand.
- 2026-11-30 (sync): the full CV and the website now match v2. That covers the Research Interests sentence, the "2025 – Expected 2027" date, the M.Arch./B.Arch. titles, the verified RAISe bullets with the NSF line, the UIUC mentoring and TA lines, the Gold Medal and the Featured Journal Cover (Vol. 40, Issue 23), the PSU awards marked "awarded, not accepted", the "Intellectual Property and Research Software" section, and ISARC 2027 marked as "(invited, in progress)".
  - **Publications:** `_publications` now has the categories `books` ("Book Chapters") and `preprints`, set in `_config.yml`. There are two 2026 ASCE book chapters and the arXiv preprint. NeurIPS is dated 2025-12. The ISARC and soft-platform records have DOIs and page numbers.
  - **Generator:** `scripts/build_cv_publications.py` now includes every record, not only ones with a `scholar_id`. It handles a missing `paperurl` and prints the count line.
  - **Full CV layout:** to stay at 6 pages it now uses 0.5in margins, `\linespread{0.97}`, section spacing of 8pt/4pt and publication `itemsep` of 1pt.
  - **Not committed:** `cv_sources/paper_files/` (publisher PDFs; the repo is public and Jekyll would serve them), the advisor's comments file and the Scholar PDF.
  - **Website link:** the one-page download link still points to v1.
- 2026-12-22: merged the November `blue_theme` updates. Added the Research page and rewrote the home page for faculty search committees (summary, CV links, highlights, projects, research news). Tennis news is no longer on the home page; it stays on News and My Life. Olympiad wording is "Gold Medal" on the home, Awards and News pages (the certificate image itself says "Olympiad Medal"). Deleted the template sample pages, `files/` and the talkmap workflow. Working notes, scripts, LaTeX sources and the v2 one-page CV are in `exclude` in `_config.yml`, so they are in the repo but not on the site.
  - **Still to do:** robot photos for the Research page, the UIUC teaching roles on the Teaching page, author lists on Publications, and a Portfolio update.
- 2026-12-22: added the research garden, at the owner's request, modelled on https://ladypary.github.io/ (itself based on https://tingofurro.github.io/) and credited to both. The code is our own. It is a night scene with 5 plants and 26 papers. Claude chose the grouping of papers into plants and the short flower names; the owner should confirm them.
- 2026-12-22 (garden, second version): the owner chose "garden by the house". The garden now sits against a house wall under a shingle roof. Hybrid UAV-UGVs and a hexapod inspect the roof, and a rover, a humanoid and a hexapod water the flowers. Visitors can switch between Night (default) and Sunlight, and pause the motion. **Cheese** walks on the roof and links to `/my-life/cat/`; a grey stray runs on the ground. With reduced motion set in the browser, everything stays still. The tallest plant fits 6 papers; a seventh on one plant needs a smaller `STEP` or a taller scene.
- 2026-12-22 (garden, third version, picture approved by the owner): shorter and wider (1000 x 580 drawing units, and on desktop it also uses the space under the sidebar). Seven papers are shared by two neighbouring plants; Claude chose these from the titles, and the owner should confirm them. The plant order is now inspection, aerial, humanoids, AI, fabrication. One hybrid UAV-UGV has crawler tracks and the other has hexapod legs. The roof hexapod climbs a curved route from the eave to the ridge. Night is the default, and the other mode is called **Sunny** and has a light blue wall. The sentence above the garden is the owner's wording and credits Philippe Laban and Parisa Rabbani. The key below the garden is one line on desktop, at the owner's request. The sentence and the buttons share one row on desktop, and the Sunny colors were made about 20% less saturated. Room per plant: 5 papers of its own, plus 3 shared with each neighbour. The browser console warns when a paper does not fit. This replaces the `STEP` note above.
- 2026-12-22: phone number in all three CVs is now written `+1 (582) 203-0776`. The PDFs were rebuilt with TeX Live and still have 6, 1 and 1 pages.
