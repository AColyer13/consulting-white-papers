(function () {
  "use strict";

  var wiki = window.WIKI;
  var main = document.getElementById("main");
  var searchInput = document.getElementById("search-input");
  var searchForm = document.getElementById("search-form");
  var navToggle = document.getElementById("nav-toggle");
  var siteNav = document.getElementById("site-nav");
  var skipMain = document.getElementById("skip-main");

  if (!wiki || !Array.isArray(wiki.pages)) {
    main.innerHTML = "<p class='empty'>The compiled wiki data did not load.</p>";
    return;
  }

  var pagesBySlug = {};
  wiki.pages.forEach(function (page) {
    pagesBySlug[page.slug] = page;
  });

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function statusClass(status) {
    var value = String(status || "").toUpperCase();
    if (value.indexOf("SUPERSEDED") !== -1) return "status status-superseded";
    if (value.indexOf("CONTESTED") !== -1) return "status status-contested";
    if (value.indexOf("DROP") !== -1) return "status status-drop";
    if (value.indexOf("KEEP") !== -1) return "status status-keep";
    return "status";
  }

  function parseHash() {
    var raw = (location.hash || "#/").replace(/^#/, "");
    if (!raw || raw === "/") return { name: "home", query: {} };
    if (raw.charAt(0) !== "/") raw = "/" + raw;
    var parts = raw.split("?");
    var path = parts[0].replace(/\/+$/, "") || "/";
    var query = {};
    if (parts[1]) {
      parts[1].split("&").forEach(function (pair) {
        var bits = pair.split("=");
        if (!bits[0]) return;
        query[decodeURIComponent(bits[0])] = decodeURIComponent(bits[1] || "");
      });
    }
    var segs = path.split("/").filter(Boolean);
    if (segs[0] === "p" && segs[1]) return { name: "page", slug: segs[1], query: query };
    if (pagesBySlug[segs[0]]) return { name: "page", slug: segs[0], query: query };
    return { name: segs[0] || "home", query: query };
  }

  function setNav(name) {
    var map = {
      home: "home",
      papers: "papers",
      firms: "firms",
      syntheses: "syntheses",
      methods: "methods",
      brief: "brief",
      search: "home",
    };
    var current = map[name] || "";
    Array.prototype.forEach.call(siteNav.querySelectorAll("a"), function (link) {
      if (link.getAttribute("data-nav") === current) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
    siteNav.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
  }

  function unique(values) {
    var seen = {};
    var out = [];
    values.forEach(function (value) {
      if (!value || seen[value]) return;
      seen[value] = true;
      out.push(value);
    });
    return out.sort();
  }

  function matchesQuery(page, q) {
    if (!q) return true;
    var hay = [page.title, page.summary, page.firm, page.topic, page.category, page.status, page.text]
      .join(" ")
      .toLowerCase();
    return q
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean)
      .every(function (term) {
        return hay.indexOf(term) !== -1;
      });
  }

  function pageHref(slug) {
    return "#/p/" + encodeURIComponent(slug);
  }

  function renderHome() {
    var stats = wiki.stats;
    var syntheses = wiki.pages.filter(function (page) {
      return page.category === "synthesis";
    });
    var firms = wiki.pages.filter(function (page) {
      return page.category === "entity";
    });
    var questions = wiki.brief.questions || [];

    main.innerHTML =
      '<section class="hero">' +
      '<p class="page-kicker">Public reading room</p>' +
      "<h1>Where the flagship reports agree, diverge, and miss.</h1>" +
      '<p class="lede">This site publishes the compiled wiki on consulting and research-firm white papers. Each note stays with the opened publisher page, the printed date, and the claim gate.</p>' +
      '<div class="stats">' +
      stat(stats.sources, "Source notes") +
      stat(stats.firms, "Firms and bodies") +
      stat(stats.keep, "KEEP claims") +
      stat(stats.contested, "Contested") +
      stat(stats.drop, "DROP claims") +
      stat(stats.scoredForecasts, "Forecasts scored") +
      "</div></section>" +
      '<section class="section"><p class="section-kicker">The brief</p><h2>Eight questions</h2><ol class="questions">' +
      questions
        .map(function (question) {
          return "<li>" + escapeHtml(question) + "</li>";
        })
        .join("") +
      "</ol></section>" +
      '<section class="section"><p class="section-kicker">Cross-firm notes</p><h2>Syntheses</h2><div class="synth-grid">' +
      syntheses
        .map(function (page) {
          return (
            '<a class="synth-card" href="' +
            pageHref(page.slug) +
            '"><div class="chip-row"><span class="' +
            statusClass(page.status) +
            '">' +
            escapeHtml(page.statusLabel) +
            "</span></div><h3>" +
            escapeHtml(page.title) +
            "</h3><p>" +
            escapeHtml(page.summary) +
            "</p></a>"
          );
        })
        .join("") +
      "</div></section>" +
      '<section class="section"><p class="section-kicker">Publishers</p><h2>Firms and authorities</h2><div class="firm-grid">' +
      firms
        .map(function (page) {
          return (
            '<a class="firm-card" href="' +
            pageHref(page.slug) +
            '"><h3>' +
            escapeHtml(page.title) +
            "</h3><p>" +
            escapeHtml(page.summary) +
            "</p></a>"
          );
        })
        .join("") +
      "</div></section>";
  }

  function stat(value, label) {
    return '<div class="stat"><b>' + escapeHtml(value) + "</b><span>" + escapeHtml(label) + "</span></div>";
  }

  function renderCatalog(kind, route) {
    var title = "White papers and source notes";
    var kicker = "Catalog";
    var category = "source";
    if (kind === "firms") {
      title = "Firms and authorities";
      category = "entity";
    } else if (kind === "syntheses") {
      title = "Syntheses";
      category = "synthesis";
    } else if (kind === "methods") {
      title = "Comparison methods";
      category = "concept";
    }

    var q = route.query.q || searchInput.value || "";
    var firm = route.query.firm || "";
    var topic = route.query.topic || "";
    var status = route.query.status || "";
    var pool = wiki.pages.filter(function (page) {
      return page.category === category;
    });
    var firms = unique(pool.map(function (page) { return page.firm; }));
    var topics = unique(pool.map(function (page) { return page.topic; }));
    var statuses = unique(pool.map(function (page) { return page.statusLabel; }));
    var rows = pool.filter(function (page) {
      return (
        matchesQuery(page, q) &&
        (!firm || page.firm === firm) &&
        (!topic || page.topic === topic) &&
        (!status || page.statusLabel === status)
      );
    });

    main.innerHTML =
      '<section class="page-head"><p class="page-kicker">' +
      kicker +
      "</p><h1>" +
      title +
      "</h1><p class='lede'>" +
      rows.length +
      " of " +
      pool.length +
      " entries</p></section>" +
      '<form class="toolbar" id="filter-form">' +
      field("q", "Search", '<input name="q" value="' + escapeHtml(q) + '" />') +
      field("firm", "Firm", select("firm", firms, firm)) +
      field("topic", "Topic", select("topic", topics, topic)) +
      field("status", "Status", select("status", statuses, status)) +
      "</form>" +
      (rows.length
        ? '<div class="table-wrap"><table><thead><tr><th>Title</th><th>Firm</th><th>Topic</th><th>Status</th></tr></thead><tbody>' +
          rows
            .map(function (page) {
              return (
                "<tr><td><a href='" +
                pageHref(page.slug) +
                "'>" +
                escapeHtml(page.title) +
                "</a><div class='muted'>" +
                escapeHtml(page.summary) +
                "</div></td><td>" +
                escapeHtml(page.firm) +
                "</td><td>" +
                escapeHtml(page.topic) +
                "</td><td><span class='" +
                statusClass(page.status) +
                "'>" +
                escapeHtml(page.statusLabel) +
                "</span></td></tr>"
              );
            })
            .join("") +
          "</tbody></table></div>"
        : "<p class='empty'>No entries match those filters.</p>");

    var form = document.getElementById("filter-form");
    form.addEventListener("input", function () {
      var data = new FormData(form);
      var next = [];
      ["q", "firm", "topic", "status"].forEach(function (key) {
        var value = String(data.get(key) || "").trim();
        if (value) next.push(encodeURIComponent(key) + "=" + encodeURIComponent(value));
      });
      location.hash = "#/" + kind + (next.length ? "?" + next.join("&") : "");
    });
  }

  function field(name, label, control) {
    return "<label>" + label + control + "</label>";
  }

  function select(name, options, current) {
    return (
      '<select name="' +
      name +
      '"><option value="">All</option>' +
      options
        .map(function (option) {
          return (
            '<option value="' +
            escapeHtml(option) +
            '"' +
            (option === current ? " selected" : "") +
            ">" +
            escapeHtml(option) +
            "</option>"
          );
        })
        .join("") +
      "</select>"
    );
  }

  function renderSearch(route) {
    var q = route.query.q || searchInput.value || "";
    var rows = wiki.pages.filter(function (page) {
      return matchesQuery(page, q);
    });
    main.innerHTML =
      '<section class="page-head"><p class="page-kicker">Search</p><h1>' +
      (q ? "Results for “" + escapeHtml(q) + "”" : "Search the wiki") +
      "</h1><p class='lede'>" +
      rows.length +
      " matching entries</p></section>" +
      (rows.length
        ? '<div class="card-grid">' +
          rows
            .slice(0, 80)
            .map(function (page) {
              return (
                '<a class="result-card" href="' +
                pageHref(page.slug) +
                '"><div class="chip-row"><span class="chip">' +
                escapeHtml(page.category) +
                "</span><span class='chip'>" +
                escapeHtml(page.firm) +
                "</span><span class='" +
                statusClass(page.status) +
                "'>" +
                escapeHtml(page.statusLabel) +
                "</span></div><h3>" +
                escapeHtml(page.title) +
                "</h3><p>" +
                escapeHtml(page.summary) +
                "</p></a>"
              );
            })
            .join("") +
          "</div>"
        : "<p class='empty'>No pages match that search.</p>");
  }

  function renderBrief() {
    var page = pagesBySlug["research-brief"];
    if (!page) {
      main.innerHTML = "<p class='empty'>The research brief is missing.</p>";
      return;
    }
    renderPage({ slug: "research-brief", query: {} });
  }

  function renderPage(route) {
    var page = pagesBySlug[route.slug];
    if (!page) {
      main.innerHTML = "<p class='empty'>No page is filed under that name.</p>";
      return;
    }
    document.title = page.title + " · Consulting White Papers";
    var toc = (page.headings || [])
      .map(function (heading) {
        return '<a href="#/p/' + encodeURIComponent(page.slug) + '" data-scroll="' + escapeHtml(heading.id) + '">' + escapeHtml(heading.text) + "</a>";
      })
      .join("");

    var ledger = "";
    if (page.claims && page.claims.length) {
      ledger =
        '<div class="claim-tools" id="claim-tools">' +
        '<button type="button" data-gate="ALL" aria-pressed="true">All</button>' +
        '<button type="button" data-gate="KEEP" aria-pressed="false">KEEP</button>' +
        '<button type="button" data-gate="CONTESTED" aria-pressed="false">Contested</button>' +
        '<button type="button" data-gate="DROP" aria-pressed="false">DROP</button>' +
        "</div><div id='claim-ledger'>" +
        page.claims
          .map(function (claim) {
            return (
              '<article class="claim" data-gate="' +
              escapeHtml(claim.gate) +
              '"><div class="chip-row"><span class="claim-id">' +
              escapeHtml(claim.id) +
              '</span><span class="' +
              statusClass(claim.gate) +
              '">' +
              escapeHtml(claim.gate) +
              "</span></div><p>" +
              claim.html +
              "</p></article>"
            );
          })
          .join("") +
        "</div>";
    }

    main.innerHTML =
      '<article class="page-head"><p class="page-kicker">' +
      escapeHtml(page.category) +
      "</p><h1>" +
      escapeHtml(page.title) +
      '</h1><div class="chip-row"><span class="chip">' +
      escapeHtml(page.firm) +
      '</span><span class="chip">' +
      escapeHtml(page.topic) +
      '</span><span class="' +
      statusClass(page.status) +
      '">' +
      escapeHtml(page.statusLabel) +
      "</span></div><p class='lede'>" +
      escapeHtml(page.summary) +
      "</p></article>" +
      '<div class="reader-layout"><div class="reader">' +
      (ledger ? "<h2>Claim ledger</h2>" + ledger + "<h2>Full note</h2>" : "") +
      page.html +
      "</div>" +
      (toc ? '<aside class="toc"><h2>On this page</h2>' + toc + "</aside>" : "") +
      "</div>";

    var tools = document.getElementById("claim-tools");
    if (tools) {
      tools.addEventListener("click", function (event) {
        var button = event.target.closest("button");
        if (!button) return;
        var gate = button.getAttribute("data-gate");
        Array.prototype.forEach.call(tools.querySelectorAll("button"), function (item) {
          item.setAttribute("aria-pressed", item === button ? "true" : "false");
        });
        Array.prototype.forEach.call(document.querySelectorAll("#claim-ledger .claim"), function (claim) {
          claim.hidden = gate !== "ALL" && claim.getAttribute("data-gate") !== gate;
        });
      });
    }

    Array.prototype.forEach.call(document.querySelectorAll("[data-scroll]"), function (link) {
      link.addEventListener("click", function (event) {
        event.preventDefault();
        var target = document.getElementById(link.getAttribute("data-scroll"));
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
  }

  function render() {
    var route = parseHash();
    document.title = "Consulting White Papers";
    if (route.query.q) searchInput.value = route.query.q;
    setNav(route.name);
    if (route.name === "home") renderHome();
    else if (route.name === "papers" || route.name === "firms" || route.name === "syntheses" || route.name === "methods") {
      renderCatalog(route.name, route);
    } else if (route.name === "search") renderSearch(route);
    else if (route.name === "brief") renderBrief();
    else if (route.name === "page") renderPage(route);
    else {
      main.innerHTML = "<p class='empty'>That view is not in this reading room.</p>";
    }
  }

  searchForm.addEventListener("submit", function (event) {
    event.preventDefault();
    var q = searchInput.value.trim();
    location.hash = q ? "#/search?q=" + encodeURIComponent(q) : "#/";
  });

  searchInput.addEventListener("input", function () {
    var q = searchInput.value.trim();
    if (!q && parseHash().name !== "search") return;
    location.hash = q ? "#/search?q=" + encodeURIComponent(q) : "#/";
  });

  navToggle.addEventListener("click", function () {
    var open = siteNav.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", open ? "true" : "false");
  });

  skipMain.addEventListener("click", function () {
    main.focus();
  });

  window.addEventListener("hashchange", render);
  if (!location.hash) location.hash = "#/";
  else render();
})();
