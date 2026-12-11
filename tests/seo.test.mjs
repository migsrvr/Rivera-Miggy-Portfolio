import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,readFile,readdir,rm} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {createSeedDraft,toContent,getRoutes} from '../src/model.mjs';
import {renderPage} from '../src/render.mjs';
import {build} from '../scripts/build.mjs';

const SITE = 'https://www.miggyrivera.tech/';

function jsonLd(html){
  return [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(match=>JSON.parse(match[1]));
}
function graph(html){
  return jsonLd(html).flatMap(doc=>doc['@graph']||[doc]);
}
function textOf(html,tag){
  const match=html.match(new RegExp('<'+tag+'[^>]*>([\\s\\S]*?)</'+tag+'>'));
  return match?match[1].replace(/<[^>]+>/g,'').trim():'';
}

test('build emits discovery files for production builds only',async()=>{
  const root=await mkdtemp(path.join(os.tmpdir(),'portfolio-seo-'));
  try{
    await build({outputDir:root,now:'2026-10-31T00:00:00.000Z'});
    for(const file of ['robots.txt','sitemap.xml','llms.txt','llms-full.txt']){
      const value=await readFile(path.join(root,file),'utf8');
      assert.ok(value.length>100,file+' is substantive');
    }
    const preview=await mkdtemp(path.join(os.tmpdir(),'portfolio-seo-preview-'));
    try{
      await build({outputDir:preview,basePath:'/admin/preview/test/'});
      for(const file of ['robots.txt','sitemap.xml','llms.txt','llms-full.txt']){
        await assert.rejects(readFile(path.join(preview,file),'utf8'),file+' must not exist in a preview');
      }
    }finally{await rm(preview,{recursive:true,force:true});}
  }finally{await rm(root,{recursive:true,force:true});}
});

test('IndexNow key file ships at the release root and matches its filename',async()=>{
  const root=await mkdtemp(path.join(os.tmpdir(),'portfolio-indexnow-'));
  try{
    await build({outputDir:root});
    const keys=(await readdir(root)).filter(entry=>/^[0-9a-f]{8,128}\.txt$/i.test(entry));
    assert.equal(keys.length,1,'one IndexNow key file at the release root');
    const key=path.basename(keys[0],'.txt'),value=(await readFile(path.join(root,keys[0]),'utf8')).trim();
    assert.ok(/^[0-9a-f]{8,128}$/i.test(key));
    assert.equal(value,key,'the key file contains its own name so search engines can verify it');
  }finally{await rm(root,{recursive:true,force:true});}
});

test('sitemap lists every route exactly once with absolute trailing-slash URLs',async()=>{  const root=await mkdtemp(path.join(os.tmpdir(),'portfolio-sitemap-'));
  try{
    await build({outputDir:root,now:'2026-10-31T00:00:00.000Z'});
    const xml=await readFile(path.join(root,'sitemap.xml'),'utf8');
    assert.match(xml,/^<\?xml version="1\.0" encoding="UTF-8"\?>/);
    assert.match(xml,/xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9"/);
    const locs=[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
    const expected=getRoutes(toContent(createSeedDraft())).map(route=>new URL(route.path,SITE).href);
    assert.deepEqual(locs,expected);
    assert.equal(new Set(locs).size,locs.length,'no duplicate locations');
    for(const loc of locs){assert.ok(loc.startsWith(SITE),loc+' uses the canonical origin');assert.ok(loc.endsWith('/'),loc+' uses a trailing slash');}
    assert.deepEqual([...xml.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map(m=>m[1]),locs.map(()=>'2026-10-31T00:00:00.000Z'));
  }finally{await rm(root,{recursive:true,force:true});}
});

test('robots allows each target browser crawler and points at the sitemap',async()=>{
  const root=await mkdtemp(path.join(os.tmpdir(),'portfolio-robots-'));
  try{
    await build({outputDir:root});
    const robots=await readFile(path.join(root,'robots.txt'),'utf8');
    for(const bot of ['Googlebot','bingbot','Applebot','Applebot-Extended','Bravebot','Google-Extended','OAI-SearchBot','PerplexityBot']){
      assert.match(robots,new RegExp('User-agent: '+bot+'\\n','i'),bot+' has its own group');
    }
    assert.match(robots,/Allow: \//);
    assert.match(robots,/Disallow: \/admin\//);
    assert.match(robots,/Disallow: \/api\//);
    assert.match(robots,/Sitemap: https:\/\/www\.miggyrivera\.tech\/sitemap\.xml/);
    assert.doesNotMatch(robots,/Disallow: \/$/m,'the public site is not blocked');
  }finally{await rm(root,{recursive:true,force:true});}
});

test('llms.txt opens with a heading and links every public route',async()=>{
  const root=await mkdtemp(path.join(os.tmpdir(),'portfolio-llms-'));
  try{
    await build({outputDir:root});
    const text=await readFile(path.join(root,'llms.txt'),'utf8');
    assert.match(text,/^# Miggy Rivera\n/);
    assert.match(text,/^## Pages$/m);
    for(const route of getRoutes(toContent(createSeedDraft()))){
      assert.ok(text.includes('('+new URL(route.path,SITE).href+')'),route.path+' is linked');
    }
    const full=await readFile(path.join(root,'llms-full.txt'),'utf8');
    assert.ok(full.length>text.length);
    assert.ok(full.length<80_000);
  }finally{await rm(root,{recursive:true,force:true});}
});

test('every page carries parseable JSON-LD describing one Person',()=>{
  const content=toContent(createSeedDraft());
  for(const route of getRoutes(content)){
    const html=renderPage(route.path,content);
    const nodes=graph(html);
    assert.ok(nodes.length>0,route.path+' has structured data');
    const person=nodes.find(node=>node['@type']==='Person');
    assert.ok(person,route.path+' describes a Person');
    assert.equal(person.name,'Miggy Rivera');
    assert.deepEqual(person.alternateName,['Miggy G. Rivera','migsrvr']);
    assert.ok(person['@id'].startsWith(SITE),person['@id']+' is absolute');
    assert.deepEqual(person.sameAs,['https://github.com/migsrvr','https://www.linkedin.com/in/miggy-rivera-b20047296/']);
    const website=nodes.find(node=>node['@type']==='WebSite');
    assert.ok(website,route.path+' describes the WebSite');
    assert.equal(website.url,SITE);
    for(const doc of jsonLd(html))assert.equal(doc['@context'],'https://schema.org');
    const ids=[];const walk=value=>{if(Array.isArray(value))return value.forEach(walk);if(value&&typeof value==='object'){if(typeof value['@id']==='string')ids.push(value['@id']);Object.values(value).forEach(walk);}};
    nodes.forEach(walk);
    for(const id of ids)assert.ok(id.startsWith(SITE),id+' is absolute');
    if(route.path==='/'||route.path==='/links/')assert.equal(person.name,textOf(html,'h1').replace(/\.$/,''));
  }
});

test('every page carries canonical, share image, icons, manifest and OpenSearch',()=>{
  const content=toContent(createSeedDraft());
  for(const route of getRoutes(content)){
    const html=renderPage(route.path,content);
    const expected=new URL(route.path,SITE).href;
    assert.equal((html.match(/rel="canonical"/g)||[]).length,1,route.path+' has one canonical');
    assert.ok(html.includes('<link rel="canonical" href="'+expected+'">'));
    assert.match(html,/<meta property="og:image" content="https:\/\/www\.miggyrivera\.tech\/assets\/og-default\.png">/);
    assert.match(html,/<meta property="og:image:alt" content="[^"]+">/);
    assert.match(html,/<meta name="twitter:card" content="summary_large_image">/);
    assert.match(html,/<meta name="twitter:image" content="https:\/\/www\.miggyrivera\.tech\/assets\/og-default\.png">/);
    assert.match(html,/<link rel="apple-touch-icon" href="\/assets\/apple-touch-icon\.png"/);
    assert.match(html,/<link rel="manifest" href="\/manifest\.webmanifest">/);
    assert.match(html,/<link rel="search" type="application\/opensearchdescription\+xml"/);
    assert.match(html,/<link rel="describedby" type="text\/markdown" href="\/llms\.txt">/);
  }
});

test('each visible project has its own page and hidden projects do not',()=>{
  const draft=createSeedDraft();
  const content=toContent(draft);
  const routes=getRoutes(content);
  for(const project of content.deployed){
    const routePath='/projects/'+project.id+'/';
    assert.ok(routes.some(route=>route.path===routePath),routePath+' is routed');
    const html=renderPage(routePath,content);
    assert.equal((html.match(/<h1[\s>]/g)||[]).length,1,routePath+' has one h1');
    assert.ok(html.includes(project.title),routePath+' names the project');
    if(project.purpose)assert.ok(html.includes(project.purpose),routePath+' states the purpose');
    assert.ok(html.includes('<link rel="canonical" href="'+new URL(routePath,SITE).href+'">'));
    const creative=graph(html).find(node=>['CreativeWork','SoftwareSourceCode'].includes(node['@type']));
    assert.ok(creative,routePath+' describes a CreativeWork');
    assert.equal(creative.name,project.title);
    assert.ok(creative.author['@id'].startsWith(SITE));
  }
  const hidden=createSeedDraft();
  hidden.entries.find(entry=>entry.id==='hydra').visible=false;
  const hiddenContent=toContent(hidden);
  assert.ok(!getRoutes(hiddenContent).some(route=>route.path==='/projects/hydra/'));
  assert.throws(()=>renderPage('/projects/hydra/',hiddenContent),/Unknown route/);
});

test('the links route lists both profiles with rel=me and appears in the sitemap',async()=>{
  const content=toContent(createSeedDraft());
  const routes=getRoutes(content);
  assert.ok(routes.some(route=>route.path==='/links/'));
  const html=renderPage('/links/',content);
  assert.equal((html.match(/<h1[\s>]/g)||[]).length,1);
  assert.match(html,/<a[^>]+rel="me[^"]*"[^>]+href="https:\/\/github\.com\/migsrvr"/);
  assert.match(html,/<a[^>]+rel="me[^"]*"[^>]+href="https:\/\/www\.linkedin\.com\/in\/miggy-rivera-b20047296\/"/);
  const root=await mkdtemp(path.join(os.tmpdir(),'portfolio-links-'));
  try{
    await build({outputDir:root});
    const xml=await readFile(path.join(root,'sitemap.xml'),'utf8');
    assert.ok(xml.includes('<loc>https://www.miggyrivera.tech/links/</loc>'));
  }finally{await rm(root,{recursive:true,force:true});}
});
