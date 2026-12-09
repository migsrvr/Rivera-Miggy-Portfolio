import {mkdir,cp,writeFile,readFile,stat,readdir,rm} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {createSeedDraft,toContent,getRoutes} from '../src/model.mjs';
import {renderPage,escapeHtml} from '../src/render.mjs';
import {robotsTxt,sitemapXml,llmsTxt,llmsFullTxt,openSearchXml,manifestJson} from '../src/discovery.mjs';

const discoveryFiles=['robots.txt','sitemap.xml','llms.txt','llms-full.txt','opensearch.xml','manifest.webmanifest'];
const legacyLogos=new Map(['aws_student_builder_group_jru_logo','top_realty_corporation_logo','WorkFlowPH','flyrank_logo'].map(name=>[`/assets/${name}.jfif`,`/assets/${name}.png`]));
function normalizeLogos(value){
  if(typeof value==='string')return legacyLogos.get(value)||value;
  if(Array.isArray(value))return value.map(normalizeLogos);
  if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).map(([k,v])=>[k,normalizeLogos(v)]));
  return value;
}

export async function build({content=toContent(createSeedDraft()),outputDir,basePath='/',assetFiles=[],now=new Date()}={}){
  if(!/^\/(?:[a-zA-Z0-9_-]+\/)*$/.test(basePath))throw new Error('Invalid basePath');
  const root=path.dirname(path.dirname(fileURLToPath(import.meta.url))),dist=path.resolve(outputDir||path.join(root,'dist'));
  const uploads=assetFiles.map(asset=>{
    if(!/^\/assets\/uploads\/[a-zA-Z0-9_-]+\.[a-zA-Z0-9]+$/.test(asset.path)||!Buffer.isBuffer(asset.bytes)||!asset.bytes.length)throw new Error('Invalid build asset');
    return {target:path.join(dist,asset.path),bytes:asset.bytes};
  });
  const snapshot={...normalizeLogos(content),basePath},routes=getRoutes(snapshot);
  for(const route of routes)if(!/^\/(?:[a-z0-9-]+\/)*$/.test(route.path))throw new Error('Invalid route path');
  await mkdir(dist,{recursive:true});
  await rm(path.join(dist,'projects'),{recursive:true,force:true});
  for(const file of discoveryFiles)await rm(path.join(dist,file),{force:true});
  await cp(path.join(root,'public'),dist,{recursive:true});
  if(basePath!=='/')for(const file of await readdir(dist))if(discoveryFiles.includes(file)||/^[0-9a-f]{8,128}\.txt$/i.test(file))await rm(path.join(dist,file),{force:true});
  await rm(path.join(dist,'gallery'),{recursive:true,force:true});
  const experienceDir=path.join(dist,'experience');
  await mkdir(experienceDir,{recursive:true});
  for(const entry of await readdir(experienceDir,{withFileTypes:true}))if(entry.isDirectory())await rm(path.join(experienceDir,entry.name),{recursive:true,force:true});
  for(const file of ['styles.css','client.mjs','media.mjs','assistant.mjs','experience.mjs','calendar.mjs'])await cp(path.join(root,'src',file),path.join(dist,file));
  for(const asset of uploads){await mkdir(path.dirname(asset.target),{recursive:true});await writeFile(asset.target,asset.bytes);}
  const prefix=value=>basePath+value.slice(1);
  const cssPath=path.join(dist,'styles.css'),css=await readFile(cssPath,'utf8');
  await writeFile(cssPath,css.replace(/url\((['"]?)(\/assets\/[^)'"?#]+)\1\)/g,(_,quote,value)=>'url('+quote+prefix(value)+quote+')'));
  const localAssets=new Set(['/media.mjs','/assistant.mjs','/experience.mjs','/calendar.mjs','/assets/stage-speaking-640.jpg','/assets/stage-speaking-1033.jpg']);
  for(const route of routes){
    const html=renderPage(route.path,snapshot),target=path.join(dist,route.path,'index.html');
    await mkdir(path.dirname(target),{recursive:true});await writeFile(target,html);
    for(const match of html.matchAll(/(?:href|src)="([^"?#]+)(?:[?#][^"]*)?"/g)){
      const value=match[1];if(value.startsWith(basePath)){const local='/'+value.slice(basePath.length);if(/^\/(?:assets\/|styles\.css$|client\.mjs$)/.test(local))localAssets.add(local);}
    }
  }
  // Discovery files describe the production origin, so previews never emit them.
  if(basePath==='/'){
    await writeFile(path.join(dist,'robots.txt'),robotsTxt());
    await writeFile(path.join(dist,'sitemap.xml'),sitemapXml(routes,{lastmod:now}));
    await writeFile(path.join(dist,'llms.txt'),llmsTxt(snapshot,routes));
    await writeFile(path.join(dist,'llms-full.txt'),llmsFullTxt(snapshot,routes));
    await writeFile(path.join(dist,'opensearch.xml'),openSearchXml());
    await writeFile(path.join(dist,'manifest.webmanifest'),manifestJson());
  }
  for(const match of css.matchAll(/url\(['"]?(\/assets\/[^)'"?#]+)['"]?\)/g))localAssets.add(match[1]);
  const e=escapeHtml;
  await writeFile(path.join(dist,'404.html'),`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Page not found</title><meta name="color-scheme" content="dark"><link rel="stylesheet" href="${e(prefix('/styles.css'))}"></head><body><main class="page-shell not-found"><h1>Page not found.</h1><p>This page may have moved.</p><a class="text-link" href="${e(basePath)}">Back to home<img class="icon" src="${e(prefix('/assets/arrow-right.svg'))}" width="14" height="14" alt=""></a></main></body></html>`);
  for(const asset of localAssets){if(asset.includes('..')||asset.includes('\\'))throw new Error('Unsafe asset path');const info=await stat(path.join(dist,asset));if(!info.isFile()||!info.size)throw new Error('Missing/empty asset '+asset);}
  console.log(`Built ${routes.length} pages; verified ${localAssets.size} local asset references.`);return dist;
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))await build();
