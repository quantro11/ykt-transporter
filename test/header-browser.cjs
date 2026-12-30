const assert=require("node:assert/strict"), fs=require("node:fs"), path=require("node:path"),http=require("node:http");
const {chromium}=require("playwright");
const root=path.resolve(__dirname,".."),outDir=process.env.EVIDENCE_DIR||"/tmp";
const mime={".html":"text/html; charset=utf-8",".css":"text/css",".js":"application/javascript",".wasm":"application/wasm",".json":"application/json",".woff2":"font/woff2",".svg":"image/svg+xml",".png":"image/png",".jpg":"image/jpeg",".ico":"image/x-icon",".webmanifest":"application/manifest+json"};
const server=http.createServer((req,res)=>{
 let u;try{u=decodeURIComponent(new URL(req.url,"http://localhost").pathname)}catch{return res.writeHead(400).end()}
 const file=path.resolve(root,"."+u);if(req.method!=="GET"||!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return res.writeHead(404).end();
 res.setHeader("Content-Type",mime[path.extname(file)]||"application/octet-stream");fs.createReadStream(file).pipe(res);
});
(async()=>{
 await new Promise(r=>server.listen(0,"127.0.0.1",r));const origin="http://127.0.0.1:"+server.address().port;
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN||"/tmp/chromium",headless:true,args:["--no-sandbox","--disable-dev-shm-usage","--disable-gpu"]});
 const baseline=process.env.BASELINE==="1";
 try{
  for(const width of [320,360,390,768,1440])for(const lang of ["tr","en","de"]){
   if(process.env.ONLY&&process.env.ONLY!==width+"-"+lang)continue;
   const ctx=await browser.newContext({viewport:{width,height:800},serviceWorkers:"block",reducedMotion:"reduce"});
   const external=[],errors=[],posts=[];
   await ctx.route("**/*",r=>{if(new URL(r.request().url()).origin===origin)return r.continue();external.push(r.request().url());return r.abort();});
   try{
    const page=await ctx.newPage();page.on("pageerror",e=>errors.push(String(e)));page.on("request",r=>{if(r.method()!=="GET")posts.push(r.method())});
    await page.goto(origin+"/cozumler.html?lang="+lang+"&theme="+(lang==="de"?"dark":"light"),{waitUntil:"domcontentloaded"});
    await page.locator(".lang-switch__btn").waitFor();
    const dismiss=page.locator(".privacy-bar button");if(await dismiss.count())await dismiss.click();
    // Wait for actual local fonts before measuring the brand and controls.
    await page.evaluate(()=>document.fonts.ready);
    const bounds=await page.evaluate(()=>{
      const sels=[".site-header .brand",".lang-switch__btn",".theme-toggle",".burger",".head-phone",".site-header__cta .btn"];
      const rect=(e)=>{const r=e.getBoundingClientRect();return {l:r.left,r:r.right,w:r.width,h:r.height}};
      return {view:innerWidth,doc:document.documentElement.scrollWidth,
        controls:sels.flatMap(sel=>{const e=document.querySelector(sel);return e&&e.getClientRects().length?[{sel,...rect(e)}]:[];}),
        navVisibility:getComputedStyle(document.querySelector(".nav")).visibility,
        nav:rect(document.querySelector(".nav"))
      };
    });
    const bad=bounds.controls.filter(x=>x.l<0||x.r>width+1);
    console.log(baseline?"BASE":"RESULT",width,lang,JSON.stringify(bounds),"clipped",bad.map(x=>x.sel).join(",")||"none");
    if(baseline)continue;
    assert.equal(bad.length,0,JSON.stringify(bad));
    assert.ok(bounds.doc<=width+1);
    for(let i=0;i<bounds.controls.length;i++)for(let j=i+1;j<bounds.controls.length;j++){
      const a=bounds.controls[i],b=bounds.controls[j];assert.ok(Math.min(a.r,b.r)-Math.max(a.l,b.l)<=1,JSON.stringify([a,b]));
    }
    if(width<=1040){
      assert.equal(bounds.navVisibility,"hidden");
      assert.equal(await page.locator(".nav").evaluate(e=>e.inert),true);
      assert.ok(bounds.controls.filter(x=>[".lang-switch__btn",".theme-toggle",".burger"].includes(x.sel)).every(x=>x.h>=44&&x.w>=44));
      const burger=page.locator(".burger");
      const labels={tr:["Menüyü aç","Menüyü kapat"],en:["Open menu","Close menu"],de:["Menü öffnen","Menü schließen"]}[lang];
      assert.equal(await burger.getAttribute("aria-label"),labels[0]);
      await burger.focus();await page.keyboard.press("Enter");
      assert.equal(await burger.getAttribute("aria-label"),labels[1]);
      assert.equal(await burger.getAttribute("aria-expanded"),"true");
      await page.waitForFunction(()=>!!document.activeElement.closest(".nav"),null,{timeout:3000});
      const openRect=await page.locator(".nav").evaluate(e=>({l:e.getBoundingClientRect().left,r:e.getBoundingClientRect().right}));
      assert.ok(openRect.l>=-1&&openRect.r<=width+1);
      // Shift+Tab from first element returns to burger, and wraps to visible last.
      await page.keyboard.press("Shift+Tab");assert.ok(await burger.evaluate(e=>e===document.activeElement));
      await page.keyboard.press("Shift+Tab");assert.ok(await page.evaluate(()=>!!document.activeElement.closest(".nav")));
      await page.keyboard.press("Tab");assert.ok(await burger.evaluate(e=>e===document.activeElement));
      // Open a submenu, close, then prove its previously visible links cannot be focused.
      const parentLink=page.locator(".menu-item-has-children > a").first();
      if(await parentLink.count()){await parentLink.focus();await page.keyboard.press("Enter");assert.ok(await page.locator(".sub-menu.is-open").first().isVisible());}
      await page.keyboard.press("Escape");assert.equal(await burger.getAttribute("aria-expanded"),"false");
      assert.equal(await page.locator(".nav").evaluate(e=>e.inert),true);
      if(await page.locator(".sub-menu.is-open").count())assert.equal(await page.locator(".sub-menu.is-open").first().evaluate(el=>getComputedStyle(el).visibility),"hidden");
      assert.ok(await burger.evaluate(e=>e===document.activeElement));
      // Closed offscreen links are removed from keyboard navigation.
      await page.locator(".site-header .brand").focus();await page.keyboard.press("Tab");
      assert.ok(await page.locator(".lang-switch__btn").evaluate(e=>e===document.activeElement));
      await page.locator(".lang-switch__btn").click();
      const langMenu=await page.locator(".lang-switch__menu").evaluate(e=>({l:e.getBoundingClientRect().left,r:e.getBoundingClientRect().right}));
      assert.ok(langMenu.l>=-1&&langMenu.r<=width+1);
      await page.locator(".lang-switch__btn").click();
      await burger.focus();await page.keyboard.press("Enter");await page.keyboard.press("Escape");
      if(width===768&&lang==="en"){
        await burger.focus();await page.keyboard.press("Enter");
        await page.waitForFunction(()=>!!document.activeElement.closest(".nav"));
        await page.setViewportSize({width:1440,height:800});
        await page.waitForFunction(()=>!document.body.classList.contains("menu-open")&&!document.querySelector(".nav").inert);
        await page.setViewportSize({width:768,height:800});
        await page.waitForFunction(()=>document.querySelector(".nav").inert&&getComputedStyle(document.querySelector(".nav")).visibility==="hidden");
        console.log("RESIZE mobile drawer to desktop and back PASS");
      }
      if(width===320||width===390)await page.screenshot({path:path.join(outDir,"header-"+width+"-"+lang+".png")});
    }else{
      assert.equal(bounds.navVisibility,"visible");assert.equal(await page.locator(".burger").isVisible(),false);
      assert.ok(bounds.nav.l>=0&&bounds.nav.r<=width+1);
      await page.locator(".site-header .brand").focus();await page.keyboard.press("Tab");
      assert.ok(await page.evaluate(()=>!!document.activeElement.closest(".nav")));
    }
    if(width===360){
      await page.locator("#compare-title").evaluate(e=>e.scrollIntoView({block:"start",behavior:"instant"}));
      await page.locator(".site-header.is-stuck").waitFor();
      await page.waitForFunction(()=>document.querySelector(".site-header").getBoundingClientRect().top>=-1);
      const sticky=await page.locator(".site-header__cta").evaluate(e=>[...e.querySelectorAll(".lang-switch__btn,.theme-toggle,.burger")].map(x=>({l:x.getBoundingClientRect().left,r:x.getBoundingClientRect().right,h:x.getBoundingClientRect().height})));
      assert.ok(sticky.every(x=>x.l>=0&&x.r<=width+1&&x.h>=44));
      const burger=page.locator(".burger");await burger.focus();await page.keyboard.press("Enter");
      await page.waitForFunction(()=>!!document.activeElement.closest(".nav"),null,{timeout:3000});
      assert.ok(await page.locator(".site-header__cta").evaluate(e=>[...e.querySelectorAll(".lang-switch__btn,.theme-toggle")].every(x=>getComputedStyle(x).color==="rgb(255, 255, 255)"||getComputedStyle(x).color==="rgb(242, 244, 255)")));
      await page.screenshot({path:path.join(outDir,"sticky-menu-"+lang+".png")});
      await page.keyboard.press("Escape");assert.ok(await burger.evaluate(e=>e===document.activeElement));
      await page.screenshot({path:path.join(outDir,"sticky-header-"+lang+".png")});
      console.log("STICKY",width,lang,JSON.stringify(sticky),"drawer open/close PASS");
    }
    assert.deepEqual(posts,[]);assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
   }finally{await ctx.close();}
  }
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exit(1)});
