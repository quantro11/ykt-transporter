const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { IDS, TEXT, compare, note } = require("../js/solution-compare.js");

test("all 36 ordered distinct pairs in TR/EN/DE return same-length localized terms", () => {
  let count = 0;
  for (const lang of ["tr", "en", "de"]) {
    for (const first of IDS) {
      for (const second of IDS) {
        if (first === second) {
          assert.equal(compare(first, second, lang), null);
          continue;
        }
        const pair = compare(first, second, lang);
        assert.equal(pair.length, 2);
        assert.deepEqual(pair.map(x => x.id), [first, second]);
        for (const row of pair) {
          assert.ok(row.name.startsWith(row.id.toUpperCase()));
          for (const k of ["name", "meaning", "mode", "scope"]) assert.ok(row[k].trim().length > 1);
          assert.equal(row.mode, (row.id === "ftl" || row.id === "ltl") ? TEXT[lang].road : TEXT[lang].sea);
          assert.equal(row.scope, (row.id === "ftl" || row.id === "fcl") ? TEXT[lang].dedicated : TEXT[lang].shared);
        }
        count++;
      }
    }
  }
  assert.equal(count, 36);
});

test("disallowed/tampered selections, duplicates and invalid checklist inputs fail closed", () => {
  for (const first of ["browser", "__proto__", "", null, {}, "FTL"]) {
    assert.equal(compare(first, "fcl", "tr"), null);
  }
  for (const bad of [null, {}, "0", [0, 0], [5], [-1], [0.1], ["0"], [0,1,2,3,4,5]]) {
    assert.equal(note("ftl", "lcl", bad, "tr"), null);
  }
  assert.equal(note("fcl", "fcl", [1], "en"), null);
  assert.deepEqual(compare("ftl", "fcl", "__proto__"), compare("ftl", "fcl", "tr"));
});

test("all three note languages include disclaimer and selected topic copy only", () => {
  for (const lang of ["tr","en","de"]) {
    const t = TEXT[lang];
    const data = note("ltl","fcl",[1,4],lang);
    assert.ok(data.includes(t.notice));
    assert.ok(data.includes(t.types.ltl[0]));
    assert.ok(data.includes(t.types.fcl[0]));
    assert.ok(data.includes(t.topics[1]));
    assert.ok(data.includes(t.topics[4]));
    assert.ok(data.includes(t.noData));
    for (const n of [0, 2, 3]) assert.ok(!data.includes(t.topics[n]));
    assert.ok(note("ftl","ltl",[],lang).includes(t.empty));
    assert.ok(!data.includes("http"));
  }
});

test("page wiring, all translations, static asset cache and informational interaction contract", () => {
  const root = path.resolve(__dirname,"..");
  const html = fs.readFileSync(path.join(root,"cozumler.html"),"utf8");
  const source = fs.readFileSync(path.join(root,"js/solution-compare.js"),"utf8");
  const sw = fs.readFileSync(path.join(root,"sw.js"),"utf8");
  const css = fs.readFileSync(path.join(root,"css/main.css"),"utf8");
  assert.equal((html.match(/id="tasima-karsilastir"/g)||[]).length, 1);
  for (const key of [...html.matchAll(/data-compare-text="([^"]+)"/g)].map(x=>x[1])) {
    for (const lang of ["tr","en","de"]) assert.equal(typeof TEXT[lang][key],"string",key + "/" + lang);
  }
  assert.match(html, /<script src="\.\/js\/solution-compare\.js" defer>/);
  assert.match(html, /<label for="compare-first">/);
  assert.match(html, /<label for="compare-second">/);
  assert.match(html, /id="compare-status"[^>]+aria-live="polite"/);
  assert.match(html, /id="compare-count"[^>]+aria-live="polite"/);
  assert.match(source, /ykt:lang-change/);
  assert.match(sw, /\/js\/solution-compare\.js/);
  assert.match(css, /\.solution-compare \[hidden\]/);
  assert.doesNotMatch(source, /\b(fetch|XMLHttpRequest|localStorage|sessionStorage|sendBeacon|WebSocket)\b/);
});

test("fixed fragment entry presets are allowlisted and homepage links resolve to guide anchors", () => {
  const { presetForHash } = require("../js/solution-compare.js");
  assert.deepEqual(presetForHash("#tasima-karsilastir-road"),["ftl","ltl"]);
  assert.deepEqual(presetForHash("#tasima-karsilastir-sea"),["fcl","lcl"]);
  for (const value of ["#tasima-karsilastir", "#tasima-karsilastir-road?name=x", "#__proto__", "", null]) {
    assert.equal(presetForHash(value),null);
  }
  const homepage = fs.readFileSync(path.join(__dirname,"../index.html"),"utf8");
  const guide = fs.readFileSync(path.join(__dirname,"../cozumler.html"),"utf8");
  const translations = fs.readFileSync(path.join(__dirname,"../js/i18n.js"),"utf8");
  for (const mode of ["road","sea"]) {
    assert.ok(homepage.includes('href="./cozumler.html#tasima-karsilastir-'+mode+'"'));
    assert.ok(guide.includes('id="tasima-karsilastir-'+mode+'"'));
    assert.ok(guide.includes('href="#tasima-karsilastir-'+mode+'"'));
  }
  for(const key of ["eyebrow","title","copy","road","sea"]) {
    assert.equal((translations.match(new RegExp("guide_entry_"+key+":","g"))||[]).length,3);
  }
  assert.match(guide,/id="compare-title" tabindex="-1"/);
});
