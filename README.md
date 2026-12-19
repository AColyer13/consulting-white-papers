# Consulting White Papers

A public reading room for the research wiki on consulting and research-firm white papers. The site compares flagship reports, claim gates, and forecast track records from the notes in `research/`.

The published pages are a zero-dependency static site. The build script uses only Node.js built-in modules.

## Build locally

```bash
node scripts/build.js
```

That command parses the wiki, writes an allowlisted `_site/` directory, and fails if entries are empty, internal links break, or internal lab and log files leak into the output.

Open `_site/index.html` through any static file server. Hash routes such as `#/p/claim-gates` work on GitHub Pages.

## Live site

https://acolyer13.github.io/consulting-white-papers/

## Research notes

Start with `research/research-brief.md` and the catalog at `research/wiki/index.md`. Evidence rules are in `research/AGENTS.md`.

`research/raw/` is where a human deposits primary sources. `research/program.md` is `DRAFT` / `BLOCKED`. Do not edit `research/program.md`, `research/raw/`, `research/lab/prepare.py`, or the provenance files `research/research-brief.md`, `research/findings.tsv`, and `research/findings-log.md`.

The wiki log, lab scripts, and agent instruction files stay out of the published site.
