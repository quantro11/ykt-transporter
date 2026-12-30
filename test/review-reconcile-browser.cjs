const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),http=require("node:http");
const {chromium}=require("playwright");
const root=path.resolve(__dirname,".."),mime={".html":"text/html; charset=utf-8",".css":"text/css",".js":"application/javascript",".wasm":"application/wasm",".json":"application/json",".woff2":"font/woff2",".svg":"image/svg+xml",".png":"image/png",".jpg":"image/jpeg",".ico":"image/x-icon",".webmanifest":"application/manifest+json"};
const server=http.createServer((req,res)=>{
 let pathname;try{pathname=decodeURIComponent(new URL(req.url,"http://localhost").pathname)}catch{return res.writeHead(400).end()}
 const file=path.resolve(root,"."+pathname);if(req.method!=="GET"||!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return res.writeHead(404).end();
 res.setHeader("Content-Type",mime[path.extname(file)]||"application/octet-stream");fs.createReadStream(file).pipe(res);
});
const title=fs.readFileSync(path.join(root,"blog/parsiyel-tasimacilik.html"),"utf8").match(/<title>(.*?)<\/title>/s)[1].replace(/&amp;/g,"&");
(async()=>{
 await new Promise(r=>server.listen(0,"127.0.0.1",r));const origin="http://127.0.0.1:"+server.address().port;
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN||"/tmp/chromium",headless:true,args:["--no-sandbox","--disable-dev-shm-usage","--disable-gpu"]});
 try{
  for(const width of [360,1280])for(const lang of ["tr","en","de"]){
   if(process.env.ONLY&&process.env.ONLY!==width+"-"+lang)continue;
   const ctx=await browser.newContext({viewport:{width,height:800},serviceWorkers:"block",reducedMotion:"reduce"});
   const blocked=[],errors=[],posts=[];
   await ctx.route("**/*",r=>{if(new URL(r.request().url()).origin===origin)return r.continue();blocked.push(r.request().url());return r.abort()});
   const page=await ctx.newPage();page.on("pageerror",e=>errors.push(String(e)));page.on("request",r=>{if(r.method()!=="GET")posts.push(r.method())});
   try{
    const active=async slug=>{
      await page.waitForFunction(slug=>document.querySelector('[data-svc-panel="'+slug+'"]').hidden===false,slug);
      assert.equal(await page.locator("[data-svc-panel]:not([hidden])").count(),1);
      assert.equal(await page.locator('[data-svc-tab="'+slug+'"] button').getAttribute("aria-pressed"),"true");
      assert.equal(await page.locator('[data-svc-tab="'+slug+'"] button').getAttribute("aria-controls"),slug);
      assert.equal(await page.locator("[data-svc-tab] button[aria-pressed=true]").count(),1);
      assert.equal(await page.locator("#"+slug).count(),1);
    };
    const focussed=async slug=>{
      await page.waitForFunction(slug=>document.activeElement===document.querySelector("#"+slug+" h2"),slug);
      const bounds=await page.locator("#"+slug+" h2").evaluate(e=>({top:e.getBoundingClientRect().top,bottom:e.getBoundingClientRect().bottom,header:document.querySelector(".site-header").getBoundingClientRect().bottom,view:innerHeight}));
      assert.ok(bounds.top>=bounds.header-1&&bounds.bottom<bounds.view,JSON.stringify(bounds));
    };
    await page.goto(origin+"/cozumler.html?lang="+lang+"&theme="+(lang==="de"?"dark":"light")+"#denizyolu",{waitUntil:"domcontentloaded"});
    await page.locator("#tasima-karsilastir[data-compare-mounted='1']").waitFor();
    const dismiss=page.locator(".privacy-bar button");if(await dismiss.count())await dismiss.click();
    await active("denizyolu");
    // Initial focus may be superseded by intentional privacy-notice dismissal;
    // exercise direct hash change again using browser location (not mocked).
    await page.evaluate(()=>{location.hash="proje"});
    await active("proje");await focussed("proje");
    const side=page.locator('[data-svc-tab="denizyolu"] button');
    await side.focus();await page.keyboard.press("Enter");await active("denizyolu");
    assert.equal(await page.evaluate(()=>location.hash),"#denizyolu");
    assert.ok(await side.evaluate(e=>e===document.activeElement));
    // Same-document service links are actual visible desktop/mobile menu actions.
    if(width===360){
      const burger=page.locator(".burger");await burger.focus();await page.keyboard.press("Enter");
      await page.waitForFunction(()=>!!document.activeElement.closest(".nav"),null,{timeout:3000});
      const parent=page.locator(".nav .menu-item-has-children > a").first();
      await parent.focus();await page.keyboard.press("Enter");
      assert.ok(await page.locator(".nav .sub-menu.is-open").isVisible());
    }
    const link=page.locator('.nav .sub-menu a[href="#ticaret"]');
    if(width>1040){
      await page.locator(".nav .menu-item-has-children > a").first().focus();
      // The desktop submenu has an existing visibility/opacity transition.
      // Wait for the actual disclosed target, then traverse real Tab order.
      await link.waitFor({state:"visible"});
      for(let i=0;i<4;i++) await page.keyboard.press("Tab");
      assert.ok(await link.evaluate(e=>e===document.activeElement),"desktop submenu reachable by Tab");
    } else await link.focus();
    assert.ok(await link.evaluate(e=>e===document.activeElement),"actual service link focused before Enter");
    await page.keyboard.press("Enter");
    await active("ticaret");await focussed("ticaret");
    assert.equal(await page.evaluate(()=>location.hash),"#ticaret");
    assert.equal(await page.locator(".burger").getAttribute("aria-expanded"),"false");
    // History returns to previous service. Guide hashes no longer reset service.
    await page.goBack();await active("denizyolu");await focussed("denizyolu");
    const guide=page.locator('[data-svc-panel="denizyolu"] a.guide-inline-link');
    await guide.focus();await page.keyboard.press("Enter");
    await page.waitForFunction(()=>document.activeElement.id==="compare-title");
    await active("denizyolu");
    assert.equal(await page.locator("#compare-first").inputValue(),"fcl");
    assert.equal(await page.locator("#compare-second").inputValue(),"lcl");
    await page.locator("#compare-checklist input").first().check();
    const before=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
    await page.locator("a[data-compare-link]").focus();await page.keyboard.press("Enter");
    await page.waitForFunction(()=>document.activeElement.id==="compare-title");
    await active("denizyolu");
    assert.equal(await page.locator("#compare-checklist input:checked").count(),1);
    assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);
    // Language selector review behaviour: localized label, Escape and choice return focus.
    const langBtn=page.locator(".lang-switch__btn").first();
    const label={tr:"Dil seçin",en:"Choose language",de:"Sprache auswählen"};
    assert.equal(await langBtn.getAttribute("aria-label"),label[lang]);
    await langBtn.focus();await page.keyboard.press("Enter");assert.equal(await langBtn.getAttribute("aria-expanded"),"true");
    await page.keyboard.press("Escape");assert.equal(await langBtn.getAttribute("aria-expanded"),"false");
    assert.ok(await langBtn.evaluate(e=>e===document.activeElement));
    const next=lang==="en"?"de":"en";
    await page.keyboard.press("Enter");await page.locator('.lang-switch [data-lang="'+next+'"]').first().focus();await page.keyboard.press("Enter");
    assert.equal(await page.locator("html").getAttribute("lang"),next);
    assert.equal(await langBtn.getAttribute("aria-label"),label[next]);
    assert.ok(await langBtn.evaluate(e=>e===document.activeElement));
    assert.equal(await page.locator("#compare-checklist input:checked").count(),1);
    // Previous review branch explicitly protects the Turkish article title/lang.
    await page.goto(origin+"/blog/parsiyel-tasimacilik.html?lang="+next,{waitUntil:"domcontentloaded"});
    await page.locator(".lang-switch__btn").waitFor();
    assert.equal(await page.title(),title);
    assert.equal(await page.locator("[data-article-lang]").getAttribute("lang"),"tr");
    assert.equal(await page.locator("html").getAttribute("lang"),next);
    assert.deepEqual(errors,[]);assert.deepEqual(posts,[]);assert.deepEqual(blocked,[]);
    console.log("PASS",browser.version(),width,lang,"ARIA/service IDs, direct/hash/history/nav links, focus offsets, service retained on guide, selected topics, language Escape+focus, article title and content language; no external/POST/errors");
   }finally{await ctx.close()}
  }
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exit(1)});
