'use strict';
const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const path=require('node:path');const os=require('node:os');
test('static deploy has all runtime files, exact bytes, no source/test/internal output',async()=>{
 const {buildStatic,publicFiles}=await import('../scripts/build-static.mjs');const root=path.resolve(__dirname,'..');const temp=fs.mkdtempSync(path.join(os.tmpdir(),'ykt-build-'));const out=path.join(temp,'public');
 try {const list=buildStatic(out);assert.deepEqual(list,publicFiles());assert.ok(list.includes('index.html'));assert.ok(list.includes('.well-known/security.txt'));assert.ok(list.includes('wasm/ykt_logistics_core.wasm'));
 for(const f of list)assert.deepEqual(fs.readFileSync(path.join(out,f)),fs.readFileSync(path.join(root,f)));
 const sw=fs.readFileSync(path.join(out,'sw.js'),'utf8');for(const [,file] of sw.matchAll(/"\/(?:([^"]+))"/g))if(file!=='')assert.ok(fs.existsSync(path.join(out,file)),file);
 for(const f of ['.git','.github','test','scripts','README.md','package.json','vercel.json','wasm/build_wasm.ps1','wasm/ykt_logistics_core.wat'])assert.equal(fs.existsSync(path.join(out,f)),false,f);
 assert.deepEqual(buildStatic(out),list);fs.writeFileSync(path.join(out,'unexpected.txt'),'sentinel');assert.throws(()=>buildStatic(out),/unexpected/);assert.equal(fs.readFileSync(path.join(out,'unexpected.txt'),'utf8'),'sentinel');
 }finally{fs.rmSync(temp,{recursive:true,force:true})}
});
