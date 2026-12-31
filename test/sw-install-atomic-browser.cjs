// Local-only, synthetic service-worker failure/retry. No external or user requests.
const assert=require("node:assert/strict");
const http=require("node:http"), fs=require("node:fs"), path=require("node:path");
const {chromium}=require("playwright");
const root=path.resolve(__dirname,"..");
const old=fs.readFileSync(process.env.YKT_V17_SW,"utf8");
const candidate=fs.readFileSync(path.join(root,"sw.js"),"utf8");
const baseline=process.env.BASELINE==="1";
let phase="old", blocked=0;
const mime={".js":"application/javascript",".html":"text/html",".css":"text/css",".wasm":"application/wasm",".png":"image/png",".woff2":"font/woff2",".webmanifest":"application/manifest+json"};
const server=http.createServer((req,res)=>{
 const u=new URL(req.url,"http://localhost");
 res.setHeader("Cache-Control","no-store");
 if(req.method!=="GET")return res.writeHead(405).end();
 if(u.pathname==="/sw.js"){res.setHeader("Content-Type","application/javascript");return res.end(phase==="old"?old:baseline?old.replace("ykt-transporter-v17","ykt-transporter-v18"):candidate);}
 if(phase==="broken"&&u.pathname==="/js/solution-compare.js"){blocked++;return res.writeHead(503).end();}
 if(u.pathname==="/synthetic-unlisted"){return res.writeHead(200,{"Content-Type":"text/plain"}).end("synthetic-public-marker");}
 const file=path.resolve(root,"."+u.pathname);
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return res.writeHead(404).end();
 res.setHeader("Content-Type",mime[path.extname(file)]||"application/octet-stream");fs.createReadStream(file).pipe(res);
});
(async()=>{
 await new Promise(r=>server.listen(0,"127.0.0.1",r));
 const base="http://127.0.0.1:"+server.address().port;
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN||undefined,args:["--disable-dev-shm-usage","--disable-gpu"]});
 try{
  const ctx=await browser.newContext({serviceWorkers:"allow"});
  await ctx.route("**/*",r=>r.request().url().startsWith(base+"/")?r.continue():r.abort());
  const page=await ctx.newPage();
  await page.goto(base+"/offline.html");
  await page.evaluate(async()=>{await navigator.serviceWorker.register("/sw.js",{updateViaCache:"none"});await navigator.serviceWorker.ready;});
  await page.waitForFunction(()=>navigator.serviceWorker.controller?.state==="activated");
  await page.waitForFunction(async()=>!!await caches.match("/js/solution-compare.js",{cacheName:"ykt-transporter-v17"}));
  await page.evaluate(async()=>{await (await caches.open("unrelated-synthetic")).put("/marker",new Response("preserve-me"));});
  phase="broken";
  await page.evaluate(async()=>{const reg=await navigator.serviceWorker.getRegistration();window.updateStates=[];reg.addEventListener("updatefound",()=>{const sw=reg.installing;sw.addEventListener("statechange",()=>window.updateStates.push(sw.state));});try{await reg.update()}catch{}});
  await page.waitForFunction(()=>window.updateStates.some(s=>s==="redundant"||s==="activated"),{},{timeout:20000});
  assert.ok(blocked>0,"failure fixture served");
  const state=await page.evaluate(async()=>({keys:await caches.keys(),marker:await (await caches.match("/marker",{cacheName:"unrelated-synthetic"}))?.text(),old:!!await caches.match("/js/solution-compare.js",{cacheName:"ykt-transporter-v17"}),states:window.updateStates}));
  console.log("FAILED INSTALL",JSON.stringify(state));
  assert.ok(state.old&&state.marker==="preserve-me"&&!state.keys.includes("ykt-transporter-v18"),"failed install must preserve old complete cache and unrelated data");
  // A new update gets a byte-distinct script after recovery; force change on localhost only.
  phase="recovered";
  await page.evaluate(async()=>{const reg=await navigator.serviceWorker.getRegistration();await reg.update()});
  await page.waitForFunction(async()=>{const ks=await caches.keys();return ks.includes("ykt-transporter-v18")&&!ks.includes("ykt-transporter-v17")&&!!await caches.match("/js/solution-compare.js",{cacheName:"ykt-transporter-v18"})},{},{timeout:20000});
  assert.equal(await page.evaluate(async()=>await (await caches.match("/marker",{cacheName:"unrelated-synthetic"})).text()),"preserve-me");
  assert.equal(await page.evaluate(async()=>await (await fetch("/synthetic-unlisted")).text()),"synthetic-public-marker");
  assert.equal(await page.evaluate(async()=>!!await caches.match("/synthetic-unlisted",{cacheName:"ykt-transporter-v18"})),false);
  await ctx.setOffline(true);
  assert.equal(await page.evaluate(async()=> (await fetch("/js/solution-compare.js")).ok),true);
  console.log("PASS Chromium",browser.version(),"v17 failed upgrade preserved, successful v18 retry, unrelated cache retained, unlisted GET never stored, offline guide static available.");
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exit(1)});
