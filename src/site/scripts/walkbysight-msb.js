(() => {
  "use strict";
  if (window.WalkBySightMSB) return;

  // MSB chapter data: wldeh/bible-api, pinned to the commit that added MSB.
  const DATA_ROOT = "https://cdn.jsdelivr.net/gh/kdcokenny/bible-api@5a56abfaa586c6a962b225048b21d22a35257747/bibles/en-msb/books";

  const books = [
    ["Genesis","genesis","GEN",["gen","ge","gn"]],
    ["Exodus","exodus","EXO",["ex","exod"]],
    ["Leviticus","leviticus","LEV",["lev","lv"]],
    ["Numbers","numbers","NUM",["num","nm"]],
    ["Deuteronomy","deuteronomy","DEU",["deut","dt"]],
    ["Joshua","joshua","JOS",["josh"]],
    ["Judges","judges","JDG",["judg","jdg"]],
    ["Ruth","ruth","RUT",["ru"]],
    ["1 Samuel","1samuel","1SA",["1 sam","1sa"]],
    ["2 Samuel","2samuel","2SA",["2 sam","2sa"]],
    ["1 Kings","1kings","1KI",["1 kgs","1ki"]],
    ["2 Kings","2kings","2KI",["2 kgs","2ki"]],
    ["1 Chronicles","1chronicles","1CH",["1 chr","1 chron","1ch"]],
    ["2 Chronicles","2chronicles","2CH",["2 chr","2 chron","2ch"]],
    ["Ezra","ezra","EZR",["ezr"]],
    ["Nehemiah","nehemiah","NEH",["neh","ne"]],
    ["Esther","esther","EST",["est","esth"]],
    ["Job","job","JOB",[]],
    ["Psalm","psalm","PSA",["ps","psalm","psalms"]],
    ["Proverbs","proverbs","PRO",["prov","pr","pro"]],
    ["Ecclesiastes","ecclesiastes","ECC",["eccl","ecc"]],
    ["Song of Solomon","songofsolomon","SNG",["song of songs","song","sos"]],
    ["Isaiah","isaiah","ISA",["isa"]],
    ["Jeremiah","jeremiah","JER",["jer"]],
    ["Lamentations","lamentations","LAM",["lam"]],
    ["Ezekiel","ezekiel","EZK",["ezek"]],
    ["Daniel","daniel","DAN",["dan"]],
    ["Hosea","hosea","HOS",["hos"]],
    ["Joel","joel","JOL",["jl"]],
    ["Amos","amos","AMO",["am"]],
    ["Obadiah","obadiah","OBA",["obad","ob"]],
    ["Jonah","jonah","JON",["jon"]],
    ["Micah","micah","MIC",["mic"]],
    ["Nahum","nahum","NAM",["nah"]],
    ["Habakkuk","habakkuk","HAB",["hab"]],
    ["Zephaniah","zephaniah","ZEP",["zeph"]],
    ["Haggai","haggai","HAG",["hag"]],
    ["Zechariah","zechariah","ZEC",["zech"]],
    ["Malachi","malachi","MAL",["mal"]],
    ["Matthew","matthew","MAT",["matt","mt"]],
    ["Mark","mark","MRK",["mk","mrk"]],
    ["Luke","luke","LUK",["lk","luk"]],
    ["John","john","JHN",["jn","jhn"]],
    ["Acts","acts","ACT",["ac"]],
    ["Romans","romans","ROM",["rom","ro"]],
    ["1 Corinthians","1corinthians","1CO",["1 cor","1co"]],
    ["2 Corinthians","2corinthians","2CO",["2 cor","2co"]],
    ["Galatians","galatians","GAL",["gal"]],
    ["Ephesians","ephesians","EPH",["eph"]],
    ["Philippians","philippians","PHP",["phil","php"]],
    ["Colossians","colossians","COL",["col"]],
    ["1 Thessalonians","1thessalonians","1TH",["1 thess","1 th","1th"]],
    ["2 Thessalonians","2thessalonians","2TH",["2 thess","2 th","2th"]],
    ["1 Timothy","1timothy","1TI",["1 tim","1 ti","1ti"]],
    ["2 Timothy","2timothy","2TI",["2 tim","2 ti","2ti"]],
    ["Titus","titus","TIT",["tit"]],
    ["Philemon","philemon","PHM",["philem","phm","phlm"]],
    ["Hebrews","hebrews","HEB",["heb"]],
    ["James","james","JAS",["jas","jam"]],
    ["1 Peter","1peter","1PE",["1 pet","1 pt","1pe"]],
    ["2 Peter","2peter","2PE",["2 pet","2 pt","2pe"]],
    ["1 John","1john","1JN",["1 jn","1jn"]],
    ["2 John","2john","2JN",["2 jn","2jn"]],
    ["3 John","3john","3JN",["3 jn","3jn"]],
    ["Jude","jude","JUD",["jud"]],
    ["Revelation","revelation","REV",["rev","re","apocalypse"]]
  ];

  const aliases = [];
  books.forEach(([name, slug, code, shortNames]) => {
    [name, ...shortNames].forEach(label => {
      const escaped = label.replace(/[.*+?^$()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+");
      aliases.push({ name, slug, code, raw: label, pattern: escaped });
    });
  });
  aliases.sort((a, b) => b.raw.length - a.raw.length);

  const referencePattern = new RegExp(
    "(?<![A-Za-z0-9])(" + aliases.map(x => x.pattern).join("|") +
    ")\\.?\\s+(\\d{1,3})(?::\\s*(\\d{1,3})(?:\\s*[-–—]\\s*(\\d{1,3}))?)?(?!\\d)",
    "gi"
  );

  const cache = new Map();
  let popup;
  let hideTimer;

  function findBook(label) {
    const key = label.toLowerCase().replace(/\s+/g, " ").trim();
    return aliases.find(x => x.raw.toLowerCase() === key);
  }

  function loadChapter(slug, chapter) {
    const key = slug + ":" + chapter;
    if (!cache.has(key)) {
      const url = DATA_ROOT + "/" + slug + "/chapters/" + chapter + ".json";
      cache.set(key, fetch(url).then(response => {
        if (!response.ok) throw new Error("MSB chapter request failed");
        return response.json();
      }).then(json => json.data || []).catch(error => {
        cache.delete(key);
        throw error;
      }));
    }
    return cache.get(key);
  }

  function addStyles() {
    if (document.getElementById("wbs-msb-styles")) return;
    const style = document.createElement("style");
    style.id = "wbs-msb-styles";
    style.textContent =
      ".wbs-msb-ref{color:inherit;text-decoration:underline;text-decoration-color:var(--text-accent,#00a6c7);text-decoration-thickness:1px;text-underline-offset:3px;cursor:pointer}" +
      ".wbs-msb-ref:hover,.wbs-msb-ref:focus{color:var(--text-accent,#00a6c7)}" +
      ".wbs-msb-popup{position:fixed;z-index:99999;width:min(430px,calc(100vw - 24px));max-height:min(60vh,520px);overflow:auto;background:var(--background-primary,#fff);color:var(--text-normal,#222);border:1px solid var(--background-modifier-border,#ddd);border-radius:12px;box-shadow:0 12px 36px rgba(0,0,0,.2);font:inherit;font-size:15px;line-height:1.55}" +
      ".wbs-msb-popup[hidden]{display:none}" +
      ".wbs-msb-heading{position:sticky;top:0;display:flex;justify-content:space-between;gap:12px;align-items:center;padding:11px 15px;background:var(--background-secondary,#f5f5f5);border-bottom:1px solid var(--background-modifier-border,#ddd)}" +
      ".wbs-msb-version{font-size:.75em;color:var(--text-muted,#777)}" +
      ".wbs-msb-body{padding:10px 15px 14px}.wbs-msb-verse{margin:0 0 8px}.wbs-msb-verse-number{font-size:.75em;font-weight:700;color:var(--text-accent,#008eaa);vertical-align:super;margin-right:5px}" +
      ".wbs-msb-footer{padding:8px 15px;border-top:1px solid var(--background-modifier-border,#ddd);font-size:.75em;color:var(--text-muted,#777)}" +
      "@media(max-width:600px){.wbs-msb-popup{width:calc(100vw - 20px);max-height:55vh;border-radius:10px}.wbs-msb-heading{padding:10px 12px}.wbs-msb-body{padding:9px 12px 12px}}";
    document.head.appendChild(style);
  }

  function ensurePopup() {
    if (popup) return popup;
    popup = document.createElement("div");
    popup.className = "wbs-msb-popup";
    popup.setAttribute("role", "dialog");
    popup.setAttribute("aria-live", "polite");
    popup.hidden = true;
    popup.innerHTML =
      '<div class="wbs-msb-heading"><strong class="wbs-msb-reference"></strong><span class="wbs-msb-version">MSB</span></div>' +
      '<div class="wbs-msb-body"></div><div class="wbs-msb-footer">Majority Standard Bible · Public Domain</div>';
    document.body.appendChild(popup);
    popup.addEventListener("mouseenter", () => clearTimeout(hideTimer));
    popup.addEventListener("mouseleave", () => hideTimer = setTimeout(closePopup, 180));
    return popup;
  }

  function positionPopup(anchor) {
    const box = ensurePopup();
    const rect = anchor.getBoundingClientRect();
    const margin = 10, gap = 8;
    box.style.left = margin + "px";
    box.style.top = margin + "px";
    const width = box.offsetWidth, height = box.offsetHeight;
    let left = rect.left;
    if (left + width > innerWidth - margin) left = innerWidth - width - margin;
    if (left < margin) left = margin;
    let top = rect.bottom + gap;
    if (top + height > innerHeight - margin) top = rect.top - height - gap;
    if (top < margin) top = margin;
    box.style.left = left + "px";
    box.style.top = top + "px";
  }

  function closePopup() {
    clearTimeout(hideTimer);
    if (popup) popup.hidden = true;
  }

  async function showPopup(anchor) {
    clearTimeout(hideTimer);
    const box = ensurePopup();
    const book = anchor.dataset.book;
    const slug = anchor.dataset.slug;
    const chapter = Number(anchor.dataset.chapter);
    const start = Number(anchor.dataset.start);
    const end = Number(anchor.dataset.end);\n    const hasVerse = anchor.dataset.hasVerse === "true";
    box.querySelector(".wbs-msb-reference").textContent = anchor.dataset.reference;
    box.querySelector(".wbs-msb-body").textContent = "Loading MSB…";
    box.hidden = false;
    positionPopup(anchor);

    try {
      const verses = await loadChapter(slug, chapter);
      const selected = verses.filter(v => !hasVerse || (Number(v.verse) >= start && Number(v.verse) <= end));
      const body = box.querySelector(".wbs-msb-body");
      body.replaceChildren();
      if (!selected.length) {
        body.textContent = "That verse range was not found in the MSB text.";
      } else {
        selected.forEach(verse => {
          const p = document.createElement("p");
          p.className = "wbs-msb-verse";
          const number = document.createElement("span");
          number.className = "wbs-msb-verse-number";
          number.textContent = verse.verse;
          p.append(number, document.createTextNode(verse.text));
          body.appendChild(p);
        });
      }
      if (!box.hidden) positionPopup(anchor);
    } catch (error) {
      box.querySelector(".wbs-msb-body").textContent =
        "The MSB passage could not be loaded. Open the reference to read it online.";
      if (!box.hidden) positionPopup(anchor);
    }
  }

  function shouldSkip(node) {
    const parent = node.parentElement;
    return !parent || !!parent.closest(
      "a,button,code,pre,kbd,samp,script,style,textarea,input,select,svg,.wbs-msb-popup,[contenteditable='true'],h1,h2,h3,h4,h5,h6"
    );
  }

  function tagReferences(root) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.nodeValue || !node.nodeValue.trim() || shouldSkip(node)) return NodeFilter.FILTER_REJECT;
        referencePattern.lastIndex = 0;
        return referencePattern.test(node.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);

    nodes.forEach(node => {
      const text = node.nodeValue;
      const fragment = document.createDocumentFragment();
      let lastIndex = 0, match;
      referencePattern.lastIndex = 0;
      while ((match = referencePattern.exec(text))) {
        const book = findBook(match[1]);
        if (!book) continue;
        const chapter = Number(match[2]);
        const start = Number(match[3] || 1);
        const end = Number(match[4] || start);
        if (chapter < 1 || start < 1 || end < start) continue;

        fragment.append(document.createTextNode(text.slice(lastIndex, match.index)));
        const link = document.createElement("a");
        link.className = "wbs-msb-ref";
        link.href = "https://ebible.org/engmsb/" + book.code + String(chapter).padStart(2, "0") + ".htm" + (match[3] ? "#v" + start : "");
        link.textContent = match[0];
        link.dataset.book = book.name;
        link.dataset.slug = book.slug;
        link.dataset.chapter = String(chapter);
        link.dataset.start = String(start);
        link.dataset.end = String(end);\n        link.dataset.hasVerse = String(Boolean(match[3]));
        link.dataset.reference = match[0];
        fragment.appendChild(link);
        lastIndex = match.index + match[0].length;
      }
      if (lastIndex) {
        fragment.append(document.createTextNode(text.slice(lastIndex)));
        node.parentNode.replaceChild(fragment, node);
      }
    });
  }

  function init() {
    addStyles();
    const root = document.querySelector(".content") || document.querySelector("main") || document.body;
    tagReferences(root);

    document.addEventListener("mouseover", event => {
      const link = event.target.closest && event.target.closest(".wbs-msb-ref");
      if (link) showPopup(link);
    });
    document.addEventListener("mouseout", event => {
      const link = event.target.closest && event.target.closest(".wbs-msb-ref");
      if (link && !link.contains(event.relatedTarget)) hideTimer = setTimeout(closePopup, 180);
    });
    document.addEventListener("focusin", event => {
      const link = event.target.closest && event.target.closest(".wbs-msb-ref");
      if (link) showPopup(link);
    });
    document.addEventListener("focusout", event => {
      if (event.target.closest && event.target.closest(".wbs-msb-ref")) hideTimer = setTimeout(closePopup, 180);
    });
    document.addEventListener("click", event => {
      const link = event.target.closest && event.target.closest(".wbs-msb-ref");
      if (!link) {
        if (!event.target.closest || !event.target.closest(".wbs-msb-popup")) closePopup();
        return;
      }
      event.preventDefault();
      if (popup && !popup.hidden && popup.dataset.active === link.dataset.reference) closePopup();
      else {
        ensurePopup().dataset.active = link.dataset.reference;
        showPopup(link);
      }
    });
    window.addEventListener("scroll", closePopup, { passive: true });
    window.addEventListener("resize", closePopup);
  }

  window.WalkBySightMSB = { init, close: closePopup };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();