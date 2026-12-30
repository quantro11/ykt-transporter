const assert = require("node:assert/strict");
const http = require("node:http"), fs = require("node:fs"), path = require("node:path");
const { chromium } = require("playwright");
const root=path.resolve(__dirname,"..");
const mime={".html":"text/html; charset=utf-8",".css":"text/css",".js":"application/javascript",".wasm":"application/wasm",".json":"application/json",".woff2":"font/woff2",".svg":"image/svg+xml",".png":"image/png",".jpg":"image/jpeg",".ico":"image/x-icon",".webmanifest":"application/manifest+json"};
const server=http.createServer((req,res)=>{
 let url;try{url=decodeURIComponent(new URL(req.url,"http://localhost").pathname);}catch{res.writeHead(400).end();return;}
 const file=path.resolve(root,"."+ (url==="/"?"/index.html":url));
 if(req.method!=="GET"||!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404).end();return;}
 res.setHeader("Content-Type",mime[path.extname(file)]||"application/octet-stream");fs.createReadStream(file).pipe(res);
});
(async()=>{
 await new Promise(r=>server.listen(0,"127.0.0.1",r));const origin="http://127.0.0.1:"+server.address().port;
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN||"/tmp/chromium",headless:true,args:["--no-sandbox","--disable-dev-shm-usage","--disable-gpu"]});
 const evidence=process.env.EVIDENCE_DIR||"/tmp";
 try{
  const profiles=[
    {lang:"tr",width:1280,height:800,theme:"light",label:"FCL / LCL karşılaştır",heading:"Taşıma türlerini yan yana tanıyın."},
    {lang:"en",width:1024,height:768,theme:"light",label:"Compare FCL / LCL",heading:"Understand transport types side by side."},
    {lang:"de",width:360,height:800,theme:"dark",label:"FCL / LCL vergleichen",heading:"Transportarten im direkten Vergleich."},
  ];
  for(const profile of profiles){
   const ctx=await browser.newContext({viewport:{width:profile.width,height:profile.height},serviceWorkers:"block",acceptDownloads:true,reducedMotion:"reduce"});
   const blocked=[],errors=[],nonGet=[];
   await ctx.route("**/*",r=>{if(new URL(r.request().url()).origin===origin)return r.continue();blocked.push(r.request().url());return r.abort();});
   const page=await ctx.newPage();page.on("pageerror",e=>errors.push(String(e)));page.on("request",r=>{if(r.method()!=="GET")nonGet.push(r.method());});
   try{
    await page.goto(origin+"/index.html?lang="+profile.lang+"&theme="+profile.theme,{waitUntil:"domcontentloaded"});
    // Dismiss the pre-existing privacy notice, if present, rather than hiding it via CSS.
    const dismiss=page.locator(".privacy-bar button");if(await dismiss.count())await dismiss.click();
    const entry=page.locator(".guide-entry");await entry.waitFor();
    const sea=entry.locator('a[href$="-sea"]');assert.equal(await sea.textContent(),profile.label);
    await sea.scrollIntoViewIfNeeded();
    const bounds=await entry.evaluate(el=>({w:window.innerWidth,right:el.getBoundingClientRect().right,left:el.getBoundingClientRect().left,buttons:[...el.querySelectorAll("a")].map(a=>({h:a.getBoundingClientRect().height,r:a.getBoundingClientRect().right,l:a.getBoundingClientRect().left}))}));
    assert.ok(bounds.right<=bounds.w+1&&bounds.left>=-1);
    assert.ok(bounds.buttons.every(b=>b.h>=44&&b.r<=bounds.w+1&&b.l>=-1));
    await entry.screenshot({path:path.join(evidence,"home-"+profile.lang+".png")});
    const before=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
    // Keyboard activation from the actual homepage service guide.
    await sea.focus();await Promise.all([page.waitForURL("**/cozumler.html#tasima-karsilastir-sea"),page.keyboard.press("Enter")]);
    await page.locator('#tasima-karsilastir[data-compare-mounted="1"]').waitFor();
    await page.waitForFunction(()=>document.activeElement.id==="compare-title");
    assert.equal(await page.locator("#compare-title").textContent(),profile.heading);
    assert.equal(await page.locator("#compare-first").inputValue(),"fcl");
    assert.equal(await page.locator("#compare-second").inputValue(),"lcl");
    const focusBounds=await page.locator("#compare-title").evaluate(el=>({top:el.getBoundingClientRect().top,bottom:el.getBoundingClientRect().bottom,header:document.querySelector(".site-header").getBoundingClientRect().bottom,height:window.innerHeight}));
    assert.ok(focusBounds.top>=focusBounds.header-1&&focusBounds.bottom<focusBounds.height,JSON.stringify(focusBounds));
    await page.keyboard.press("Tab");assert.equal(await page.evaluate(()=>document.activeElement.id),"compare-first");
    await page.locator("#compare-checklist input").first().check();
    const download=page.waitForEvent("download");await page.locator("#compare-download").click();
    const body=fs.readFileSync(await (await download).path(),"utf8");
    assert.match(body,/FCL.*LCL/s);assert.equal(body.split("\n").filter(l=>l.startsWith("- ")).length,1);
    assert.doesNotMatch(body,/https?:\/\/|@/);
    await page.locator("#compare-reset").click();assert.equal(await page.locator("#compare-first").inputValue(),"fcl");
    assert.equal(await page.locator("#compare-checklist input:checked").count(),0);
    // Direct road anchor also works with browser history and applies only fixed preset.
    await page.goto(origin+"/cozumler.html#tasima-karsilastir-road");
    await page.waitForFunction(()=>document.activeElement.id==="compare-title");
    assert.equal(await page.locator("#compare-first").inputValue(),"ftl");assert.equal(await page.locator("#compare-second").inputValue(),"ltl");
    await page.locator("#compare-checklist input").nth(1).check();
    await page.locator('[data-svc-tab="denizyolu"] button').click();
    await page.locator('[data-svc-panel="denizyolu"] a.guide-inline-link').click();
    await page.waitForFunction(()=>document.activeElement.id==="compare-title");
    assert.equal(await page.locator("#compare-first").inputValue(),"fcl");assert.equal(await page.locator("#compare-second").inputValue(),"lcl");
    assert.equal(await page.locator("#compare-checklist input:checked").count(),1); // no loss on same-page switching.
    assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);
    await page.locator("#compare-title").evaluate(el=>el.focus({preventScroll:true}));
    await page.screenshot({path:path.join(evidence,"guide-"+profile.lang+".png")});
    assert.deepEqual(nonGet,[]);assert.deepEqual(errors,[]);
    console.log("PASS",browser.version(),profile.lang,profile.width,"homepage discovery, locale preservation, keyboard focus + header visibility, note/reset, road/sea same-page presets, unchanged storage, no POST/runtime errors; blocked external:",blocked.length);
   }finally{await ctx.close();}
  }
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exit(1);});
