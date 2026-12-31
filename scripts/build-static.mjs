import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const ROOT_FILES=['index.html','404.html','offline.html','kurumsal.html','cozumler.html','filomuz.html','blog.html','iletisim.html','kvkk.html','favicon.ico','humans.txt','llms.txt','robots.txt','sitemap.xml','manifest.webmanifest','sw.js','.well-known/security.txt','wasm/ykt_logistics_core.wasm'];
const DIRS={blog:new Set(['.html']),css:new Set(['.css']),js:new Set(['.js']),'assets/fonts':new Set(['.woff2']),'assets/img':new Set(['.jpg','.png','.svg','.webp']),'assets/models':new Set(['.glb']),'assets/vendor':new Set(['.js','.css'])};
export function publicFiles(){
 let names=[...ROOT_FILES];
 for(const [dir,ext] of Object.entries(DIRS)){
  const items=fs.readdirSync(path.join(root,dir),{withFileTypes:true});
  for(const entry of items){if(entry.isSymbolicLink()||!entry.isFile()||!ext.has(path.extname(entry.name)))throw new Error('Unexpected public asset: '+dir+'/'+entry.name);names.push(dir+'/'+entry.name)}
 }
 for(const name of names){const source=path.join(root,name);if(!fs.lstatSync(source).isFile()||fs.lstatSync(source).isSymbolicLink())throw new Error('Unsafe public source: '+name)}
 return names.sort();
}
export function buildStatic(out=path.join(root,'public')){
 const names=publicFiles();
 if(fs.existsSync(out)){
  if(!fs.lstatSync(out).isDirectory()||fs.lstatSync(out).isSymbolicLink())throw Error('Output is not a real directory');
  // Only replace a build output containing known public files; fail rather than delete an unexpected file.
  const walk=(dir,prefix='')=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(v=>{let n=prefix+v.name;return v.isDirectory()&&!v.isSymbolicLink()?walk(path.join(dir,v.name),n+'/'):[n]});
  const prior=walk(out);if(prior.some(n=>!names.includes(n)))throw Error('Output has unexpected paths; refusing to overwrite');
 }
 const stage=fs.mkdtempSync(path.join(path.dirname(out),'.ykt-static-'));
 try{
  for(const name of names){const dest=path.join(stage,name);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(path.join(root,name),dest)}
  if(fs.existsSync(out))fs.rmSync(out,{recursive:true});
  fs.renameSync(stage,out);return names;
 }finally{if(fs.existsSync(stage))fs.rmSync(stage,{recursive:true,force:true})}
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))console.log('Static output ready:',buildStatic().length,'public files');
