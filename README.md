# Consulting White Papers: Market-Research Trends

This repository compares the public flagship reports of major consulting and technology-research firms. The questions are where their market-trend claims agree, where they diverge, and how earlier numeric forecasts compare with later measured outcomes.

The Next.js app is a skeleton. The research lives in `research/` and is not part of the app.

## Run the app

Install dependencies and start the dev server:

```bash
npm install
npx next dev --hostname 0.0.0.0 --port 4317
```

Production build:

```bash
npm run build
```

Open `http://127.0.0.1:4317`.

## Research

Start with `research/research-brief.md` and the catalog at `research/wiki/index.md`. Evidence rules are in `research/AGENTS.md`.

`research/raw/` is where a human deposits primary sources. It is empty. `research/program.md` is `DRAFT` / `BLOCKED`. `research/lab/prepare.py` and `research/lab/train.py` are unconfigured and must not be run.

Do not edit `research/program.md`, `research/raw/`, `research/lab/prepare.py`, or the provenance files `research/research-brief.md`, `research/findings.tsv`, and `research/findings-log.md`.
