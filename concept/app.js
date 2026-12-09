/* Vicaro concept OS — content renderers.
   Every visible string comes from ../lang/en.json (fetched at boot).
   This file only decides layout per window; copy lives in the
   language file so the traditional site and this concept cannot drift.
   Structure mirrors future Gatsby/React components 1:1. */
(() => {
  "use strict";

  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((root_ => root_)(r || document).querySelectorAll(s));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  let L = null; // language file
  let OS = null; // window manager
  const EXPOSED = {}; // cross-window hooks (selectMode, selectEndpoint, focusFaqSearch)
  const WS = { current: "executive" }; // active workspace (Executive Mode default)
  let sideVisible = 18;

  /* ---------------- small helpers ---------------- */
  function h(tag, cls, text) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    return el;
  }
  function htmlEl(tag, cls, htmlStr) {
    const el = h(tag, cls);
    el.innerHTML = htmlStr || "";
    return el;
  }
  function strip(s) {
    const d = document.createElement("div");
    d.innerHTML = s || "";
    return d.textContent.replace(/\s+/g, " ").trim();
  }
  function tmpl(str, vars) {
    let out = str || "";
    Object.entries(vars || {}).forEach(([k, v]) => { out = out.split("{" + k + "}").join(v); });
    return out;
  }
  function withUtm(url, medium) {
    try {
      const u = new URL(url, location.href);
      if (!u.searchParams.has("utm_source")) {
        u.searchParams.set("utm_source", "website");
        u.searchParams.set("utm_medium", medium || "concept");
      }
      return u.toString();
    } catch { return url; }
  }
  function chapterHead(parent, kicker, headingHtml, sub) {
    if (kicker) parent.appendChild(h("p", "eyebrow", kicker));
    const head = htmlEl("h2", "chapter", headingHtml);
    parent.appendChild(head);
    if (sub) parent.appendChild(h("p", "sub", sub));
    return head;
  }
  function codeBlock(code) {
    const wrap = h("div", "code-block");
    const bar = h("div", "code-bar");
    const btn = h("button", null, L.global.copyButton);
    btn.type = "button";
    btn.setAttribute("aria-live", "polite");
    let reset = null;
    btn.addEventListener("click", async () => {
      let label = L.global.copiedButton;
      try { await navigator.clipboard.writeText(code); }
      catch { label = L.global.selectedButton; }
      btn.textContent = label;
      clearTimeout(reset);
      reset = setTimeout(() => { btn.textContent = L.global.copyButton; }, 1600);
    });
    bar.appendChild(btn);
    const pre = h("pre", null, code);
    wrap.append(bar, pre);
    return wrap;
  }
  function extLink(url, medium) { return withUtm(url, medium); }

  /* ---------------- generic legal blocks ---------------- */
  function renderBlocks(parent, blocks) {
    blocks.forEach((b) => {
      if (b.type === "p") parent.appendChild(htmlEl("p", null, b.html));
      else if (b.type === "summary") {
        const c = h("div", "summary-card");
        c.appendChild(htmlEl("p", null, b.html));
        parent.appendChild(c);
      } else if (b.type === "ul" || b.type === "ol") {
        const list = h(b.type);
        b.items.forEach((it) => list.appendChild(htmlEl("li", null, it)));
        parent.appendChild(list);
      } else if (b.type === "code") parent.appendChild(codeBlock(b.code));
      else if (b.type === "callout") parent.appendChild(htmlEl("div", "callout", b.html));
      else if (b.type === "cta") {
        const p = h("p");
        const a = h("a", "btn", b.label);
        a.href = b.href;
        p.appendChild(a);
        parent.appendChild(p);
      } else if (b.type === "contactBand") {
        const card = h("div", "card");
        card.appendChild(h("h3", null, b.heading));
        card.appendChild(h("p", null, b.body));
        const row = h("div", "cta-row");
        b.ctas.forEach((c) => {
          const a = h("a", "btn small" + (c.label === L.global.footer.resourcesLinks[3].label ? " ghost" : ""), c.label);
          a.href = c.href;
          row.appendChild(a);
        });
        card.appendChild(row);
        parent.appendChild(card);
      }
    });
  }
  function tocStrip(parent, items) {
    const nav = h("nav", "toc-strip");
    nav.setAttribute("aria-label", L.global.onThisPage);
    items.forEach((it) => {
      const a = h("a", null, it.label);
      a.href = "#" + it.anchor;
      a.addEventListener("click", (e) => {
        e.preventDefault();
        const target = parent.querySelector("[data-anchor='" + it.anchor + "']");
        if (target) target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      });
      nav.appendChild(a);
    });
    parent.appendChild(nav);
  }
  function legalWindow(body, data, isSupport) {
    body.classList.add("legal-win");
    const hero = data.hero;
    body.appendChild(h("p", "eyebrow", hero.eyebrow));
    body.appendChild(h("h1", "chapter", hero.heading));
    body.appendChild(h("p", "lede", hero.lede));
    if (hero.lastUpdated) body.appendChild(h("p", "fine", hero.lastUpdated));
    tocStrip(body, data.toc);
    if (isSupport && data.introSummaryHtml) {
      const c = h("div", "summary-card");
      c.appendChild(htmlEl("p", null, data.introSummaryHtml));
      body.appendChild(c);
    }
    data.sections.forEach((sec) => {
      const wrap = h("section");
      wrap.dataset.anchor = sec.id;
      if (sec.heading) wrap.appendChild(h("h2", null, sec.heading));
      renderBlocks(wrap, sec.blocks);
      body.appendChild(wrap);
    });
  }

  /* ---------------- replay (home) ---------------- */
  function buildReplay(parent, api) {
    const R = L.home.replay;
    const wrap = h("div", "replay");
    const tabsRow = h("div", "replay-tabs");
    tabsRow.setAttribute("role", "tablist");
    tabsRow.setAttribute("aria-label", R.ariaLabel);
    const tabBtns = [];
    R.tabs.forEach((tab, i) => {
      const b = h("button", "replay-tab", tab.label);
      b.type = "button";
      b.setAttribute("role", "tab");
      b.setAttribute("aria-selected", i === 0 ? "true" : "false");
      b.dataset.scenario = tab.id;
      b.addEventListener("click", () => startScenario(i, true));
      tabsRow.appendChild(b);
      tabBtns.push(b);
    });
    const stepBtn = h("button", "btn small ghost", R.stepButton);
    stepBtn.type = "button";
    stepBtn.hidden = !reduceMotion;
    const playBtn = h("button", "btn small", R.playButton);
    playBtn.type = "button";
    playBtn.hidden = !!reduceMotion;
    const ctl = h("span"); ctl.style.display = "inline-flex"; ctl.style.gap = "8px";
    ctl.append(stepBtn, playBtn);
    tabsRow.appendChild(ctl);
    wrap.appendChild(tabsRow);

    const desk = h("div", "replay-desk");
    const pageBox = h("div", "page-mock");
    const vp = h("div", "vp");
    vp.appendChild(htmlEl("div", "vp-head", "<b>Vicaro</b>"));
    const statusEl = h("span", "vp-status", L.global.status.working);
    $(".vp-head", vp).appendChild(statusEl);
    const stream = h("div");
    const composer = h("div", "vp-user");
    composer.style.marginTop = "12px";
    composer.appendChild(htmlEl("p", null, R.composerPlaceholder));
    const statsEl = h("p", "vp-stats", R.initialModelLabel);
    const modeEl = h("span", "chip warn", R.scenarios.inbox.mode);
    composer.appendChild(modeEl);
    vp.append(stream, composer, statsEl);
    desk.append(pageBox, vp);
    wrap.appendChild(desk);
    const caption = h("p", "fine");
    caption.style.marginTop = "10px";
    caption.textContent = R.caption;
    wrap.appendChild(caption);
    parent.appendChild(wrap);

    let token = 0;
    let current = 0;
    let beats = [];
    let beatIdx = 0;
    let playing = false;
    let running = false;
    let pendingConfirm = null;

    const setStatus = (state) => {
      statusEl.className = "vp-status" + (state === "run" ? " run" : state === "need" ? " need" : "");
      statusEl.textContent = state === "run" ? L.global.status.working
        : state === "need" ? L.global.status.needsYou : L.global.status.done;
    };
    const push = (node) => { stream.appendChild(node); return node; };
    const bubble = (text) => { const d = h("div", "vp-user"); d.appendChild(h("p", null, text)); return push(d); };
    const pushLabel = () => push(htmlEl("p", "vp-label", "<b>VICARO</b> · NOW"));
    const pushFolds = (scn) => {
      const d1 = h("details", "vp-fold");
      d1.appendChild(h("summary", null, tmpl(R.thoughtsLabel, { words: scn.thoughtWords })));
      d1.appendChild(h("div", null, scn.thoughts));
      const d2 = h("details", "vp-fold");
      d2.appendChild(h("summary", null, tmpl(R.traceLabel, { actions: scn.traceActions, duration: scn.traceDuration })));
      d2.appendChild(h("div", null, scn.traceDetail));
      push(d1); push(d2);
    };
    const pushTool = (name, result, tag) => {
      const d = h("div", "vp-tool");
      d.appendChild(h("span", "vp-tn", name));
      if (tag) d.appendChild(h("span", "vp-tag", tag));
      d.appendChild(h("span", "vp-tr", result));
      return push(d);
    };
    const pushNote = (text, cls) => push(h("p", "vp-note" + (cls ? " " + cls : ""), text));
    const pushReceipt = (text) => push(h("p", "vp-receipt", text));
    const pushAnswer = (htmlStr) => { const d = htmlEl("div", "vp-answer", "<p>" + htmlStr + "</p>"); return push(d); };

    function confirmCard(c, myToken) {
      return new Promise((resolve) => {
        if (reduceMotion && !playing) { resolve("allow"); return; }
        const card = h("div", "vp-confirm");
        const head = htmlEl("div", "vp-c-head", c.title);
        if (c.risk) head.appendChild(h("span", "vp-c-risk", c.risk));
        card.appendChild(head);
        if (c.command) card.appendChild(h("code", "vp-c-cmd", c.command));
        if (c.target) card.appendChild(h("p", "vp-c-target", c.target));
        if (c.note) card.appendChild(h("p", "vp-c-note", c.note));
        const acts = h("div", "vp-c-actions");
        const allow = h("button", "vp-allow", L.global.approval.allow);
        const deny = h("button", "vp-deny", L.global.approval.deny);
        allow.type = deny.type = "button";
        const timer = h("span", "chip warn", tmpl(L.global.approval.autoAllowIn, { seconds: 4 }));
        acts.append(allow, deny);
        if (playing && !reduceMotion) acts.appendChild(timer);
        card.appendChild(acts);
        push(card);
        setStatus("need");
        let done = false;
        let iv = null;
        const finish = (res) => {
          if (done) return;
          done = true;
          clearInterval(iv);
          pendingConfirm = null;
          card.remove();
          resolve(res);
        };
        pendingConfirm = () => finish("allow");
        allow.addEventListener("click", () => finish("allow"));
        deny.addEventListener("click", () => finish("deny"));
        if (playing && !reduceMotion) {
          let left = 4;
          iv = setInterval(() => {
            if (done || token !== myToken) { clearInterval(iv); return; }
            left -= 1;
            if (left <= 0) { finish("allow"); return; }
            timer.textContent = tmpl(L.global.approval.autoAllowIn, { seconds: left });
          }, 1000);
        }
      });
    }

    function renderPage(key) {
      pageBox.innerHTML = "";
      const scn = R.scenarios[key];
      pageBox.appendChild(h("h3", null, scn.page.heading));
      pageBox.appendChild(h("span", "pm-sub", scn.page.subtitle));
      const refs = {};
      if (key === "inbox") {
        const ul = h("ul", "pm-rows");
        scn.page.rows.forEach((r) => {
          const li = h("li", r.newsletter ? "news" : "");
          const who = h("b", null, r.who);
          const sub = h("span", "sub", r.subject);
          li.append(who, sub);
          if (r.newsletter) li.appendChild(h("span", "vp-tag", scn.page.newsletterTag));
          ul.appendChild(li);
        });
        pageBox.appendChild(ul);
        refs.rows = ul;
      } else if (key === "collect") {
        const cards = h("div", "pm-cards");
        scn.page.cards.forEach((c) => {
          const card = h("div", "pm-card");
          card.appendChild(h("b", null, c.name));
          card.appendChild(h("span", null, c.spec));
          card.appendChild(h("br"));
          card.appendChild(h("span", "price", c.price));
          cards.appendChild(card);
        });
        pageBox.appendChild(cards);
        refs.pager = h("p", "mono", scn.page.initialPager);
        refs.pager.style.marginTop = "10px";
        pageBox.appendChild(refs.pager);
      } else if (key === "fill") {
        const form = h("div");
        refs.inputs = [];
        scn.page.fields.forEach((f) => {
          const wrapF = h("div", "pm-field");
          wrapF.appendChild(h("label", null, f.label));
          const inp = h("div", "pm-input", f.placeholder);
          inp.style.color = "var(--muted)";
          inp.dataset.value = f.value;
          wrapF.appendChild(inp);
          refs.inputs.push(inp);
          form.appendChild(wrapF);
        });
        const submit = h("div");
        submit.style.marginTop = "12px";
        submit.appendChild(h("span", "btn small", scn.page.submitButton));
        submit.appendChild(h("span", "pm-sub", "  " + scn.page.submitSub));
        refs.submit = submit;
        form.appendChild(submit);
        pageBox.appendChild(form);
      }
      return refs;
    }

    function beatsFor(key, refs) {
      const scn = R.scenarios[key];
      const cancelled = (t) => t !== token;
      if (key === "inbox") return [
        async (t) => { bubble(scn.userPrompt); setStatus("run"); statsEl.textContent = scn.stats[0]; },
        async (t) => { pushLabel(); pushFolds(scn); },
        async (t) => pushTool(scn.tools[0].name, scn.tools[0].result),
        async (t) => {
          pushTool(scn.tools[1].name, scn.tools[1].result);
          $$(".news", refs.rows).forEach((r) => r.classList.add("sel"));
          statsEl.textContent = scn.stats[1];
        },
        async (t) => pushTool(scn.tools[2].name, scn.tools[2].result),
        async (t) => {
          const res = await confirmCard(scn.confirm, t);
          if (cancelled(t)) return;
          if (res === "allow") {
            $$(".news", refs.rows).forEach((r) => r.classList.add("gone"));
            refs.rows.after(h("p", "pm-toast", scn.page.archivedToast));
            pushReceipt(scn.allowOutcome.receipt);
            pushAnswer(scn.allowOutcome.answerHtml);
          } else {
            $$(".news", refs.rows).forEach((r) => r.classList.remove("sel"));
            pushNote(scn.denyOutcome.note);
            pushAnswer(scn.denyOutcome.answerHtml);
          }
          setStatus("done");
          statsEl.textContent = scn.stats[2];
        },
      ];
      if (key === "collect") return [
        async (t) => { bubble(scn.userPrompt); setStatus("run"); statsEl.textContent = scn.stats[0]; },
        async (t) => { pushLabel(); pushNote(scn.note, "ok"); pushFolds(scn); },
        async (t) => {
          const chip = pushTool(scn.tools[0].name, scn.tools[0].busyResult);
          for (const p of [2, 3, 4]) {
            await sleep(reduceMotion ? 0 : 500);
            if (cancelled(t)) return;
            refs.pager.textContent = tmpl(scn.page.pageOf, { page: p });
          }
          $(".vp-tr", chip).textContent = scn.tools[0].result;
        },
        async (t) => {
          const table = h("table", "vp-table");
          const thead = h("thead"); const hr = h("tr");
          scn.table.headers.forEach((hd) => hr.appendChild(h("th", null, hd)));
          thead.appendChild(hr);
          const tb = h("tbody");
          scn.table.rows.forEach((row) => {
            const tr = h("tr");
            row.forEach((cell) => tr.appendChild(h("td", null, cell)));
            tb.appendChild(tr);
          });
          const more = h("tr", "more");
          const td = h("td", null, scn.table.moreRow);
          td.colSpan = 3;
          more.appendChild(td);
          tb.appendChild(more);
          table.append(thead, tb);
          push(table);
          pushReceipt(scn.receipt);
          pushAnswer(scn.answerHtml);
          setStatus("done");
          statsEl.textContent = scn.stats[1];
        },
      ];
      return [ // fill
        async (t) => { bubble(scn.userPrompt); setStatus("run"); statsEl.textContent = scn.stats[0]; },
        async (t) => { pushLabel(); pushFolds(scn); },
        async (t) => pushTool(scn.tools[0].name, scn.tools[0].result, scn.tools[0].tag),
        async (t) => pushTool(scn.tools[1].name, scn.tools[1].result),
        async (t) => {
          pushTool(scn.tools[2].name, scn.tools[2].result);
          refs.inputs.forEach((inp) => { inp.textContent = inp.dataset.value; inp.classList.add("filled"); inp.style.color = ""; });
          statsEl.textContent = scn.stats[1];
        },
        async (t) => {
          const res = await confirmCard(scn.confirm, t);
          if (cancelled(t)) return;
          if (res === "allow") {
            refs.submit.appendChild(h("p", "pm-toast", scn.page.submittedToast));
            pushReceipt(scn.allowOutcome.receipt);
            pushAnswer(scn.allowOutcome.answerHtml);
          } else {
            pushNote(scn.denyOutcome.note);
            pushAnswer(scn.denyOutcome.answerHtml);
          }
          setStatus("done");
          statsEl.textContent = scn.stats[2];
        },
      ];
    }

    async function runNextBeat() {
      if (running || beatIdx >= beats.length) return;
      running = true;
      const t = token;
      try { await beats[beatIdx++](t); } finally { running = false; }
    }
    async function playLoop(myToken) {
      while (token === myToken && playing && beatIdx < beats.length) {
        await runNextBeat();
        await sleep(reduceMotion ? 0 : 850);
      }
      if (token === myToken && playing && beatIdx >= beats.length) {
        await sleep(4200);
        if (token === myToken && playing) startScenario((current + 1) % R.tabs.length, false);
      }
    }
    function setPlayUI() {
      playBtn.textContent = playing ? R.pauseButton : R.playButton;
    }
    function startScenario(i, userDriven) {
      if (pendingConfirm) pendingConfirm();
      token += 1;
      const myToken = token;
      current = i;
      beatIdx = 0;
      tabBtns.forEach((b, j) => b.setAttribute("aria-selected", j === i ? "true" : "false"));
      const key = R.tabs[i].id;
      const scn = R.scenarios[key];
      modeEl.textContent = scn.mode;
      const refs = renderPage(key);
      beats = beatsFor(key, refs);
      stream.innerHTML = "";
      setStatus("run");
      statsEl.textContent = R.initialModelLabel;
      if (userDriven && !playing && !reduceMotion) { playing = true; setPlayUI(); }
      if (playing && !reduceMotion) playLoop(myToken);
    }
    playBtn.addEventListener("click", () => {
      playing = !playing;
      setPlayUI();
      if (playing) playLoop(token);
    });
    stepBtn.addEventListener("click", async () => {
      playing = false;
      setPlayUI();
      if (pendingConfirm) { pendingConfirm(); return; }
      if (beatIdx >= beats.length) { startScenario(current, false); return; }
      await runNextBeat();
    });
    startScenario(0, false);
  }

  /* ---------------- machine window ---------------- */
  /* Hand-drawn machine illustration (mockup parity): wooden boxes,
     pipes, and the animals at work. Every group is clickable and
     opens the matching window. */
  const MACHINE_SVG = `
<svg viewBox="0 0 560 330" role="img" aria-label="The Vicaro local machine: browser automation, MCP bridge, shell execution, persistent database, and your model">
  <path d="M16 308 H544" stroke="rgba(33,29,22,.25)" stroke-width="2" stroke-dasharray="3 7" fill="none"/>
  <!-- pipes -->
  <g fill="none" stroke-linecap="round">
    <path d="M224 198 H244 V214" stroke="#211d16" stroke-width="10"/>
    <path d="M224 198 H244 V214" stroke="#9aa0a8" stroke-width="6"/>
    <path d="M368 238 H398" stroke="#211d16" stroke-width="10"/>
    <path d="M368 238 H398" stroke="#9aa0a8" stroke-width="6"/>
    <path d="M206 284 H304" stroke="#211d16" stroke-width="8"/>
    <path d="M206 284 H304" stroke="#9aa0a8" stroke-width="4.5"/>
  </g>
  <circle cx="244" cy="198" r="7" fill="#9aa0a8" stroke="#211d16" stroke-width="2.5"/>
  <circle cx="368" cy="238" r="7" fill="#9aa0a8" stroke="#211d16" stroke-width="2.5"/>
  <!-- browser box + crane + platypus -->
  <g data-open="where">
    <path d="M452 146 V76 M452 76 H504 M504 76 V98" stroke="#211d16" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M452 146 L482 96" stroke="#211d16" stroke-width="3"/>
    <rect x="474" y="98" width="58" height="42" rx="5" fill="#fffdf6" stroke="#211d16" stroke-width="2.5"/>
    <path d="M474 110 H532" stroke="#211d16" stroke-width="2"/>
    <circle cx="481" cy="104" r="2.4" fill="#b32d23"/><circle cx="489" cy="104" r="2.4" fill="#d99a17"/><circle cx="497" cy="104" r="2.4" fill="#1c7a44"/>
    <path d="M480 122 H526 M480 131 H514" stroke="#9aa0a8" stroke-width="3" stroke-linecap="round"/>
    <polygon points="398,168 422,146 540,146 516,168" fill="#eccfa5" stroke="#211d16" stroke-width="3" stroke-linejoin="round"/>
    <polygon points="516,168 540,146 540,224 516,246" fill="#c9a876" stroke="#211d16" stroke-width="3" stroke-linejoin="round"/>
    <rect x="398" y="168" width="118" height="78" fill="#dfc49a" stroke="#211d16" stroke-width="3"/>
    <text x="457" y="202" text-anchor="middle" font-size="14" font-weight="700">BROWSER</text>
    <text x="457" y="219" text-anchor="middle" font-size="14" font-weight="700">AUTOMATION</text>
    <ellipse cx="538" cy="152" rx="16" ry="6" fill="#75563d" stroke="#211d16" stroke-width="2.5" transform="rotate(-18 538 152)"/>
    <ellipse cx="512" cy="136" rx="22" ry="14" fill="#8a6a4a" stroke="#211d16" stroke-width="2.5"/>
    <circle cx="494" cy="128" r="12" fill="#9c7a56" stroke="#211d16" stroke-width="2.5"/>
    <ellipse cx="481" cy="132" rx="10" ry="5" fill="#5b4a38" stroke="#211d16" stroke-width="2"/>
    <circle cx="490" cy="126" r="2" fill="#211d16"/>
    <path d="M502 142 q-12 8-24 10" stroke="#211d16" stroke-width="4" fill="none" stroke-linecap="round"/>
    <rect x="450" y="146" width="27" height="19" rx="3" fill="#fffdf6" stroke="#211d16" stroke-width="2.5" transform="rotate(-12 463 155)"/>
    <ellipse cx="504" cy="150" rx="8" ry="3.5" fill="#75563d" stroke="#211d16" stroke-width="2"/>
  </g>
  <!-- local machine box + hedgehog + lever -->
  <g data-open="models">
    <polygon points="70,150 98,122 252,122 224,150" fill="#eccfa5" stroke="#211d16" stroke-width="3" stroke-linejoin="round"/>
    <polygon points="224,150 252,122 252,218 224,246" fill="#c9a876" stroke="#211d16" stroke-width="3" stroke-linejoin="round"/>
    <rect x="70" y="150" width="154" height="96" fill="#dfc49a" stroke="#211d16" stroke-width="3"/>
    <text x="147" y="192" text-anchor="middle" font-size="15" font-weight="700">LOCAL MACHINE</text>
    <text x="147" y="210" text-anchor="middle" font-size="11">(macOS / Windows)</text>
  </g>
  <g>
    <path d="M118 124 L105 108 L118 104 L111 89 L126 92 L128 77 L140 86 L149 73 L155 85 L167 77 L167 92 L179 89 L173 104 L183 108 L173 120 L177 132 L161 130 L157 141 L143 132 L128 137 Z" fill="#a97c50" stroke="#211d16" stroke-width="2.5" stroke-linejoin="round"/>
    <ellipse cx="165" cy="116" rx="17" ry="14" fill="#f2dcbb" stroke="#211d16" stroke-width="2.5"/>
    <circle cx="153" cy="103" r="6" fill="#f2dcbb" stroke="#211d16" stroke-width="2"/>
    <circle cx="169" cy="114" r="2.4" fill="#211d16"/>
    <ellipse cx="181" cy="122" rx="4.5" ry="3" fill="#211d16"/>
    <path d="M171 125 q5 4 10 1" stroke="#211d16" stroke-width="2" fill="none" stroke-linecap="round"/>
    <ellipse cx="133" cy="140" rx="8" ry="3.5" fill="#8a5a34" stroke="#211d16" stroke-width="2"/>
    <ellipse cx="161" cy="142" rx="8" ry="3.5" fill="#8a5a34" stroke="#211d16" stroke-width="2"/>
    <path d="M178 124 q17 1 25-9" stroke="#211d16" stroke-width="5" fill="none" stroke-linecap="round"/>
  </g>
  <g class="art-lever" data-open="autonomy">
    <polygon points="198,140 226,140 219,121 205,121" fill="#9aa0a8" stroke="#211d16" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M212 122 L224 86" stroke="#211d16" stroke-width="5" stroke-linecap="round"/>
    <circle cx="225" cy="84" r="6" fill="#211d16"/>
    <g transform="rotate(-8 254 68)">
      <rect x="226" y="50" width="58" height="35" rx="5" fill="#fbf8ee" stroke="#211d16" stroke-width="2.5"/>
      <text x="255" y="72" text-anchor="middle" font-size="13" font-weight="700">RUN LOCAL</text>
    </g>
  </g>
  <!-- MCP bridge box -->
  <g data-open="console">
    <rect x="292" y="166" width="46" height="32" rx="4" fill="#fffdf6" stroke="#211d16" stroke-width="2.5"/>
    <path d="M292 176 H338" stroke="#211d16" stroke-width="2"/>
    <circle cx="299" cy="171" r="2" fill="#211d16"/>
    <polygon points="238,214 262,192 392,192 368,214" fill="#eccfa5" stroke="#211d16" stroke-width="3" stroke-linejoin="round"/>
    <polygon points="368,214 392,192 392,262 368,284" fill="#c9a876" stroke="#211d16" stroke-width="3" stroke-linejoin="round"/>
    <rect x="238" y="214" width="130" height="70" fill="#dfc49a" stroke="#211d16" stroke-width="3"/>
    <text x="303" y="252" text-anchor="middle" font-size="14" font-weight="700">MCP BRIDGE</text>
  </g>
  <!-- shell exec box + duck -->
  <g data-open="beyond">
    <rect x="94" y="214" width="54" height="38" rx="4" fill="#211d16"/>
    <path d="M102 226 l8 6 -8 6 M114 240 h14" stroke="#f5b93f" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <polygon points="84,258 106,240 228,240 206,258" fill="#eccfa5" stroke="#211d16" stroke-width="3" stroke-linejoin="round"/>
    <polygon points="206,258 228,240 228,298 206,316" fill="#c9a876" stroke="#211d16" stroke-width="3" stroke-linejoin="round"/>
    <rect x="84" y="258" width="122" height="58" fill="#dfc49a" stroke="#211d16" stroke-width="3"/>
    <text x="145" y="292" text-anchor="middle" font-size="13" font-weight="700">SHELL EXEC</text>
  </g>
  <g data-open="beyond" transform="translate(16 7)">
    <polygon points="178,293 160,284 179,278" fill="#fffdf6" stroke="#211d16" stroke-width="2.5" stroke-linejoin="round"/>
    <ellipse cx="199" cy="291" rx="27" ry="15" fill="#fffdf6" stroke="#211d16" stroke-width="2.5"/>
    <path d="M187 287 q14-8 26 0 q-12 8-26 0" fill="#e8e2d2" stroke="#211d16" stroke-width="2"/>
    <circle cx="223" cy="273" r="13" fill="#fffdf6" stroke="#211d16" stroke-width="2.5"/>
    <polygon points="235,271 251,276 235,281" fill="#f5a83d" stroke="#211d16" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="227" cy="270" r="2.2" fill="#211d16"/>
    <path d="M193 305 v5 M211 305 v5" stroke="#d97c1e" stroke-width="3" stroke-linecap="round"/>
    <g transform="translate(240 290) rotate(-24)">
      <rect x="-3" y="0" width="6" height="27" rx="3" fill="#9aa0a8" stroke="#211d16" stroke-width="2"/>
      <circle cx="0" cy="-3" r="8.5" fill="#9aa0a8" stroke="#211d16" stroke-width="2"/>
      <rect x="-2.5" y="-13" width="5" height="8" fill="#dfc49a"/>
    </g>
  </g>
  <!-- persistent DB tank -->
  <g data-open="receipts">
    <rect x="304" y="272" width="52" height="34" fill="#c9ced6" stroke="#211d16" stroke-width="2.5"/>
    <ellipse cx="330" cy="272" rx="26" ry="9" fill="#dde1e8" stroke="#211d16" stroke-width="2.5"/>
    <path d="M304 306 a26 9 0 0 0 52 0" fill="#a8adb8" stroke="#211d16" stroke-width="2.5"/>
    <circle cx="330" cy="289" r="9" fill="#fffdf6" stroke="#211d16" stroke-width="2.5"/>
    <path d="M330 289 L335 283" stroke="#b32d23" stroke-width="2.5" stroke-linecap="round"/>
    <text x="330" y="326" text-anchor="middle" font-size="12" font-weight="700">PERSISTENT DB</text>
  </g>
  <!-- model garden -->
  <g data-open="models">
    <polygon points="398,272 424,252 536,252 510,272" fill="#cfe3ae" stroke="#211d16" stroke-width="3" stroke-linejoin="round"/>
    <polygon points="510,272 536,252 536,292 510,306" fill="#8fae72" stroke="#211d16" stroke-width="3" stroke-linejoin="round"/>
    <rect x="398" y="272" width="112" height="34" fill="#a9c48a" stroke="#211d16" stroke-width="3"/>
    <rect x="443" y="256" width="30" height="21" rx="3" fill="#211d16"/>
    <path d="M450 256 v-5 M458 256 v-5 M466 256 v-5 M450 282 v5 M458 282 v5 M466 282 v5" stroke="#211d16" stroke-width="2.5"/>
    <path d="M416 272 q2-12 8-16 M424 256 q6-2 8 4" stroke="#4a7a3a" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <circle cx="424" cy="254" r="4" fill="#f5b93f" stroke="#211d16" stroke-width="2"/>
    <path d="M496 272 q-2-11-8-15 M488 257 q-6-2-8 4" stroke="#4a7a3a" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <circle cx="488" cy="255" r="4" fill="#e8836b" stroke="#211d16" stroke-width="2"/>
    <text x="454" y="297" text-anchor="middle" font-size="10.5" font-weight="700">OLLAMA · HOSTED</text>
  </g>
</svg>`;

  function buildMachine(parent) {
    const M = L.home;
    parent.appendChild(h("p", "eyebrow", M.models.flowLabels.yourComputer));
    const art = h("div", "machine-art");
    art.innerHTML = MACHINE_SVG;
    art.querySelectorAll("[data-open]").forEach((g) => {
      g.addEventListener("click", () => OS.open(g.dataset.open));
    });
    parent.appendChild(art);
    const grid = h("div", "machine");

    function box(title, bodyText, winId, cls) {
      const b = h("button", "machine-box " + (cls || ""));
      b.type = "button";
      b.appendChild(h("h3", null, title));
      const p = h("p", null, bodyText);
      b.appendChild(p);
      b.addEventListener("click", () => OS.open(winId));
      const tick = () => { b.classList.add("is-lit"); setTimeout(() => b.classList.remove("is-lit"), 900); };
      b._tick = tick;
      grid.appendChild(b);
      return b;
    }

    const flow = M.models.flowLabels;
    const localBox = box(flow.yourComputer, L.brand.shortDescription + " — " + M.hero.requirements, "models");
    const browserBox = box(M.ecosystem.cards[0].heading, M.ecosystem.cards[0].body, "where");
    const mcpBox = box(M.ecosystem.cards[2].heading, M.ecosystem.cards[2].body, "console");
    const shellBox = box(strip(M.beyond.headingHtml), M.beyond.body, "beyond");

    const autoBox = box(strip(M.autonomy.headingHtml), "", "autonomy", "wide");
    const autoBody = $(".machine-box p", autoBox);
    const lever = h("div", "lever-track");
    const leverSegs = [];
    M.autonomy.modes.forEach((m, i) => { const seg = h("i"); lever.appendChild(seg); leverSegs.push(seg); });
    autoBox.appendChild(lever);
    function setMode(idx) {
      const mode = M.autonomy.modes[idx];
      autoBody.textContent = mode.name + " — " + mode.hint;
      leverSegs.forEach((s, i) => s.classList.toggle("on", i <= idx));
      autoBox._tick();
    }
    setMode(1);

    const dbBox = box(strip(M.receipts.headingHtml), strip(M.receipts.bulletsHtml[1]), "receipts");
    const modelsBox = box(strip(M.models.headingHtml), M.models.endpoints[0].line, "models", "wide");
    const hubBox = box(L.future.roadmap.phases[4].title, L.future.roadmap.phases[4].body, "roadmap", "wide is-roadmap");
    const modelsBody = $(".machine-box p", modelsBox);

    const localP = $("p", localBox);
    const localBase = localP.textContent;
    localP.textContent = localBase + " · " + wsName(WS.current);
    window.addEventListener("vos-workspace", (e) => {
      localP.textContent = localBase + " · " + e.detail.name;
    });
    window.addEventListener("vos-mode", (e) => setMode(e.detail.index));
    window.addEventListener("vos-endpoint", (e) => {
      modelsBody.textContent = e.detail.line;
      modelsBox._tick();
      localBox._tick();
    });
    window.addEventListener("vos-focus", (e) => {
      const map = { where: browserBox, beyond: shellBox, console: mcpBox, receipts: dbBox, autonomy: autoBox, models: modelsBox };
      const b = map[e.detail.id];
      if (b) b._tick();
    });

    grid.append(localBox, browserBox, shellBox, mcpBox, autoBox);
    parent.appendChild(grid);
    const note = h("p", "machine-note", M.where.copy[1] + " " + M.beyond.note);
    parent.appendChild(note);
    grid.append(dbBox, modelsBox, hubBox);
  }

  /* ---------------- playground: use Vicaro instead of reading about it ----------------
     Zero new copy: input placeholder + Ask button reuse the FAQ ask strings,
     runs reuse the replay scenario tools/confirmations/receipts, workspace
     badge + memory line reuse the workspaces strings. Switching workspace
     re-scopes what the toy remembers (Executive never recalls strict facts). */
  function buildPlayground(parent) {
    const R = L.home.replay;
    const W = L.future.workspaces;
    const wrap = h("div", "playground");
    const row = h("div", "playground-row");
    const input = h("input");
    input.type = "text";
    input.placeholder = L.home.faq.panel.inputPlaceholder;
    input.setAttribute("aria-label", L.home.faq.panel.inputPlaceholder);
    input.autocomplete = "off";
    const run = h("button", "btn small", L.home.faq.panel.askLabel);
    run.type = "button";
    const wsChip = h("span", "chip warn", wsName(WS.current));
    row.append(input, run, wsChip);
    wrap.appendChild(row);
    const stream = h("div", "playground-stream");
    wrap.appendChild(stream);
    const hint = h("p", "fine playground-hint", R.caption);
    wrap.appendChild(hint);
    parent.appendChild(wrap);
    window.addEventListener("vos-workspace", () => { wsChip.textContent = wsName(WS.current); });

    function push(node) { stream.appendChild(node); return node; }
    function bubble(text) { const d = h("div", "vp-user"); d.appendChild(h("p", null, text)); return push(d); }
    function tool(name, result, tag) {
      const d = h("div", "vp-tool");
      d.append(h("span", "vp-tn", name));
      if (tag) d.appendChild(h("span", "vp-tag", tag));
      d.appendChild(h("span", "vp-tr", result));
      return push(d);
    }
    function receipt(text) { return push(h("p", "vp-receipt", text)); }
    function answer(htmlStr) { return push(htmlEl("div", "vp-answer", "<p>" + htmlStr + "</p>")); }
    function note(text) { return push(h("p", "vp-note", text)); }
    function light(id) { window.dispatchEvent(new CustomEvent("vos-focus", { detail: { id } })); }

    function pickScenario(text) {
      const t = text.toLowerCase();
      if (/(collect|apartment|2-bedroom|listing|csv)/.test(t)) return "collect";
      if (/(fill|resume|application|form)/.test(t)) return "fill";
      return "inbox";
    }
    function memoryLine() {
      const pool = W.memoryFacts.filter((f) =>
        WS.current === "executive" ? !f.strictIsolation : f.workspaceId === WS.current);
      const f = pool[0];
      if (!f) return null;
      const p = h("p", "fine");
      p.append(document.createTextNode(f.fact + " "));
      p.appendChild(h("span", "chip", wsName(f.workspaceId)));
      return p;
    }

    function confirmCard(c) {
      return new Promise((resolve) => {
        const card = h("div", "vp-confirm");
        const head = htmlEl("div", "vp-c-head", c.title);
        if (c.risk) head.appendChild(h("span", "vp-c-risk", c.risk));
        card.appendChild(head);
        if (c.command) card.appendChild(h("code", "vp-c-cmd", c.command));
        if (c.target) card.appendChild(h("p", "vp-c-target", c.target));
        if (c.note) card.appendChild(h("p", "vp-c-note", c.note));
        const acts = h("div", "vp-c-actions");
        const allow = h("button", "vp-allow", L.global.approval.allow);
        const deny = h("button", "vp-deny", L.global.approval.deny);
        allow.type = deny.type = "button";
        acts.append(allow, deny);
        card.appendChild(acts);
        push(card);
        let done = false;
        const finish = (res) => {
          if (done) return;
          done = true;
          card.remove();
          resolve(res);
        };
        allow.addEventListener("click", () => finish("allow"));
        deny.addEventListener("click", () => finish("deny"));
      });
    }

    async function runToy() {
      const text = input.value.trim();
      if (!text) { input.focus(); return; }
      stream.innerHTML = "";
      input.value = "";
      const key = pickScenario(text);
      const scn = R.scenarios[key];
      bubble(text);
      light("where");
      if (key === "inbox") {
        tool(scn.tools[0].name, scn.tools[0].result);
        tool(scn.tools[1].name, scn.tools[1].result);
        tool(scn.tools[2].name, scn.tools[2].result);
      } else if (key === "collect") {
        tool(scn.tools[0].name, scn.tools[0].result);
      } else {
        tool(scn.tools[0].name, scn.tools[0].result, scn.tools[0].tag);
        tool(scn.tools[1].name, scn.tools[1].result);
        tool(scn.tools[2].name, scn.tools[2].result);
      }
      light("autonomy");
      const res = await confirmCard(scn.confirm);
      if (key === "collect") {
        receipt(scn.receipt);
        answer(scn.answerHtml);
      } else if (res === "allow") {
        receipt(scn.allowOutcome.receipt);
        answer(scn.allowOutcome.answerHtml);
      } else {
        note(scn.denyOutcome.note);
        answer(scn.denyOutcome.answerHtml);
      }
      light("receipts");
      const mem = memoryLine();
      if (mem) push(mem);
      light("models");
    }
    run.addEventListener("click", runToy);
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") runToy(); });
  }

  /* ---------------- chapter builders ---------------- */
  function buildHome(body) {
    const H = L.home.hero;
    body.appendChild(h("p", "eyebrow", H.eyebrow));
    body.appendChild(htmlEl("h1", "chapter", H.headingHtml));
    body.appendChild(h("p", "lede", H.lede));
    const ctaRow = h("div", "cta-row");
    const primary = h("a", "btn", H.primaryCta);
    primary.href = extLink(L.links.chromeWebStore, "concept_hero");
    primary.target = "_blank"; primary.rel = "noopener";
    const secondary = h("button", "btn ghost", H.secondaryCta);
    secondary.type = "button";
    secondary.addEventListener("click", () => OS.open("ecosystem"));
    ctaRow.append(primary, secondary);
    body.appendChild(ctaRow);
    body.appendChild(h("p", "fine", H.requirements));
    buildPlayground(body);
    const meta = h("div", "hero-meta");
    H.meta.forEach((m) => meta.appendChild(h("span", "chip", m)));
    body.appendChild(meta);
    body.appendChild(htmlEl("p", "fine", H.honestNoteHtml));
    buildReplay(body);
    const works = h("div", "works-strip");
    works.appendChild(h("span", "w-label", L.home.worksWith.label));
    L.home.worksWith.names.forEach((n) => works.appendChild(h("span", "chip", n)));
    body.appendChild(works);
  }

  function buildEcosystem(body) {
    const E = L.home.ecosystem;
    chapterHead(body, E.kicker, E.headingHtml, E.sub);
    const grid = h("div", "grid c2");
    const targets = ["where", "console", "beyond", "roadmap"];
    E.cards.forEach((c, i) => {
      const card = h("button", "card");
      card.type = "button";
      card.style.textAlign = "left";
      card.style.cursor = "pointer";
      card.style.font = "inherit";
      card.style.color = "inherit";
      const tag = h("span", "tag " + (c.tag === E.cards[3].tag ? "next" : "live"), c.tag);
      tag.style.marginBottom = "10px";
      card.appendChild(tag);
      card.appendChild(h("h3", null, c.heading));
      card.appendChild(h("p", null, c.body));
      card.addEventListener("click", () => OS.open(targets[i]));
      grid.appendChild(card);
    });
    body.appendChild(grid);
  }

  function buildAutonomy(body) {
    const A = L.home.autonomy;
    chapterHead(body, A.kicker, A.headingHtml, A.sub);
    const fs = h("fieldset", "dial");
    fs.appendChild(h("legend", null, A.legend));
    const opts = h("div", "dial-opts");
    const radios = [];
    A.modes.forEach((m, i) => {
      const label = h("label", "dial-opt");
      const input = h("input");
      input.type = "radio"; input.name = "vos-automode"; input.value = m.id;
      input.checked = m.id === "askfirst";
      const face = h("span", "dial-face");
      face.appendChild(h("span", "dial-pos", m.position));
      face.appendChild(h("span", null, m.name));
      label.append(input, face);
      opts.appendChild(label);
      radios.push(input);
    });
    fs.appendChild(opts);
    body.appendChild(fs);
    const hint = h("p", "mode-hint", A.modes[1].hint);
    const note = h("p", "mode-note", "");
    body.append(hint, note);
    const tasks = h("ul", "mode-tasks");
    const badgeEls = [];
    A.tasks.forEach((t) => {
      const li = h("li");
      const name = htmlEl("span", "mt-name", t.name + '<span class="mt-kind"></span>');
      $(".mt-kind", name).textContent = t.kind;
      const badge = h("span", "mt-badge ask", A.outcomeLabels.ask);
      li.append(name, badge);
      tasks.appendChild(li);
      badgeEls.push(badge);
    });
    body.appendChild(tasks);
    const facts = h("ul", "facts-list");
    A.facts.forEach((f) => facts.appendChild(h("li", null, f)));
    body.appendChild(facts);

    function applyMode(idx) {
      const m = A.modes[idx];
      hint.textContent = m.hint;
      hint.classList.toggle("warn", !!m.warn);
      note.textContent = m.note || "";
      m.outcomes.forEach((o, i) => {
        badgeEls[i].className = "mt-badge " + o;
        badgeEls[i].textContent = A.outcomeLabels[o];
      });
      window.dispatchEvent(new CustomEvent("vos-mode", { detail: { index: idx, name: m.name, hint: m.hint } }));
    }
    radios.forEach((r, i) => r.addEventListener("change", () => { if (r.checked) applyMode(i); }));
    EXPOSED.selectMode = (id) => {
      const i = A.modes.findIndex((m) => m.id === id);
      if (i < 0) return;
      radios[i].checked = true;
      applyMode(i);
    };
    applyMode(1);
  }

  function buildModels(body) {
    const M = L.home.models;
    chapterHead(body, M.kicker, M.headingHtml, "");
    const fs = h("fieldset", "dial");
    fs.appendChild(h("legend", null, M.legend));
    const opts = h("div", "dial-opts");
    const radios = [];
    M.endpoints.forEach((e) => {
      const label = h("label", "dial-opt");
      const input = h("input");
      input.type = "radio"; input.name = "vos-endpoint"; input.value = e.id;
      input.checked = e.id === "ollama";
      const face = h("span", "dial-face", e.label);
      label.append(input, face);
      opts.appendChild(label);
      radios.push(input);
    });
    fs.appendChild(opts);
    body.appendChild(fs);

    const box = h("div", "flow-box");
    box.appendChild(h("p", "flow-group-label", M.flowLabels.yourNetwork));
    const inner = h("div");
    inner.appendChild(h("p", "flow-group-label", M.flowLabels.yourComputer));
    const row = h("div", "flow-row");
    const chromeNode = h("div", "flow-node");
    chromeNode.append(h("b", null, M.flowLabels.chromeExtension), h("small", null, M.flowLabels.chromeExtensionSub));
    const helperNode = h("div", "flow-node");
    helperNode.append(h("b", null, M.flowLabels.helper), h("small", null, M.flowLabels.helperSub));
    const epNode = h("div", "flow-node flow-endpoint");
    row.append(chromeNode, h("span", "flow-arrow", "→"), helperNode, h("span", "flow-arrow", "→"), epNode);
    inner.appendChild(row);
    const cross = h("p", "flow-cross", "");
    const line = h("p", "flow-line", "");
    box.append(inner, cross, line);
    body.appendChild(box);
    body.appendChild(h("p", "fine", M.fine));
    const facts = h("ul", "facts-list");
    M.facts.forEach((f) => facts.appendChild(h("li", null, f)));
    body.appendChild(facts);

    function applyEndpoint(id) {
      const e = M.endpoints.find((x) => x.id === id) || M.endpoints[0];
      epNode.className = "flow-node flow-endpoint lane-" + e.scope;
      epNode.innerHTML = "";
      epNode.append(h("b", null, e.name), h("small", null, e.sub));
      cross.textContent = e.crossing || "";
      line.textContent = e.line;
      window.dispatchEvent(new CustomEvent("vos-endpoint", { detail: e }));
    }
    radios.forEach((r) => r.addEventListener("change", () => { if (r.checked) applyEndpoint(r.value); }));
    EXPOSED.selectEndpoint = (id) => {
      const r = radios.find((x) => x.value === id);
      if (r) { r.checked = true; applyEndpoint(id); }
    };
    applyEndpoint("ollama");
  }

  function buildWhere(body) {
    const W = L.home.where;
    chapterHead(body, W.kicker, W.headingHtml, W.sub);
    W.copy.forEach((p) => body.appendChild(h("p", "sub", p)));
    const tabsRow = h("div", "replay-tabs");
    tabsRow.setAttribute("role", "tablist");
    tabsRow.setAttribute("aria-label", W.ariaLabel);
    const panels = {};
    const btns = [];
    W.tabs.forEach((tab, i) => {
      const b = h("button", "replay-tab", tab.label);
      b.type = "button";
      b.setAttribute("role", "tab");
      b.setAttribute("aria-selected", i === 0 ? "true" : "false");
      b.addEventListener("click", () => select(tab.id));
      tabsRow.appendChild(b);
      btns.push(b);
    });
    body.appendChild(tabsRow);
    W.tabs.forEach((tab, i) => {
      const panel = h("div", "sugg-list");
      panel.style.marginTop = "14px";
      panel.hidden = i !== 0;
      W.panels[tab.id].forEach((s) => {
        const d = h("div", "sugg");
        d.append(h("b", null, s.title), h("span", null, s.body));
        panel.appendChild(d);
      });
      body.appendChild(panel);
      panels[tab.id] = panel;
    });
    function select(id) {
      btns.forEach((b, i) => b.setAttribute("aria-selected", W.tabs[i].id === id ? "true" : "false"));
      Object.entries(panels).forEach(([k, p]) => { p.hidden = k !== id; });
    }
  }

  function buildBeyond(body) {
    const B = L.home.beyond;
    chapterHead(body, B.kicker, B.headingHtml, B.body);
    const flex = h("div", "beyond-flex");
    const term = h("div", "term-card");
    term.appendChild(h("div", null, B.terminal.command));
    const out = h("ul", "t-out");
    B.terminal.output.forEach((o) => {
      const isDir = typeof o === "object";
      out.appendChild(h("li", isDir && o.isDirectory ? "t-dir" : null, isDir ? o.text : o));
    });
    term.appendChild(out);
    const form = h("div", "card form-card");
    form.appendChild(h("h3", null, B.form.heading));
    B.form.fields.forEach((f) => {
      const wrapF = h("div", "pm-field");
      wrapF.appendChild(h("label", null, f.label));
      wrapF.appendChild(h("div", "pm-input filled", f.value));
      form.appendChild(wrapF);
    });
    flex.append(term, h("div", "beyond-arrow", "→"), form);
    body.appendChild(flex);
    const note = h("p", "sub");
    note.style.marginTop = "16px";
    note.textContent = B.note;
    body.appendChild(note);
  }

  function buildJobs(body) {
    const J = L.home.jobs;
    chapterHead(body, J.kicker, J.headingHtml, "");
    const grid = h("div", "grid c2");
    const targets = ["beyond", "where", "home", "beyond", "beyond", "receipts", "console", "console"];
    J.cards.forEach((c, i) => {
      const card = h("button", "card job-card");
      card.type = "button"; card.style.textAlign = "left"; card.style.cursor = "pointer"; card.style.font = "inherit"; card.style.color = "inherit";
      card.appendChild(h("p", "job-prompt", c.prompt));
      const tools = h("div", "job-tools");
      c.tools.forEach((t) => tools.appendChild(h("span", "chip", t)));
      const mode = h("span", "chip job-mode" + (c.mode === "Ask first" ? " warn" : c.mode === "Read only" ? " ok" : ""), c.mode);
      card.append(tools, mode);
      card.addEventListener("click", () => OS.open(targets[i] || "home"));
      grid.appendChild(card);
    });
    body.appendChild(grid);
    body.appendChild(h("p", "fine", J.foot));
  }

  function buildReceipts(body) {
    const R = L.home.receipts;
    chapterHead(body, R.kicker, R.headingHtml, "");
    const A = R.audit;
    const table = h("div", "audit-table");
    const head = h("div", "audit-head");
    const headText = h("div");
    headText.append(h("span", "tag", A.kicker), h("h3", null, A.heading), h("p", "fine", A.sub));
    headText.style.marginTop = "2px";
    const right = h("div");
    right.style.marginLeft = "auto"; right.style.display = "flex"; right.style.gap = "8px"; right.style.flexWrap = "wrap";
    right.append(h("span", "chip ok", A.connected), h("span", "chip", A.export));
    head.append(headText, right);
    table.appendChild(head);
    const counts = h("div", "audit-counts");
    A.counts.forEach((c) => {
      const d = h("div", "audit-count");
      d.append(h("span", null, c.label), h("b", null, c.value));
      counts.appendChild(d);
    });
    table.appendChild(counts);
    A.rows.forEach((r) => {
      const row = h("div", "audit-row");
      const tool = h("div", "audit-tool");
      tool.append(h("b", null, r.tool), h("span", null, r.description));
      if (r.why) tool.appendChild(h("span", "why", r.why));
      const chips = h("div", "audit-chips");
      r.chips.forEach((ch, i) => chips.appendChild(h("span", "chip " + (ch === "ok" ? "ok" : ch === "FAILED" || ch === "DENY" ? "bad" : ch === "ASK" ? "warn" : ""), ch)));
      row.append(tool, chips);
      table.appendChild(row);
    });
    body.appendChild(table);
    const bullets = h("ul", "facts-list");
    R.bulletsHtml.forEach((b) => bullets.appendChild(htmlEl("li", null, b)));
    body.appendChild(bullets);
    body.appendChild(h("p", "fine", R.footnote));
  }

  function buildConsole(body) {
    const C = L.home.console;
    chapterHead(body, C.kicker, C.headingHtml, C.sub);
    const app = h("div", "console-app");
    app.setAttribute("aria-label", C.appAriaLabel);
    const side = h("div", "ca-side");
    side.appendChild(htmlEl("div", "ca-brand", "<b>Vicaro</b>"));
    C.app.sections.forEach((sec) => {
      side.appendChild(h("p", "ca-sec", sec.heading));
      sec.items.forEach((item) => {
        const b = h("button", "ca-item" + (item.active ? " on" : ""), item.label);
        b.type = "button";
        if (item.badge) b.appendChild(h("span", "ca-badge", item.badge));
        side.appendChild(b);
      });
    });
    const main = h("div", "ca-main");
    main.append(h("h3", null, C.app.heading), h("p", "ca-intro", C.app.intro));
    C.app.rows.forEach((r) => {
      const row = h("div", "ca-row");
      const info = h("div");
      info.append(h("b", null, r.title));
      info.appendChild(h("code", null, r.code));
      info.appendChild(h("span", "ca-ctx", r.context));
      const btns = h("div", "ca-btns");
      const allow = h("button", "ca-allow", C.app.allow);
      const deny = h("button", "ca-deny", C.app.deny);
      allow.type = deny.type = "button";
      allow.addEventListener("click", () => {
        row.classList.add("is-done");
        btns.innerHTML = "";
        btns.appendChild(h("span", "chip ok", L.global.status.done));
      });
      deny.addEventListener("click", () => { deny.disabled = true; deny.textContent = L.global.status.needsYou; });
      btns.append(allow, deny);
      row.append(info, btns);
      main.appendChild(row);
    });
    app.append(side, main);
    body.appendChild(app);
    const tiles = h("div", "grid c2");
    tiles.style.marginTop = "16px";
    C.tiles.forEach((t) => {
      const card = h("div", "card");
      card.append(h("h3", null, t.heading), h("p", null, t.body));
      tiles.appendChild(card);
    });
    body.appendChild(tiles);
    // Product features live here, inside the product surface — not in
    // the website's rails. Each opens its demo window.
    const hub = h("div");
    hub.style.marginTop = "20px";
    hub.appendChild(h("h3", null, L.future.heading));
    const hubRow = h("div", "cta-row");
    [
      ["capture", L.future.capture.heading],
      ["workspaces", L.future.workspaces.heading],
      ["agents", L.future.agents.heading],
      ["monitors", L.future.monitors.heading],
      ["costs", L.future.costs.heading],
      ["briefing", L.future.briefing.heading],
    ].forEach(([id, label]) => {
      const b = h("button", "btn small ghost", label);
      b.type = "button";
      b.addEventListener("click", () => OS.open(id));
      hubRow.appendChild(b);
    });
    hub.appendChild(hubRow);
    body.appendChild(hub);
  }

  function buildCompare(body) {
    const C = L.home.compare;
    chapterHead(body, C.kicker, C.heading, "");
    const wrap = h("div", "compare-wrap");
    const table = h("table", "compare");
    const thead = h("thead"); const hr = h("tr");
    hr.appendChild(h("th", null, C.featureColumnLabel));
    C.columns.forEach((col, i) => hr.appendChild(h("th", i === 0 ? "vicaro-col" : null, col)));
    thead.appendChild(hr);
    const tb = h("tbody");
    C.rows.forEach((r) => {
      const tr = h("tr");
      tr.appendChild(h("th", null, r.label));
      r.cells.forEach((cell, i) => tr.appendChild(h("td", i === 0 ? "vicaro-col" : null, cell)));
      tb.appendChild(tr);
    });
    table.append(thead, tb);
    wrap.appendChild(table);
    body.appendChild(wrap);
    body.appendChild(h("h3", null, C.strongerHeading));
    const list = h("ul", "facts-list");
    C.strongerHtml.forEach((s) => list.appendChild(htmlEl("li", null, s)));
    body.appendChild(list);
    body.appendChild(h("p", "fine", C.note));
  }

  function buildInstall(body) {
    const I = L.home.install;
    chapterHead(body, I.kicker, I.heading, I.sub);
    const grid = h("div", "grid c2");
    I.steps.forEach((step, idx) => {
      const card = h("div", "card step-card");
      card.style.marginTop = "14px";
      card.appendChild(h("span", "step-num", step.step));
      card.appendChild(h("h3", null, step.heading));
      if (idx === 2 && step.bodyHtml) card.appendChild(htmlEl("p", null, step.bodyHtml));
      else if (step.body) card.appendChild(h("p", null, step.body));
      if (idx === 0) {
        const row = h("div", "cta-row");
        const a = h("a", "btn", step.cta);
        a.href = extLink(L.links.chromeWebStore, "concept_install");
        a.target = "_blank"; a.rel = "noopener";
        row.appendChild(a);
        card.appendChild(row);
        card.appendChild(h("p", "fine", step.note));
        const det = h("details", "what");
        det.appendChild(h("summary", null, step.details.summary));
        det.appendChild(h("p", null, step.details.intro));
        const ol = h("ol");
        step.details.listHtml.forEach((it) => ol.appendChild(htmlEl("li", null, it)));
        det.appendChild(ol);
        det.appendChild(h("p", null, step.details.foot));
        card.appendChild(det);
      }
      if (idx === 1) {
        card.appendChild(h("p", "fine", step.macLabel));
        card.appendChild(codeBlock(step.macCommand));
        card.appendChild(h("p", "fine", step.windowsLabel));
        const row = h("div", "cta-row");
        const a = h("a", "btn small", step.windowsCta);
        a.href = L.links.windowsInstallerX64;
        row.appendChild(a);
        card.appendChild(row);
        card.appendChild(htmlEl("p", "fine", step.windowsArmNoteHtml));
        card.appendChild(codeBlock(step.windowsCommand));
        step.notesHtml.forEach((n) => card.appendChild(htmlEl("p", "fine", n)));
        const det = h("details", "what");
        det.appendChild(h("summary", null, step.details.summary));
        const ul = h("ul");
        step.details.listHtml.forEach((it) => ul.appendChild(htmlEl("li", null, it)));
        det.appendChild(ul);
        det.appendChild(h("p", "fine", step.details.previewLabel));
        det.appendChild(codeBlock(step.details.dryRunCommand));
        det.appendChild(htmlEl("p", "fine", step.details.scriptLinksHtml));
        card.appendChild(det);
      }
      if (idx === 2) card.appendChild(h("p", "fine", step.note));
      grid.appendChild(card);
    });
    body.appendChild(grid);
    body.appendChild(htmlEl("p", "fine", I.helpLineHtml));
  }

  function buildSafety(body) {
    const S = L.home.safety;
    body.appendChild(h("span", "tag live", S.badge));
    body.appendChild(htmlEl("h2", "chapter", S.headingHtml));
    body.appendChild(h("p", "sub", S.body));
    const list = h("ul", "facts-list");
    S.list.forEach((it) => list.appendChild(h("li", null, it)));
    body.appendChild(list);
    const card = h("div", "vp-confirm");
    card.style.maxWidth = "460px";
    card.style.marginTop = "18px";
    const head = htmlEl("div", "vp-c-head", S.card.title);
    head.appendChild(h("span", "vp-c-risk", S.card.risk));
    card.appendChild(head);
    card.appendChild(h("code", "vp-c-cmd", S.card.command));
    card.appendChild(h("p", "vp-c-target", S.card.target));
    card.appendChild(h("p", "vp-c-note", S.card.note));
    const status = h("span", "vp-status need", S.card.status);
    const acts = h("div", "vp-c-actions");
    const allow = h("button", "vp-allow", S.card.allow);
    const deny = h("button", "vp-deny", S.card.deny);
    allow.type = deny.type = "button";
    const settle = (ok) => {
      status.className = "vp-status" + (ok ? "" : " need");
      status.textContent = ok ? L.global.status.done : S.card.status;
      allow.disabled = deny.disabled = true;
      acts.appendChild(status);
    };
    allow.addEventListener("click", () => settle(true));
    deny.addEventListener("click", () => settle(false));
    acts.append(allow, deny);
    card.appendChild(acts);
    card.appendChild(h("p", "fine", S.card.caption));
    body.appendChild(card);
  }

  /* ---------------- FAQ ---------------- */
  function buildFaq(body) {
    const F = L.home.faq;
    chapterHead(body, F.kicker, F.headingHtml, F.sub);
    const layout = h("div", "faq-layout");
    const side = h("div");
    const chipsRow = h("div", "faq-chips");
    chipsRow.setAttribute("role", "group");
    chipsRow.setAttribute("aria-label", F.chipsAriaLabel);
    let topic = "all";
    F.chips.forEach((c) => {
      const b = h("button", "faq-chip", c.label);
      b.type = "button";
      b.dataset.topic = c.id;
      b.setAttribute("aria-pressed", c.id === "all" ? "true" : "false");
      b.addEventListener("click", () => {
        topic = c.id;
        $$(".faq-chip", chipsRow).forEach((x) => x.setAttribute("aria-pressed", x === b ? "true" : "false"));
        renderSuggestions();
      });
      chipsRow.appendChild(b);
    });
    side.appendChild(chipsRow);
    const searchRow = h("div", "fq-search");
    const input = h("input");
    input.type = "text";
    input.id = "fq-input";
    input.placeholder = F.panel.inputPlaceholder;
    input.setAttribute("aria-label", F.panel.inputPlaceholder);
    input.autocomplete = "off";
    const send = h("button", "btn small", F.panel.askLabel);
    send.type = "button";
    send.setAttribute("aria-label", F.panel.askLabel);
    searchRow.append(input, send);
    side.appendChild(searchRow);
    const suggList = h("div", "sugg-list");
    side.appendChild(suggList);
    const still = h("div");
    still.style.marginTop = "16px";
    still.appendChild(h("h3", null, F.stillHave.heading));
    const srow = h("div", "cta-row");
    const em = h("a", "btn small", F.stillHave.emailCta);
    em.href = L.links.email;
    const sup = h("a", "btn small ghost", F.stillHave.supportCta);
    sup.href = "../support.html";
    srow.append(em, sup);
    still.appendChild(srow);
    side.appendChild(still);

    const thread = h("div", "fq-thread");
    thread.setAttribute("aria-live", "polite");
    layout.append(side, thread);
    body.appendChild(layout);
    const toggle = h("p", "fine", F.listToggle);
    body.appendChild(toggle);
    EXPOSED.focusFaqSearch = () => { input.focus(); };

    const byId = {};
    F.items.forEach((it) => { byId[it.id] = it; });
    const asked = new Set();

    function matches(it) {
      if (topic !== "all" && it.topic !== topic) return false;
      const q = input.value.trim().toLowerCase();
      if (!q) return true;
      return it.question.toLowerCase().includes(q) || strip(it.answerHtml).toLowerCase().includes(q);
    }
    function renderSuggestions() {
      suggList.innerHTML = "";
      F.items.filter(matches).forEach((it) => {
        const b = h("button", "sugg");
        b.type = "button";
        b.append(h("b", null, it.question), h("span", null, F.topicsJs[it.topic] || it.topic));
        b.addEventListener("click", () => ask(it.id));
        suggList.appendChild(b);
      });
    }
    input.addEventListener("input", renderSuggestions);
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") submitSearch(); });
    send.addEventListener("click", submitSearch);
    function submitSearch() {
      const q = input.value.trim();
      if (!q) return;
      const hit = F.items.find((it) => it.question.toLowerCase().includes(q.toLowerCase()));
      if (hit) ask(hit.id);
      else {
        thread.appendChild(userBubble(q));
        const ans = h("div", "vp-answer");
        ans.appendChild(h("p", null, F.panel.noMatch.text));
        const acts = h("div", "cta-row");
        const em = h("a", "btn small", F.panel.noMatch.emailCta);
        em.href = L.links.email + "?subject=" + encodeURIComponent(F.panel.noMatch.mailSubjectPrefix + q);
        const sup = h("a", "btn small ghost", F.panel.noMatch.supportCta);
        sup.href = "../support.html";
        acts.append(em, sup);
        ans.appendChild(acts);
        thread.appendChild(ans);
        scrollThread();
      }
      input.value = "";
      renderSuggestions();
    }
    function userBubble(text) {
      const u = h("div", "vp-user");
      u.appendChild(h("p", null, text));
      return u;
    }
    function scrollThread() {
      const last = thread.lastElementChild;
      if (last) last.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "nearest" });
    }

    function compatWidget() {
      const W = F.widgets.compat;
      const wrap = h("div", "fq-widget");
      wrap.appendChild(h("p", "flow-group-label", W.label));
      const rows = [];
      const ua = navigator.userAgent;
      if (/Android|iPhone|iPad|iPod/.test(ua)) rows.push(["bad", W.resultRows.mobileBad]);
      else if (/Mac/.test(ua)) rows.push(["warn", W.resultRows.macOsWarn]);
      else if (/Win/.test(ua)) rows.push(["ok", W.resultRows.windowsOk]);
      else if (/Linux/.test(ua)) rows.push(["ok", W.resultRows.linuxOk]);
      else rows.push(["warn", W.resultRows.unknownOsWarn]);
      const cm = ua.match(/Chrome\/([\d.]+)/);
      if (cm) {
        const major = parseInt(cm[1], 10);
        rows.push(major >= 116 ? ["ok", tmpl(W.resultRows.chromeOk, { version: cm[1] })]
          : ["bad", tmpl(W.resultRows.chromeTooOld, { version: cm[1] })]);
      } else rows.push(["bad", W.resultRows.needsChromeBad]);
      rows.push(["warn", W.resultRows.archWarnAll]);
      rows.forEach(([kind, msg]) => {
        const r = h("div", "fq-row");
        r.appendChild(h("span", "fq-ic " + kind, kind === "ok" ? "✓" : kind === "warn" ? "!" : "✕"));
        r.appendChild(h("span", null, msg));
        wrap.appendChild(r);
      });
      const hasBad = rows.some((r) => r[0] === "bad");
      const hasWarn = rows.some((r) => r[0] === "warn");
      const verdict = !hasBad && !hasWarn ? W.verdicts.ok : hasBad ? W.verdicts.bad : W.verdicts.warn;
      wrap.appendChild(h("p", null, verdict));
      wrap.lastElementChild.style.fontWeight = "800";
      if (!hasBad && !hasWarn) {
        const a = h("a", "btn small", W.ctas.addToChrome);
        a.href = extLink(L.links.chromeWebStore, "concept_faq");
        a.target = "_blank"; a.rel = "noopener";
        wrap.appendChild(a);
      } else if (hasBad) {
        const a = h("a", "btn small", W.ctas.followReleases);
        a.href = L.links.githubReleasesLatest;
        wrap.appendChild(a);
      }
      return wrap;
    }

    function pickerWidget() {
      const P = F.widgets.modelPicker;
      const wrap = h("div", "fq-widget");
      const state = [null, null, null];
      const result = h("div");
      result.hidden = true;
      P.questions.forEach((q, qi) => {
        const row = h("div", "fq-q");
        row.appendChild(h("span", null, q));
        const yn = h("span", "fq-yn");
        [P.yes, P.no].forEach((label, vi) => {
          const b = h("button", null, label);
          b.type = "button";
          b.setAttribute("aria-pressed", "false");
          b.addEventListener("click", () => {
            const v = vi === 0;
            state[qi] = state[qi] === v ? null : v;
            $$("button", yn).forEach((x, xi) => x.setAttribute("aria-pressed", String(state[qi] === (xi === 0))));
            update();
          });
          yn.appendChild(b);
        });
        row.appendChild(yn);
        wrap.appendChild(row);
      });
      function update() {
        const [q1, q2, q3] = state;
        if (q1 === null) { result.hidden = true; result.innerHTML = ""; return; }
        let text; let target = "ollama";
        if (q1) text = P.results.local;
        else if (q3) { text = P.results.hosted; target = "openai"; }
        else text = P.results.either;
        if (q2 === true) text += P.results.visionYesSuffix;
        else if (q2 === false) text += P.results.visionNoSuffix;
        text += P.results.contextSuffix;
        result.innerHTML = "";
        result.appendChild(h("p", null, text));
        const btn = h("button", "btn small", P.showDataPathCta);
        btn.type = "button";
        btn.addEventListener("click", () => {
          OS.open("models");
          setTimeout(() => { if (EXPOSED.selectEndpoint) EXPOSED.selectEndpoint(target); }, 30);
        });
        result.appendChild(btn);
        result.hidden = false;
      }
      wrap.appendChild(result);
      return wrap;
    }

    function actionWidget(defs) {
      const wrap = h("div", "fq-widget");
      const row = h("div", "cta-row");
      defs.forEach(([label, winId, apply]) => {
        const b = h("button", "btn small", label);
        b.type = "button";
        b.addEventListener("click", () => {
          OS.open(winId);
          setTimeout(apply, 30);
        });
        row.appendChild(b);
      });
      wrap.appendChild(row);
      return wrap;
    }

    function widgetFor(id) {
      if (id === "faq-compat") return compatWidget();
      if (id === "faq-model") return pickerWidget();
      if (id === "faq-safe") return actionWidget([[F.widgets.actions.showInAutonomyDial, "autonomy", () => EXPOSED.selectMode && EXPOSED.selectMode("readonly")]]);
      if (id === "faq-servers") return actionWidget([
        [F.widgets.actions.showDataPathLocal, "models", () => EXPOSED.selectEndpoint && EXPOSED.selectEndpoint("ollama")],
        [F.widgets.actions.showDataPathHosted, "models", () => EXPOSED.selectEndpoint && EXPOSED.selectEndpoint("openai")],
      ]);
      return null;
    }

    function ask(id) {
      const it = byId[id];
      if (!it) return;
      asked.add(id);
      thread.appendChild(userBubble(it.question));
      thread.appendChild(htmlEl("p", "vp-label", "<b>VICARO</b> · NOW"));
      const ans = h("div", "vp-answer");
      ans.appendChild(htmlEl("p", null, it.answerHtml));
      const w = widgetFor(id);
      if (w) ans.appendChild(w);
      if (it.sources && it.sources.length) {
        const src = h("p", "fq-sources", F.panel.sourcesLabel + " ");
        it.sources.forEach((s) => {
          const a = h("a", null, s.label);
          a.href = s.href.startsWith("#") ? s.href : "../" + s.href.replace(/^\//, "");
          if (s.href.endsWith(".html") || s.href.includes(".html#")) a.href = "../" + s.href;
          src.appendChild(a);
          src.appendChild(document.createTextNode(" "));
        });
        ans.appendChild(src);
      }
      const acts = h("div", "cta-row");
      const copy = h("button", "btn small ghost", F.panel.copyLink);
      copy.type = "button";
      copy.addEventListener("click", async () => {
        try { await navigator.clipboard.writeText(location.href.split("#")[0] + "#" + id); } catch { /* noop */ }
        copy.textContent = F.panel.copied;
        setTimeout(() => { copy.textContent = F.panel.copyLink; }, 1600);
      });
      acts.appendChild(copy);
      ans.appendChild(acts);
      const rel = F.items.filter((x) => x.topic === it.topic && x.id !== it.id && !asked.has(x.id)).slice(0, 3);
      if (rel.length) {
        ans.appendChild(h("p", "flow-group-label", F.panel.relatedLabel));
        const relRow = h("div", "fq-rels");
        rel.forEach((r) => {
          const b = h("button", "fq-rel", r.question);
          b.type = "button";
          b.addEventListener("click", () => ask(r.id));
          relRow.appendChild(b);
        });
        ans.appendChild(relRow);
      }
      thread.appendChild(ans);
      scrollThread();
    }

    const homeQ = h("div");
    homeQ.appendChild(h("p", null, F.panel.homeQuestion));
    homeQ.firstElementChild.style.fontWeight = "800";
    homeQ.firstElementChild.style.fontSize = "18px";
    thread.appendChild(homeQ);
    renderSuggestions();
  }

  /* ---------------- uninstall / auth ---------------- */
  function buildUninstall(body) {
    const U = L.uninstall;
    body.appendChild(h("p", "eyebrow", U.hero.eyebrow));
    body.appendChild(h("h1", "chapter", U.hero.heading));
    body.appendChild(h("p", "lede", U.hero.lede));
    tocStrip(body, U.toc);
    const intro = h("div", "summary-card");
    intro.dataset.anchor = "feedback";
    intro.appendChild(htmlEl("p", null, U.feedbackIntroHtml));
    body.appendChild(intro);
    body.appendChild(h("h2", null, U.reasonsHeading));
    const list = h("ul", "facts-list");
    U.reasons.forEach((r) => {
      const li = h("li");
      const a = h("a", null, r.title);
      a.href = r.href;
      a.target = "_blank"; a.rel = "noopener";
      a.style.fontWeight = "800";
      li.appendChild(a);
      li.appendChild(document.createTextNode(" — "));
      li.appendChild(htmlEl("span", null, r.descriptionHtml));
      list.appendChild(li);
    });
    body.appendChild(list);
    const clean = h("section");
    clean.dataset.anchor = "cleanup";
    clean.appendChild(h("h2", null, U.cleanup.heading));
    clean.appendChild(htmlEl("p", null, U.cleanup.bodyHtml));
    const re = h("section");
    re.dataset.anchor = "reinstall";
    re.appendChild(h("h2", null, U.reinstall.heading));
    re.appendChild(h("p", null, U.reinstall.body));
    const btn = h("a", "btn", U.reinstall.cta);
    btn.href = extLink(L.links.chromeWebStore, "concept_uninstall");
    btn.target = "_blank"; btn.rel = "noopener";
    re.appendChild(btn);
    body.append(clean, re);
  }

  function buildAuth(body) {
    const A = L.auth;
    const card = h("div", "card auth-card");
    card.appendChild(h("h1", "chapter", A.default.title));
    card.appendChild(h("p", "sub", A.default.sub));
    const google = h("button", "btn ghost", A.default.googleCta);
    google.type = "button";
    google.style.width = "100%";
    google.addEventListener("click", () => window.open("../auth/index.html", "_blank"));
    card.appendChild(google);
    const div = h("div", "divider", A.default.divider);
    card.appendChild(div);
    const form = h("form");
    form.appendChild(h("label", null, A.default.emailLabel));
    const input = h("input");
    input.type = "email"; input.required = true;
    input.placeholder = A.default.emailPlaceholder;
    input.autocomplete = "email";
    const emailBtn = h("button", "btn", A.default.emailCta);
    emailBtn.type = "submit";
    form.append(input, emailBtn);
    card.appendChild(form);
    const notice = h("div", "notice");
    notice.hidden = true;
    notice.setAttribute("role", "status");
    const setNotice = (text, kind) => {
      notice.hidden = !text;
      notice.textContent = text || "";
      notice.className = "notice" + (kind ? " " + kind : "");
    };
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const email = input.value.trim();
      if (!email) return;
      emailBtn.disabled = true;
      emailBtn.textContent = A.default.emailCtaSending;
      setTimeout(() => {
        emailBtn.disabled = false;
        emailBtn.textContent = A.default.emailCtaResend;
        setNotice(tmpl(A.messages.linkSentTo, { email }), "ok");
      }, reduceMotion ? 0 : 700);
    });
    card.appendChild(notice);
    card.appendChild(htmlEl("p", "fine", A.default.footHtml));
    body.appendChild(card);
  }

  /* ---------------- command-center (future) builders ---------------- */
  function statusTag(text, cls) {
    const t = h("span", "tag " + (cls || "next"), text);
    t.style.marginBottom = "14px";
    return t;
  }

  function buildCapture(body) {
    const C = L.future.capture;
    chapterHead(body, L.future.heading, C.heading, C.sub);
    body.appendChild(statusTag(L.future.statusNextRelease, "live"));
    const form = h("div", "card");
    form.appendChild(h("h3", null, C.inputLabel));
    const input = h("textarea", "cap-input");
    input.placeholder = C.inputPlaceholder;
    input.setAttribute("aria-label", C.inputLabel);
    form.appendChild(input);
    const row = h("div", "cta-row");
    const btn = h("button", "btn small", C.captureCta);
    btn.type = "button";
    row.appendChild(btn);
    form.appendChild(row);
    body.appendChild(form);

    body.appendChild(h("h3", null, C.samplesHeading));
    const samples = h("div", "sugg-list");
    samples.style.marginBottom = "20px";
    body.appendChild(samples);

    body.appendChild(h("h3", null, C.triageHeading));
    const drafts = h("div");
    drafts.style.display = "grid"; drafts.style.gap = "10px";
    body.appendChild(drafts);

    body.appendChild(h("h3", null, C.capturedHeading));
    const capturedList = h("ul", "facts-list");
    const emptyNote = h("p", "fine", C.emptyCaptured);
    body.append(capturedList, emptyNote);

    function classify(text) {
      const t = text.toLowerCase();
      if (/(remind|calendar|meeting|schedule|book|flight)/.test(t)) return "calendar";
      if (/(remember|preference|note that)/.test(t)) return "memory";
      if (/(project|launch|plan)/.test(t)) return "project";
      return "task";
    }
    function doCapture(text, kind) {
      const type = classify(text);
      const card = h("div", "card draft-card");
      const content = h("div");
      content.appendChild(h("p", null, text));
      const badges = h("div", "draft-badges");
      badges.appendChild(h("span", "chip warn", C.types[type]));
      badges.appendChild(h("span", "chip", wsName(WS.current)));
      if (kind) badges.appendChild(h("span", "chip", kind));
      content.appendChild(badges);
      const confirm = h("button", "btn small", C.confirmCta);
      confirm.type = "button";
      confirm.addEventListener("click", () => {
        card.remove();
        emptyNote.style.display = "none";
        const li = h("li");
        li.appendChild(document.createTextNode(text + " "));
        li.appendChild(h("span", "chip ok", L.global.status.done));
        capturedList.prepend(li);
      });
      card.append(content, confirm);
      drafts.prepend(card);
      card.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "nearest" });
    }
    btn.addEventListener("click", () => {
      const text = input.value.trim();
      if (!text) { input.focus(); return; }
      doCapture(text, null);
      input.value = "";
    });
    C.samples.forEach((s) => {
      const b = h("button", "sugg");
      b.type = "button";
      b.append(h("b", null, s.title), h("span", null, s.kind));
      b.addEventListener("click", () => doCapture(s.body, s.kind));
      samples.appendChild(b);
    });
  }

  function buildWorkspaces(body) {
    const W = L.future.workspaces;
    chapterHead(body, W.list[0].kind, W.heading, W.sub);
    body.appendChild(statusTag(L.future.statusNextRelease, "live"));
    const grid = h("div", "grid c2");
    const buttons = {};
    W.list.forEach((w) => {
      const card = h("div", "card");
      card.appendChild(h("span", "tag" + (w.id === "executive" ? " live" : " next"), w.kind));
      card.appendChild(h("h3", null, w.name));
      card.appendChild(h("p", null, w.description));
      card.appendChild(h("p", "fine", w.privacyLine + " · " + w.mountsLine));
      const btn = h("button", "btn small ghost", W.activateCta);
      btn.type = "button";
      btn.dataset.ws = w.id;
      btn.addEventListener("click", () => switchWorkspace(w.id));
      btn.style.marginTop = "10px";
      card.appendChild(btn);
      buttons[w.id] = btn;
      grid.appendChild(card);
    });
    body.appendChild(grid);
    function syncButtons() {
      Object.entries(buttons).forEach(([id, btn]) => {
        const on = id === WS.current;
        btn.disabled = on;
        btn.textContent = on ? W.activeLabel : W.activateCta;
        btn.className = "btn small" + (on ? "" : " ghost");
      });
    }
    window.addEventListener("vos-workspace", syncButtons);
    syncButtons();

    const mem = h("div", "card");
    mem.style.marginTop = "18px";
    mem.appendChild(h("h3", null, W.memoryHeading));
    mem.appendChild(h("p", null, W.memorySub));
    const row = h("div", "fq-search");
    row.style.marginTop = "12px";
    const input = h("input");
    input.type = "text";
    input.placeholder = W.recallPlaceholder;
    input.setAttribute("aria-label", W.recallPlaceholder);
    const recallBtn = h("button", "btn small", W.recallCta);
    recallBtn.type = "button";
    row.append(input, recallBtn);
    mem.appendChild(row);
    const results = h("ul", "facts-list");
    mem.appendChild(results);
    body.appendChild(mem);
    function recall() {
      const q = input.value.trim().toLowerCase();
      const pool = W.memoryFacts.filter((f) =>
        WS.current === "executive" ? !f.strictIsolation : f.workspaceId === WS.current);
      let hits = pool;
      if (q) {
        const words = q.split(/\s+/).filter((w) => w.length > 2);
        hits = pool.filter((f) => words.some((w) => f.fact.toLowerCase().includes(w)));
        if (!hits.length) hits = pool.slice(0, 2);
      } else hits = pool.slice(0, 2);
      results.innerHTML = "";
      hits.forEach((f) => {
        const li = h("li");
        li.appendChild(document.createTextNode(f.fact + " "));
        li.appendChild(h("span", "chip", wsName(f.workspaceId)));
        results.appendChild(li);
      });
    }
    recallBtn.addEventListener("click", recall);
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") recall(); });
    window.addEventListener("vos-workspace", recall);
    recall();
  }

  function buildAgents(body) {
    const A = L.future.agents;
    chapterHead(body, L.future.heading, A.heading, A.sub);
    body.appendChild(statusTag(L.future.statusRoadmap));
    const chief = h("div", "card org-chief");
    chief.append(h("h3", null, A.chief.name), h("p", null, A.chief.description));
    body.appendChild(chief);
    const row = h("div", "org-row");
    A.departments.forEach((d) => {
      const card = h("div", "card org-dept");
      card.appendChild(h("h3", null, d.name));
      const lead = h("p", "lead", d.lead.name);
      card.appendChild(lead);
      card.appendChild(h("p", null, d.lead.description));
      d.workers.forEach((w) => {
        const worker = h("div", "org-worker");
        worker.append(h("b", null, w.name), h("span", null, w.description));
        card.appendChild(worker);
      });
      row.appendChild(card);
    });
    body.appendChild(row);
    const qa = h("div", "callout");
    qa.textContent = A.qaLine;
    body.appendChild(qa);
  }

  function buildMonitors(body) {
    const M = L.future.monitors;
    chapterHead(body, L.future.heading, M.heading, M.sub);
    body.appendChild(statusTag(L.future.statusRoadmap));
    let shadow = true;
    const logs = [];
    const toggle = h("button", "chip warn", M.shadowLabel);
    toggle.type = "button";
    toggle.setAttribute("aria-pressed", "true");
    const switchRow = h("div", "switch-row");
    switchRow.appendChild(toggle);
    body.appendChild(switchRow);
    const grid = h("div", "grid c2");
    M.items.forEach((it) => {
      const card = h("div", "card");
      card.appendChild(h("h3", null, it.name));
      card.appendChild(h("span", "chip", it.source));
      card.appendChild(h("p", null, it.description));
      const log = h("div", "monitor-log", it.shadowLog);
      card.appendChild(log);
      logs.push({ log, item: it });
      grid.appendChild(card);
    });
    body.appendChild(grid);
    body.appendChild(h("p", "fine", M.liveNote));
    toggle.addEventListener("click", () => {
      shadow = !shadow;
      toggle.setAttribute("aria-pressed", String(shadow));
      toggle.className = "chip" + (shadow ? " warn" : "");
      logs.forEach(({ log, item }) => { log.textContent = shadow ? item.shadowLog : M.liveNote; });
    });
  }

  function buildCosts(body) {
    const C = L.future.costs;
    chapterHead(body, L.future.heading, C.heading, C.sub);
    body.appendChild(statusTag(L.future.statusRoadmap));
    const card = h("div", "card");
    card.appendChild(h("h3", null, C.ledgerHeading));
    C.ledger.forEach((row) => {
      const line = h("div");
      line.style.display = "flex"; line.style.justifyContent = "space-between"; line.style.gap = "12px";
      line.append(h("span", null, row.label), h("span", "mono", row.amount));
      const track = h("div", "cost-bar-track");
      const fill = h("div", "cost-bar-fill");
      fill.style.width = row.pct + "%";
      track.appendChild(fill);
      card.append(line, track);
    });
    body.appendChild(card);
    const used = C.ledger.reduce((sum, r) => sum + parseFloat(String(r.amount).replace(/[^0-9.]/g, "") || "0"), 0);
    const capCard = h("div", "card");
    capCard.style.marginTop = "16px";
    const capRow = h("div");
    capRow.style.display = "flex"; capRow.style.alignItems = "center"; capRow.style.gap = "12px"; capRow.style.flexWrap = "wrap";
    const capLabel = h("b", null, C.capLabel);
    const capVal = h("span", "chip warn", "$50");
    const badge = h("span", "chip", C.anomalyBadge);
    capRow.append(capLabel, capVal, badge);
    const range = h("input");
    range.type = "range"; range.min = "10"; range.max = "100"; range.step = "5"; range.value = "50";
    range.setAttribute("aria-label", C.capLabel);
    range.style.width = "100%";
    const status = h("p", null, "");
    status.style.fontWeight = "700";
    capCard.append(capRow, range, status);
    body.appendChild(capCard);
    function update() {
      const cap = +range.value;
      capVal.textContent = "$" + cap;
      const pct = (used / cap) * 100;
      status.textContent = pct >= 100 ? C.overLine : pct > 80 ? C.nearLine : C.withinLine;
    }
    range.addEventListener("input", update);
    update();
  }

  function buildBriefing(body) {
    const B = L.future.briefing;
    chapterHead(body, L.future.heading, B.heading, B.sub);
    body.appendChild(statusTag(L.future.statusRoadmap));
    const card = h("div", "card briefing-card");
    const date = B.todayLabel + " · " + new Date().toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" });
    card.appendChild(h("p", "flow-group-label", date));
    card.appendChild(h("h3", null, B.prioritiesHeading));
    const pri = h("ul", "facts-list");
    B.priorities.forEach((p) => pri.appendChild(h("li", null, p)));
    card.appendChild(pri);
    card.appendChild(h("h3", null, B.risksHeading));
    const risks = h("ul", "facts-list");
    B.risks.forEach((r) => risks.appendChild(h("li", null, r)));
    card.appendChild(risks);
    const appr = h("div");
    appr.style.display = "flex"; appr.style.alignItems = "center"; appr.style.gap = "12px"; appr.style.flexWrap = "wrap";
    appr.appendChild(h("p", null, B.approvalsLine));
    const apprBtn = h("button", "btn small", B.approvalsCta);
    apprBtn.type = "button";
    apprBtn.addEventListener("click", () => OS.open("console"));
    appr.appendChild(apprBtn);
    card.appendChild(appr);
    card.appendChild(h("h3", null, B.nextStepsHeading));
    const steps = h("ul", "facts-list");
    B.nextSteps.forEach((s) => steps.appendChild(h("li", null, s)));
    card.appendChild(steps);
    body.appendChild(card);
  }

  function buildRoadmap(body) {
    const R = L.future.roadmap;
    chapterHead(body, L.future.heading, R.heading, R.sub);
    body.appendChild(statusTag(L.future.statusRoadmap));
    const grid = h("div", "grid c2");
    R.phases.forEach((p) => {
      const card = h(p.windowId ? "button" : "div", "card phase-card");
      if (p.windowId) card.type = "button";
      card.appendChild(h("span", "phase-tag", p.phase));
      card.appendChild(h("h3", null, p.title));
      card.appendChild(h("p", null, p.body));
      card.appendChild(h("span", "tag next", L.future.statusRoadmap));
      if (p.windowId) card.addEventListener("click", () => OS.open(p.windowId));
      grid.appendChild(card);
    });
    body.appendChild(grid);
    body.appendChild(h("h3", null, R.surfacesHeading));
    const sgrid = h("div", "grid c2");
    R.surfaces.forEach((s) => {
      const card = h("div", "card");
      card.appendChild(h("h3", null, s.name));
      card.appendChild(h("span", "chip", s.status));
      card.appendChild(h("p", null, s.body));
      sgrid.appendChild(card);
    });
    body.appendChild(sgrid);
    const note = h("p", "fine");
    note.style.marginTop = "16px";
    note.textContent = L.future.note;
    body.appendChild(note);
  }

  /* ---------------- file registry + windows ---------------- */
  function windowDefs() {
    const home = L.home;
    return [
      { id: "home", file: "home.mdx", ext: "MDX", title: strip(home.hero.headingHtml), w: 720, h: 660, x: (el) => { el.style.left = "114px"; }, y: (el) => { el.style.top = "16px"; }, defaultOpen: true, build: buildHome },
      { id: "machine", file: "local-machine.mdx", ext: "MDX", title: L.home.models.flowLabels.helper, w: 460, h: 620, x: (el, d) => { el.style.left = Math.max(0, d.width - 562) + "px"; }, y: (el) => { el.style.top = "16px"; }, build: buildMachine },
      { id: "ecosystem", file: "ecosystem.mdx", ext: "MDX", title: strip(home.ecosystem.headingHtml), w: 720, h: 540, build: buildEcosystem },
      { id: "autonomy", file: "autonomy.mdx", ext: "MDX", title: strip(home.autonomy.headingHtml), w: 720, h: 600, build: buildAutonomy },
      { id: "models", file: "models.mdx", ext: "MDX", title: strip(home.models.headingHtml), w: 720, h: 620, build: buildModels },
      { id: "where", file: "where.mdx", ext: "MDX", title: strip(home.where.headingHtml), w: 720, h: 600, build: buildWhere },
      { id: "beyond", file: "beyond.mdx", ext: "MDX", title: strip(home.beyond.headingHtml), w: 740, h: 540, build: buildBeyond },
      { id: "jobs", file: "jobs.mdx", ext: "MDX", title: strip(home.jobs.headingHtml), w: 780, h: 640, build: buildJobs },
      { id: "receipts", file: "activity.jsonl", ext: "JSONL", title: strip(home.receipts.headingHtml), w: 720, h: 620, build: buildReceipts },
      { id: "console", file: "console.mdx", ext: "MDX", title: strip(home.console.headingHtml), w: 800, h: 660, build: buildConsole },
      { id: "compare", file: "compare.mdx", ext: "MDX", title: home.compare.heading, w: 820, h: 640, build: buildCompare },
      { id: "install", file: "install.sh", ext: "SH", title: home.install.heading, w: 800, h: 680, build: buildInstall },
      { id: "safety", file: "safety.mdx", ext: "MDX", title: strip(home.safety.headingHtml), w: 700, h: 620, build: buildSafety },
      { id: "faq", file: "faq.mdx", ext: "MDX", title: strip(home.faq.headingHtml), w: 780, h: 660, build: buildFaq },
      { id: "capture", file: "capture.mdx", ext: "MDX", title: L.future.capture.heading, w: 720, h: 640, build: buildCapture },
      { id: "workspaces", file: "workspaces.mdx", ext: "MDX", title: L.future.workspaces.heading, w: 760, h: 660, build: buildWorkspaces },
      { id: "agents", file: "agents.mdx", ext: "MDX", title: L.future.agents.heading, w: 780, h: 620, build: buildAgents },
      { id: "monitors", file: "monitors.mdx", ext: "MDX", title: L.future.monitors.heading, w: 720, h: 600, build: buildMonitors },
      { id: "costs", file: "costs.mdx", ext: "MDX", title: L.future.costs.heading, w: 720, h: 600, build: buildCosts },
      { id: "briefing", file: "briefing.mdx", ext: "MDX", title: L.future.briefing.heading, w: 660, h: 620, build: buildBriefing },
      { id: "roadmap", file: "roadmap.mdx", ext: "MDX", title: L.future.roadmap.heading, w: 780, h: 680, build: buildRoadmap },
      { id: "privacy", file: "privacy.md", ext: "MD", title: L.meta.privacy.pageName, w: 730, h: 680, build: (b) => legalWindow(b, L.privacy, false) },
      { id: "support", file: "support.md", ext: "MD", title: L.meta.support.pageName, w: 730, h: 680, build: (b) => legalWindow(b, L.support, true) },
      { id: "uninstall", file: "uninstall.md", ext: "MD", title: strip(L.uninstall.hero.heading), w: 700, h: 580, build: buildUninstall },
      { id: "auth", file: "sign-in.md", ext: "MD", title: L.auth.default.title, w: 500, h: 600, build: buildAuth },
    ];
  }

  const FILE_GROUPS = [
    { headingKey: () => L.global.footer.productHeading, ids: ["home", "machine", "ecosystem", "autonomy", "models", "where", "beyond", "jobs", "receipts", "console", "compare", "install", "safety", "faq"] },
    { headingKey: () => L.future.heading, ids: ["capture", "workspaces", "agents", "monitors", "costs", "briefing", "roadmap"] },
    { headingKey: () => L.global.footer.notesHeading, ids: ["privacy", "support", "auth"] },
    { heading: "Trash", ids: ["uninstall"] },
  ];

  function wsName(id) {
    const w = L && L.future.workspaces.list.find((x) => x.id === id);
    return w ? w.name : id;
  }
  function updateSideStatus(n) {
    sideVisible = n;
    const el = $("#launcherFoot");
    if (el) el.textContent = n + (n === 1 ? " window" : " windows") + (L ? " · " + wsName(WS.current) : "");
  }
  function switchWorkspace(id) {
    WS.current = id;
    const name = wsName(id);
    const wn = $("#wsName"); if (wn) wn.textContent = name;
    const sw = $("#sideWs"); if (sw) sw.textContent = name;
    updateSideStatus(sideVisible);
    writeStore({ ws: id });
    window.dispatchEvent(new CustomEvent("vos-workspace", { detail: { id, name } }));
  }
  function buildWsPop() {
    const pop = $("#wsPop");
    pop.innerHTML = "";
    L.future.workspaces.list.forEach((w) => {
      const b = h("button", null, w.name);
      b.type = "button";
      b.dataset.ws = w.id;
      b.setAttribute("role", "menuitemradio");
      const note = h("span", "ws-item-note", w.kind + " · " + w.privacyLine);
      b.appendChild(note);
      b.addEventListener("click", () => { switchWorkspace(w.id); pop.hidden = true; });
      pop.appendChild(b);
    });
    window.addEventListener("vos-workspace", (e) => {
      $$("button", pop).forEach((b) => {
        const on = b.dataset.ws === e.detail.id;
        b.classList.toggle("is-current", on);
        b.setAttribute("aria-checked", String(on));
      });
    });
  }

  /* Single dock: 5 destinations, everything else in menu + launcher.
     Ask opens the launcher (it is search, not a window). Demo scrolls
     the home toy into view. */
  const RAIL_ICONS = {
    home: '<path d="M4 11l8-6 8 6v9h-5v-5h-6v5H4z"/>',
    demo: '<rect x="3.5" y="5" width="17" height="14" rx="3"/><path d="M10.2 9.2l5.6 2.8-5.6 2.8z" fill="currentColor" stroke="none"/>',
    install: '<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><path d="M7 9.5l3.5 2.5L7 14.5M13 15h5"/>',
    capture: '<path d="M4 13.5L6.8 6h10.4L20 13.5V19H4z"/><path d="M4 13.5h5l1.2 2h3.6l1.2-2h5"/>',
    console: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M9 21h6M12 17v4"/>',
    machine: '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3"/>',
    jobs: '<rect x="3.5" y="7" width="17" height="13" rx="2.5"/><path d="M9 7V5a3 3 0 016 0v2M3.5 13h17"/>',
    safety: '<path d="M12 3l7 3v5c0 5-3.2 8.2-7 10-3.8-1.8-7-5-7-10V6z"/><path d="M9 12l2 2 4-4"/>',
    ask: '<path d="M4 5h16v11H10l-6 4z"/>',
    faq: '<path d="M4 5h16v11H10l-6 4z"/>',
    workspaces: '<path d="M12 3.5L21 8l-9 4.5L3 8z"/><path d="M3 12.5l9 4.5 9-4.5M3 17l9 4.5 9-4.5"/>',
    briefing: '<path d="M5 17a7 7 0 0114 0"/><path d="M12 6V3.5M4.8 9.8l1.7 1.7M19.2 9.8l-1.7 1.7M3 20h18"/>',
    costs: '<path d="M5 20V10.5M12 20V4.5M19 20v-6.5M3.5 20h17"/>',
    roadmap: '<path d="M5 21V4"/><path d="M5 4h11l-2.5 4L16 12H5"/>',
    support: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.5"/><path d="M6.2 6.2l3.8 3.8M18 6.2l-3.8 3.8M6.2 17.8l3.8-3.8M18 17.8l-3.8-3.8"/>',
    uninstall: '<path d="M4 7h16M9.5 7V4h5v3M6 7l1 13h10l1-13M10 11v5.5M14 11v5.5"/>',
  };
  function railSvg(key) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (RAIL_ICONS[key] || RAIL_ICONS.home) + "</svg>";
  }
  function buildRails(defs) {
    const byId = {};
    defs.forEach((d) => { byId[d.id] = d; });
    const dock = [
      { id: "home", label: "Home" },
      { id: "home", action: "demo", label: "Demo" },
      { id: "machine", label: "Machine" },
      { id: "install", label: "Install" },
      { id: "__launcher", action: "launcher", label: () => L.home.faq.panel.askLabel },
    ];
    dock.forEach((entry) => {
      const label = typeof entry.label === "function" ? entry.label() : entry.label;
      const b = h("button", "rail-btn");
      b.type = "button";
      b.dataset.win = entry.id;
      if (entry.action) b.dataset.action = entry.action;
      const def = byId[entry.id];
      b.setAttribute("aria-label", label + (def ? " — " + def.title : " — search everything"));
      b.innerHTML = railSvg(entry.action === "demo" ? "demo" : entry.action === "launcher" ? "ask" : entry.id) +
        "<span></span><span class=\"rail-dot\" aria-hidden=\"true\"></span>";
      b.querySelector("span").textContent = label;
      b.addEventListener("click", () => {
        if (entry.action === "launcher") { openLauncher(); return; }
        OS.open(entry.id);
        if (entry.action === "demo") {
          setTimeout(() => {
            const win = OS.get("home");
            const toy = win && (win.querySelector(".playground") || win.querySelector(".replay"));
            if (toy) toy.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
          }, 60);
        }
      });
      $("#railLeft").appendChild(b);
    });
  }

  /* Spotlight launcher: every window, searchable. Replaces the Files
     panel's find-a-file job without permanent UI cost. */
  function buildLauncher(defs) {
    const input = $("#launcherInput");
    const results = $("#launcherResults");
    input.placeholder = L.home.faq.panel.inputPlaceholder;
    input.setAttribute("aria-label", L.home.faq.panel.inputPlaceholder);
    const items = [];
    defs.forEach((def) => {
      const b = h("button", "launcher-item");
      b.type = "button";
      b.dataset.win = def.id;
      b.setAttribute("aria-label", def.file + " — " + def.title);
      const ico = h("span", "file-ico", def.ext);
      const name = h("span", "file-name", def.file);
      const title = h("span", "li-title", def.title);
      b.append(ico, name, title);
      b.addEventListener("click", () => { OS.open(def.id); closeLauncher(); });
      results.appendChild(b);
      items.push(b);
    });
    function filter() {
      const q = input.value.trim().toLowerCase();
      let visible = 0;
      items.forEach((b) => {
        const hit = !q || b.textContent.toLowerCase().includes(q);
        b.style.display = hit ? "" : "none";
        if (hit) visible += 1;
      });
      updateSideStatus(visible);
    }
    input.addEventListener("input", filter);
    input.addEventListener("keydown", (e) => {
      const visible = items.filter((b) => b.style.display !== "none");
      const idx = visible.indexOf(document.activeElement);
      if (e.key === "Enter") { if (visible[0]) visible[0].click(); }
      else if (e.key === "ArrowDown") { e.preventDefault(); (visible[idx + 1] || visible[0])?.focus(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); (visible[idx - 1] || visible[visible.length - 1])?.focus(); }
      else if (e.key === "Escape") closeLauncher();
    });
    $("#launcher").addEventListener("click", (e) => {
      if (e.target.id === "launcher") closeLauncher();
    });
    updateSideStatus(defs.length);
  }

  /* The floating Files panel (buildSidebar/wireSidebarChrome) was
     retired in favour of wallpaper rails + Spotlight launcher above.
     FILE_GROUPS still drives the menu-bar menu's grouped list. */

  function syncSidebar(activeId) {
    $$(".rail-btn").forEach((b) => {
      if (b.dataset.action === "demo") return; // Demo focuses the home replay; Home owns the active state
      const on = b.dataset.win === activeId;
      b.classList.toggle("is-active", on);
      if (on) b.classList.add("is-visited");
    });
    window.dispatchEvent(new CustomEvent("vos-focus", { detail: { id: activeId } }));
  }

  /* ---------------- persisted state (workspace, window, theme) ---------------- */
  const STORE_KEY = "vicaro.concept.v1";
  function readStore() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY) || "{}"); }
    catch { return {}; }
  }
  function writeStore(patch) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify({ ...readStore(), ...patch })); }
    catch { /* private mode etc: the OS simply forgets */ }
  }
  function initTheme() {
    const saved = readStore().theme;
    if (saved === "dark" || saved === "light") document.documentElement.dataset.theme = saved;
    else if (window.matchMedia("(prefers-color-scheme: dark)").matches) document.documentElement.dataset.theme = "dark";
    syncThemeBtn();
  }
  function syncThemeBtn() {
    const btn = $("#themeBtn");
    if (!btn) return;
    const dark = document.documentElement.dataset.theme === "dark";
    btn.setAttribute("aria-pressed", String(dark));
    btn.innerHTML = dark ? ICON_SUN : ICON_MOON;
  }
  const ICON_MOON = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 13.5A8 8 0 1 1 10.5 4 6.5 6.5 0 0 0 20 13.5z"/></svg>';
  const ICON_SUN = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></svg>';

  /* ---------------- OS chrome wiring ---------------- */
  function openLauncher() {
    const l = $("#launcher");
    l.hidden = false;
    const input = $("#launcherInput");
    input.value = "";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    setTimeout(() => input.focus(), 30);
  }
  function closeLauncher() {
    const l = $("#launcher");
    if (l) l.hidden = true;
  }
  function toggleSidebar() {
    // Retained name: toggles wallpaper rails (hamburger / taskbar button).
    document.body.classList.toggle("side-collapsed");
  }

  function buildMenuPop() {
    const pop = $("#menuPop");
    pop.innerHTML = "";
    const defs = OS.defs();
    let firstGroup = true;
    FILE_GROUPS.forEach((group) => {
      if (!firstGroup) pop.appendChild(h("div", "menu-sep"));
      firstGroup = false;
      const head = h("div", "menu-head", group.headingKey ? group.headingKey() : group.heading);
      pop.appendChild(head);
      group.ids.forEach((id) => {
        const def = defs.find((d) => d.id === id);
        if (!def) return;
        const b = h("button", null, def.file);
        b.type = "button";
        b.addEventListener("click", () => { OS.open(id); pop.hidden = true; });
        pop.appendChild(b);
      });
    });
    pop.appendChild(h("div", "menu-sep"));
    const trad = h("a", null, "Classic site");
    trad.href = "../index.html";
    pop.appendChild(trad);
    const reset = h("button", null, "Reset windows");
    reset.type = "button";
    reset.addEventListener("click", () => { OS.resetLayout(); pop.hidden = true; });
    pop.appendChild(reset);
  }

  function tickClock() {
    const t = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const a = $("#clock"); if (a) a.textContent = t;
    const b = $("#taskClock"); if (b) b.textContent = t;
  }

  /* ---------------- boot ---------------- */
  async function boot() {
    let lang;
    try {
      const res = await fetch("../lang/en.json", { cache: "no-cache" });
      if (!res.ok) throw new Error("lang " + res.status);
      lang = await res.json();
    } catch (err) {
      const card = $("#boot .boot-card");
      card.innerHTML = "";
      card.appendChild(h("h1", null, "Couldn’t load the language file"));
      card.appendChild(h("p", null, "The concept design reads all of its copy from lang/en.json. Serve the repo root over HTTP (e.g. python3 -m http.server) and reload."));
      const a = h("a", "btn", "Open the classic site");
      a.href = "../index.html";
      a.style.marginTop = "16px";
      card.appendChild(a);
      return;
    }
    L = lang;
    document.title = L.meta.home.title;
    const trad = $("#tradLink");
    trad.href = "../index.html";
    initTheme();
    const stored = readStore();
    const validWs = (id) => L.future.workspaces.list.some((w) => w.id === id);

    OS = window.VOS.createOS({
      desktop: $("#desktop"),
      onFocus: syncSidebar,
      onOpen: (id) => {
        syncSidebar(id);
        writeStore({ win: id });
        // Keep the URL in sync so reload/back-button restore this window.
        // replaceState (not pushState): no history spam, no hashchange loop.
        if (location.hash !== "#/" + id) history.replaceState(null, "", "#/" + id);
      },
      onClose: syncSidebar,
    });
    const defs = windowDefs();
    OS.register(defs);
    buildRails(defs);
    buildLauncher(defs);
    buildWsPop();
    switchWorkspace(validWs(stored.ws) ? stored.ws : "executive");
    $("#themeBtn").addEventListener("click", () => {
      const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = next;
      writeStore({ theme: next });
      syncThemeBtn();
    });
    $("#wsBtn").addEventListener("click", (e) => {
      e.stopPropagation();
      const pop = $("#wsPop");
      pop.hidden = !pop.hidden;
      $("#wsBtn").setAttribute("aria-expanded", String(!pop.hidden));
    });
    document.addEventListener("click", (e) => {
      const pop = $("#wsPop");
      if (pop && !pop.hidden && !pop.contains(e.target) && !e.target.closest("#wsBtn")) pop.hidden = true;
    });

    $("#menuBtn").addEventListener("click", openLauncher);
    $("#brandMenuBtn").addEventListener("click", (e) => {
      e.stopPropagation();
      const pop = $("#menuPop");
      if (pop.hidden) buildMenuPop();
      pop.hidden = !pop.hidden;
    });
    document.addEventListener("click", (e) => {
      const pop = $("#menuPop");
      if (pop && !pop.hidden && !pop.contains(e.target)) pop.hidden = true;
    });
    $("#searchBtn").addEventListener("click", openLauncher);
    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        openLauncher();
      }
    });

    // Deep links: #/models, #install, #faq-compat-style chapter ids open
    // the matching window. In-page lang links (#safety, support.html#install,
    // /privacy.html) are intercepted and open concept windows instead of
    // leaving the OS.
    const defIds = new Set(defs.map((d) => d.id));
    function openFromHash() {
      const id = location.hash.replace(/^#\/?/, "").split("?")[0];
      if (defIds.has(id)) OS.open(id);
    }
    window.addEventListener("hashchange", openFromHash);
    document.addEventListener("click", (e) => {
      const a = e.target.closest && e.target.closest("a");
      if (!a) return;
      const href = a.getAttribute("href") || "";
      const legal = href.match(/(?:^|\/)(support|privacy)\.html(?:#([a-z-]+))?$/);
      if (legal) {
        e.preventDefault();
        OS.open(legal[1]);
        if (legal[2]) {
          setTimeout(() => {
            const win = OS.get(legal[1]);
            const target = win && win.querySelector("[data-anchor='" + legal[2] + "']");
            if (target) target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
          }, 40);
        }
        return;
      }
      const chapter = href.match(/^#([a-z-]+)$/);
      if (chapter && defIds.has(chapter[1]) && !a.closest(".toc-strip")) {
        e.preventDefault();
        OS.open(chapter[1]);
      }
    });

    // Deep link wins, then the persisted window, then home.
    const startId = (() => {
      const h = location.hash.replace(/^#\/?/, "").split("?")[0];
      if (defIds.has(h)) return h;
      if (stored.win && defIds.has(stored.win)) return stored.win;
      return "home";
    })();
    if (!location.hash) history.replaceState(null, "", "#/" + startId);
    OS.open(startId);
    $("#boot").remove();
    document.body.classList.add("is-loaded");
  }

  boot();
})();
