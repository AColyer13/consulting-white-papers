#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const RESEARCH = path.join(ROOT, "research");
const WIKI = path.join(RESEARCH, "wiki");
const SITE_SRC = path.join(ROOT, "site");
const OUT = path.join(ROOT, "_site");

const ALLOWED_OUTPUT = [
  ".nojekyll",
  "app.js",
  "data.js",
  "favicon.svg",
  "index.html",
  "styles.css",
];

const FORBIDDEN_NAME = /(^|[\\/])(log\.md|findings|program\.md|AGENTS\.md|CLAUDE\.md|lab|train\.py|prepare\.py)([\\/]|$)/i;

const FIRM_BY_PREFIX = [
  ["bcg-henderson", "BCG Henderson Institute"],
  ["boston-consulting-group", "Boston Consulting Group"],
  ["bureau-of-economic-analysis", "Bureau of Economic Analysis"],
  ["research-world", "ESOMAR"],
  ["icc-esomar", "ESOMAR"],
  ["accenture", "Accenture"],
  ["deloitte", "Deloitte"],
  ["forrester", "Forrester"],
  ["gartner", "Gartner"],
  ["mckinsey", "McKinsey"],
  ["esomar", "ESOMAR"],
  ["kpmg", "KPMG"],
  ["bain", "Bain"],
  ["pwc", "PwC"],
  ["bcg", "Boston Consulting Group"],
  ["bea", "Bureau of Economic Analysis"],
  ["ey-", "EY"],
  ["ey", "EY"],
];

const ENTITY_FIRMS = {
  accenture: "Accenture",
  bain: "Bain",
  "bcg-henderson-institute": "BCG Henderson Institute",
  "boston-consulting-group": "Boston Consulting Group",
  "bureau-of-economic-analysis": "Bureau of Economic Analysis",
  deloitte: "Deloitte",
  esomar: "ESOMAR",
  ey: "EY",
  forrester: "Forrester",
  gartner: "Gartner",
  kpmg: "KPMG",
  mckinsey: "McKinsey",
  pwc: "PwC",
};

function fail(message) {
  console.error("build error: " + message);
  process.exitCode = 1;
}

function read(file) {
  return fs.readFileSync(file, "utf8");
}

function walkFiles(dir, acc) {
  if (!fs.existsSync(dir)) return acc;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkFiles(full, acc);
    else acc.push(full);
  }
  return acc;
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function slugify(text) {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80) || "section";
}

function parseIndex(markdown) {
  const entries = {};
  const lines = markdown.split(/\r?\n/);
  let section = "";
  for (const line of lines) {
    const heading = line.match(/^##\s+(.+)$/);
    if (heading) {
      section = heading[1].trim();
      continue;
    }
    const item = line.match(/^- \[\[([^\]]+)\]\] — (.+)$/);
    if (!item) continue;
    const summary = item[2].trim();
    const statusMatch = summary.match(/Status:\s*(.+)$/);
    entries[item[1]] = {
      section,
      summary: summary.replace(/\s*Status:\s*.+$/, "").trim(),
      status: statusMatch ? statusMatch[1].replace(/\.$/, "").trim() : "",
    };
  }
  return entries;
}

function inferFirm(slug, category) {
  if (category === "entity" && ENTITY_FIRMS[slug]) return ENTITY_FIRMS[slug];
  if (category === "synthesis") return "Cross-firm";
  if (category === "concept") return "Method";
  if (category === "brief" || category === "index") return "Wiki";
  for (const [prefix, firm] of FIRM_BY_PREFIX) {
    if (slug === prefix || slug.startsWith(prefix)) return firm;
  }
  return "Unassigned";
}

function inferTopic(slug, category, title) {
  const hay = (slug + " " + title).toLowerCase();
  if (category === "synthesis") return "Cross-firm synthesis";
  if (category === "concept") return "Method notes";
  if (category === "brief") return "Research brief";
  if (category === "index") return "Catalog";
  if (/hospitality|lodging/.test(hay)) return "Hospitality forecasts";
  if (/esomar|icc|gmr|sample|research-world|software|top-insights/.test(hay)) return "Research industry";
  if (/independence|ombuds|sponsor/.test(hay)) return "Disclosures";
  if (/bea-|nipa|outdoor|personal-income|gdp-20/.test(hay) || slug.startsWith("bea")) return "Official statistics";
  if (/gdp|outlook|forecast|compass|briefing|economic|elections|daco|pce/.test(hay)) return "Economic forecasts";
  if (/ceo|survey|state-of-ai|tech-trends|technology|hype|predictions|vision|build-for|beyond-tomorrow|generative-ai/.test(hay)) {
    return "Flagship reports";
  }
  if (category === "entity") return "Publisher";
  return "Other notes";
}

function extractStatus(markdown, indexEntry) {
  const wiki = markdown.match(/Wiki status:\s*([^\n]+)/i);
  if (wiki) {
    const text = wiki[1];
    if (/SUPERSEDED/i.test(text)) return { status: "SUPERSEDED", label: "SUPERSEDED" };
    if (/CONTESTED/i.test(text)) return { status: "CONTESTED", label: "CONTESTED" };
    if (/DROP/i.test(text) && !/KEEP/i.test(text)) return { status: "DROP", label: "DROP" };
    if (/KEEP/i.test(text)) return { status: "KEEP", label: "KEEP" };
    if (/procedure/i.test(text)) return { status: "METHOD", label: "Method" };
    return { status: "NOTE", label: text.split(".")[0].trim() };
  }
  if (indexEntry && indexEntry.status) {
    const text = indexEntry.status;
    if (/SUPERSEDED/i.test(text)) return { status: "SUPERSEDED", label: "SUPERSEDED" };
    if (/CONTESTED/i.test(text)) return { status: "CONTESTED", label: "CONTESTED" };
    if (/KEEP/i.test(text)) return { status: "KEEP", label: "KEEP" };
    if (/procedure/i.test(text)) return { status: "METHOD", label: "Method" };
    return { status: "NOTE", label: text };
  }
  return { status: "NOTE", label: "Note" };
}

function extractTitle(markdown, fallback) {
  const match = markdown.match(/^#\s+(.+)$/m);
  return match ? match[1].trim() : fallback;
}

function firstParagraph(markdown) {
  const lines = markdown.split(/\r?\n/);
  const buf = [];
  let started = false;
  for (const line of lines) {
    if (!started) {
      if (/^#\s+/.test(line) || !line.trim()) continue;
      started = true;
    }
    if (!line.trim()) break;
    if (/^#{1,6}\s+/.test(line) || /^\|/.test(line) || /^[-*]\s+/.test(line)) break;
    buf.push(line.trim());
  }
  return buf.join(" ").replace(/\[\[([^\]]+)\]\]/g, "$1").replace(/`([^`]+)`/g, "$1");
}

function collectWikiLinks(markdown) {
  const links = [];
  const re = /\[\[([^\]]+)\]\]/g;
  let match;
  while ((match = re.exec(markdown))) {
    links.push(match[1].split("|")[0].trim());
  }
  return links;
}

function renderInline(text, titles) {
  const slots = [];
  function stash(html) {
    const token = "@@SLOT" + slots.length + "@@";
    slots.push(html);
    return token;
  }

  let out = String(text);
  out = out.replace(/`([^`]+)`/g, function (_, code) {
    return stash("<code>" + escapeHtml(code) + "</code>");
  });
  out = out.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, function (_, slug, label) {
    const clean = slug.trim();
    const title = label ? label.trim() : titles[clean] || clean;
    return stash('<a href="#/p/' + encodeURIComponent(clean) + '">' + escapeHtml(title) + "</a>");
  });
  out = out.replace(/<(https?:\/\/[^>\s]+)>/g, function (_, url) {
    return stash('<a href="' + escapeHtml(url) + '" rel="noopener noreferrer">' + escapeHtml(url) + "</a>");
  });
  out = escapeHtml(out);
  out = out.replace(/@@SLOT(\d+)@@/g, function (_, index) {
    return slots[Number(index)];
  });
  return out;
}

function isTableSeparator(line) {
  return /^\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?$/.test(line.trim());
}

function splitRow(line) {
  let value = line.trim();
  if (value.startsWith("|")) value = value.slice(1);
  if (value.endsWith("|")) value = value.slice(0, -1);
  return value.split("|").map(function (cell) {
    return cell.trim();
  });
}

function renderMarkdown(markdown, titles) {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const html = [];
  const headings = [];
  let i = 0;
  let paragraph = [];

  function flushParagraph() {
    if (!paragraph.length) return;
    html.push("<p>" + renderInline(paragraph.join(" "), titles) + "</p>");
    paragraph = [];
  }

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      flushParagraph();
      i += 1;
      continue;
    }

    const heading = trimmed.match(/^(#{1,6})\s+(.+)$/);
    if (heading) {
      flushParagraph();
      const level = heading[1].length;
      const text = heading[2].trim();
      if (level === 1) {
        i += 1;
        continue;
      }
      const id = slugify(text);
      headings.push({ level: level, text: text, id: id });
      html.push("<h" + level + ' id="' + id + '">' + renderInline(text, titles) + "</h" + level + ">");
      i += 1;
      continue;
    }

    if (trimmed.startsWith("|") && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
      flushParagraph();
      const headers = splitRow(trimmed);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        rows.push(splitRow(lines[i]));
        i += 1;
      }
      html.push('<div class="table-wrap"><table><thead><tr>');
      headers.forEach(function (cell) {
        html.push("<th>" + renderInline(cell, titles) + "</th>");
      });
      html.push("</tr></thead><tbody>");
      rows.forEach(function (row) {
        html.push("<tr>");
        headers.forEach(function (_, index) {
          html.push("<td>" + renderInline(row[index] || "", titles) + "</td>");
        });
        html.push("</tr>");
      });
      html.push("</tbody></table></div>");
      continue;
    }

    if (/^[-*]\s+/.test(trimmed) || /^\d+\.\s+/.test(trimmed)) {
      flushParagraph();
      const ordered = /^\d+\.\s+/.test(trimmed);
      html.push(ordered ? "<ol>" : "<ul>");
      while (i < lines.length) {
        const item = lines[i].trim();
        const match = ordered ? item.match(/^\d+\.\s+(.+)$/) : item.match(/^[-*]\s+(.+)$/);
        if (!match) break;
        html.push("<li>" + renderInline(match[1], titles) + "</li>");
        i += 1;
      }
      html.push(ordered ? "</ol>" : "</ul>");
      continue;
    }

    paragraph.push(trimmed);
    i += 1;
  }
  flushParagraph();
  return { html: html.join("\n"), headings: headings.filter(function (heading) { return heading.level > 1; }) };
}

function parseClaims(markdown, titles) {
  const claims = [];
  const blocks = markdown.split(/\n\s*\n/);
  for (const block of blocks) {
    const match = block.trim().match(/^([KCD])(\d+)\.\s+([\s\S]+)$/);
    if (!match) continue;
    const gate = match[1] === "K" ? "KEEP" : match[1] === "C" ? "CONTESTED" : "DROP";
    claims.push({
      id: match[1] + match[2],
      gate: gate,
      html: renderInline(match[3].replace(/\s+/g, " ").trim(), titles),
      text: match[3],
    });
  }
  return claims;
}

function parseBrief(markdown) {
  const questions = [];
  markdown.split(/\r?\n/).forEach(function (line) {
    const match = line.match(/^Q\d+\.\s+(.+)$/);
    if (match) questions.push(match[1].trim());
  });
  return questions;
}

function stripMarkdown(markdown) {
  return markdown
    .replace(/\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g, "$1")
    .replace(/<(https?:\/\/[^>]+)>/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/^\|.*\|$/gm, " ")
    .replace(/[*_]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function loadPages() {
  const indexPath = path.join(WIKI, "index.md");
  const indexMarkdown = read(indexPath);
  const index = parseIndex(indexMarkdown);
  const files = [];

  function addDir(dir, category) {
    for (const name of fs.readdirSync(dir).sort()) {
      if (!name.endsWith(".md")) continue;
      files.push({
        file: path.join(dir, name),
        slug: name.slice(0, -3),
        category: category,
      });
    }
  }

  addDir(path.join(WIKI, "sources"), "source");
  addDir(path.join(WIKI, "concepts"), "concept");
  addDir(path.join(WIKI, "entities"), "entity");
  addDir(path.join(WIKI, "syntheses"), "synthesis");

  files.push({ file: indexPath, slug: "wiki-index", category: "index" });
  files.push({
    file: path.join(RESEARCH, "research-brief.md"),
    slug: "research-brief",
    category: "brief",
  });

  const titles = {};
  const rawPages = files.map(function (entry) {
    const markdown = read(entry.file);
    const title = extractTitle(markdown, entry.slug);
    titles[entry.slug] = title;
    return Object.assign({}, entry, { markdown: markdown, title: title });
  });
  titles["claim-gates"] = titles["claim-gates"] || "Claim gates";

  const pages = rawPages.map(function (entry) {
    const indexEntry = index[entry.slug];
    const rendered = renderMarkdown(entry.markdown, titles);
    const status = extractStatus(entry.markdown, indexEntry);
    const summary = (indexEntry && indexEntry.summary) || firstParagraph(entry.markdown);
    const page = {
      slug: entry.slug,
      title: entry.title,
      category: entry.category,
      firm: inferFirm(entry.slug, entry.category),
      topic: inferTopic(entry.slug, entry.category, entry.title),
      status: status.status,
      statusLabel: status.label,
      summary: summary,
      html: rendered.html,
      headings: rendered.headings,
      links: collectWikiLinks(entry.markdown),
      text: stripMarkdown(entry.markdown),
    };
    if (entry.slug === "claim-gates") page.claims = parseClaims(entry.markdown, titles);
    return page;
  });

  return {
    pages: pages,
    brief: {
      questions: parseBrief(read(path.join(RESEARCH, "research-brief.md"))),
    },
    indexMarkdown: indexMarkdown,
  };
}

function computeStats(pages) {
  const claimPage = pages.find(function (page) { return page.slug === "claim-gates"; });
  const claims = (claimPage && claimPage.claims) || [];
  const forecast = pages.find(function (page) { return page.slug === "forecast-track-record"; });
  const scored = forecast && /No forecast has been scored/.test(forecast.text) ? 0 : "—";
  return {
    sources: pages.filter(function (page) { return page.category === "source"; }).length,
    firms: pages.filter(function (page) { return page.category === "entity"; }).length,
    syntheses: pages.filter(function (page) { return page.category === "synthesis"; }).length,
    keep: claims.filter(function (claim) { return claim.gate === "KEEP"; }).length,
    contested: claims.filter(function (claim) { return claim.gate === "CONTESTED"; }).length,
    drop: claims.filter(function (claim) { return claim.gate === "DROP"; }).length,
    scoredForecasts: scored,
  };
}

function emptyDir(dir) {
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
}

function copySiteShell() {
  for (const name of ["index.html", "styles.css", "app.js", "favicon.svg"]) {
    fs.copyFileSync(path.join(SITE_SRC, name), path.join(OUT, name));
  }
  fs.writeFileSync(path.join(OUT, ".nojekyll"), "");
}

function writeData(payload) {
  const json = JSON.stringify(payload);
  fs.writeFileSync(path.join(OUT, "data.js"), "window.WIKI = " + json + ";\n");
}

function validate(pages, stats) {
  const errors = [];
  if (!pages.length) errors.push("parsed entries are empty");
  pages.forEach(function (page) {
    if (!page.title || !page.html || !page.text) {
      errors.push("empty parsed entry: " + page.slug);
    }
    if (page.html.indexOf("[[") !== -1 || page.html.indexOf("]]") !== -1) {
      errors.push("raw wiki link left in HTML: " + page.slug);
    }
    if (/^#\s/m.test(page.html) || page.html.indexOf("| ---") !== -1) {
      errors.push("raw markdown artifact in HTML: " + page.slug);
    }
  });

  const slugs = new Set(pages.map(function (page) { return page.slug; }));
  pages.forEach(function (page) {
    page.links.forEach(function (slug) {
      if (!slugs.has(slug)) errors.push("broken wiki link on " + page.slug + ": " + slug);
    });
    const hrefs = page.html.match(/href="#\/p\/([^"]+)"/g) || [];
    hrefs.forEach(function (href) {
      const slug = decodeURIComponent(href.slice('href="#/p/'.length, -1));
      if (!slugs.has(slug)) errors.push("broken internal href on " + page.slug + ": " + slug);
    });
  });

  if (!stats.sources || !stats.firms || !stats.syntheses) {
    errors.push("catalog counts are incomplete");
  }
  if (!stats.keep) errors.push("claim-gates KEEP rows were not parsed");

  const brief = pages.find(function (page) { return page.slug === "research-brief"; });
  if (!brief) errors.push("research brief was not parsed");

  const outputFiles = walkFiles(OUT, []).map(function (file) {
    return path.relative(OUT, file).split(path.sep).join("/");
  });
  outputFiles.forEach(function (rel) {
    if (ALLOWED_OUTPUT.indexOf(rel) === -1) errors.push("non-allowlisted output: " + rel);
    if (FORBIDDEN_NAME.test(rel)) errors.push("internal file leaked into _site: " + rel);
    if (rel.endsWith(".md") || rel.endsWith(".py") || rel.endsWith(".tsv")) {
      errors.push("raw source leaked into _site: " + rel);
    }
  });
  ALLOWED_OUTPUT.forEach(function (name) {
    if (outputFiles.indexOf(name) === -1) errors.push("missing allowlisted file: " + name);
  });

  const indexHtml = read(path.join(OUT, "index.html"));
  if (/(?:href|src)="\//.test(indexHtml)) errors.push("index.html uses a root-absolute path");
  if (indexHtml.indexOf("./styles.css") === -1 || indexHtml.indexOf("./app.js") === -1) {
    errors.push("index.html is missing relative asset paths");
  }

  const leaked = ["wiki/log.md", "findings-log.md", "program.md", "lab/train.py", "AGENTS.md"];
  leaked.forEach(function (name) {
    if (fs.existsSync(path.join(OUT, name))) errors.push("leaked " + name);
  });

  return errors;
}

function main() {
  if (!fs.existsSync(path.join(SITE_SRC, "index.html"))) {
    fail("site/index.html is missing");
    return;
  }

  const loaded = loadPages();
  const stats = computeStats(loaded.pages);
  emptyDir(OUT);
  copySiteShell();
  writeData({
    generatedAt: new Date().toISOString(),
    stats: stats,
    brief: loaded.brief,
    pages: loaded.pages,
  });

  const errors = validate(loaded.pages, stats);
  if (errors.length) {
    errors.forEach(function (error) {
      console.error("validation: " + error);
    });
    process.exitCode = 1;
    return;
  }

  console.log(
    "built _site with " +
      loaded.pages.length +
      " pages, " +
      stats.sources +
      " sources, KEEP " +
      stats.keep +
      ", CONTESTED " +
      stats.contested +
      ", DROP " +
      stats.drop
  );
}

main();
