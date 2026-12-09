import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,readFile,rm,access} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {build} from '../scripts/build.mjs';
import {createSeedDraft,toContent} from '../src/model.mjs';
import {renderPage} from '../src/render.mjs';
import {robotsTxt,llmsTxt,llmsFullTxt} from '../src/discovery.mjs';
const graph=html=>JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];

test('reused outputs retire hidden projects and all preview discovery artifacts',async()=>{
  const dir=await mkdtemp(path.join(os.tmpdir(),'seo-reuse-'));
  try{
    await build({outputDir:dir});
    const draft=createSeedDraft();draft.entries.find(e=>e.id==='hydra').visible=false;
    await build({outputDir:dir,content:toContent(draft),basePath:'/admin/preview/test/'});
    for(const file of ['projects/hydra/index.html','robots.txt','sitemap.xml','llms.txt','llms-full.txt','opensearch.xml','manifest.webmanifest','fcbb5367a40c46c39580b84b9b3181be.txt'])await assert.rejects(access(path.join(dir,file)),file);
    const html=await readFile(path.join(dir,'index.html'),'utf8');
    assert.doesNotMatch(html,/rel="(?:manifest|search|describedby)"/);
    assert.match(html,/name="robots" content="noindex, nofollow"/);
    assert.match(html,/rel="canonical" href="https:\/\/www.miggyrivera.tech\//);
  }finally{await rm(dir,{recursive:true,force:true});}
});

test('all named crawler groups exclude owner paths',()=>{
  for(const group of robotsTxt().split(/\n\n/).filter(g=>g.includes('User-agent:'))){
    assert.match(group,/Disallow: \/admin\//);assert.match(group,/Disallow: \/api\//);
  }
});

test('agent-facing documents retain sample qualifications',()=>{
  const draft=createSeedDraft();draft.entries.find(e=>e.collection==='credentials').sample=true;
  const content=toContent(draft);
  for(const text of [llmsTxt(content,content.routes),llmsFullTxt(content,content.routes)])assert.match(text,/Sample entry \(illustrative\)/);
});

test('publisher forwards a release timestamp to the builder',async()=>{
  const {Publisher}=await import('../server/publisher.mjs');
  const root=await mkdtemp(path.join(os.tmpdir(),'seo-stamp-'));
  const stamp='2026-10-31T00:00:00.000Z';
  try{
    let observed;
    const publisher=await new Publisher({root,build:async args=>{observed=args.now;await build(args);}}).init();
    const repo={getDraft:async()=>{const draft=createSeedDraft();draft.entries.find(e=>e.collection==='profile').data.github=null;return draft;},createRelease:async snapshot=>({id:crypto.randomUUID(),created_at:stamp,snapshot}),updateRelease:async()=>{}};
    await publisher.publish(repo);await publisher.waitForIdle();
    assert.equal(publisher.lastError,undefined);assert.equal(observed,stamp);
    const xml=await readFile(path.join(publisher.activeRoot(),'sitemap.xml'),'utf8');
    assert.equal([...xml.matchAll(/<lastmod>(.*?)<\/lastmod>/g)].every(m=>m[1]===stamp),true);
  }finally{await rm(root,{recursive:true,force:true});}
});

test('credentials use visible evidence, safe absolute URLs, and no guessed expiry',()=>{
  const draft=createSeedDraft(),item=draft.entries.find(e=>e.collection==='credentials');
  item.sample=false;item.data.url='/assets/resume.pdf';item.data.date='Expires May 6, 2031';
  const html=renderPage('/credentials/',toContent(draft));
  const credential=graph(html).find(n=>n['@type']==='EducationalOccupationalCredential'&&n.name===item.data.name);
  assert.ok(credential);assert.equal(credential.url,'https://www.miggyrivera.tech/assets/resume.pdf');
  assert.equal(credential.expires,'2031-05-06');assert.ok(html.includes('href="/assets/resume.pdf"'));
  item.sample=true;assert.ok(!graph(renderPage('/credentials/',toContent(draft))).some(n=>n['@type']==='EducationalOccupationalCredential'&&n.name===item.data.name));
  item.sample=false;item.data.date='Expires someday';assert.equal(graph(renderPage('/credentials/',toContent(draft))).find(n=>n.name===item.data.name)?.expires,undefined);
});

test('new destinations are discoverable and project schema matches source code',()=>{
  const data=toContent(createSeedDraft()),home=renderPage('/',data),html=renderPage('/projects/aws-website/',data);
  assert.match(home,/href="\/links\/"/);assert.match(home,/<link rel="search" type="application\/opensearchdescription\+xml"/);
  assert.match(home,/srcset="\/assets\/stage-speaking-640\.jpg 640w, \/assets\/stage-speaking-1033\.jpg 1033w"/);
  const preview=renderPage('/',{...data,basePath:'/admin/preview/test/'});
  assert.match(preview,/srcset="\/admin\/preview\/test\/assets\/stage-speaking-640\.jpg/);
  assert.match(html,/<article/);
  assert.ok(graph(html).some(n=>n['@type']==='SoftwareSourceCode'&&n.codeRepository));
  assert.deepEqual(graph(html).find(n=>n['@type']==='BreadcrumbList').itemListElement.map(n=>n.name),['Home','Projects','AWS Website']);
});

test('output normalizes legacy logos without mutating input or losing calendar data',async()=>{
  const dir=await mkdtemp(path.join(os.tmpdir(),'seo-logos-'));
  try{
    const data=toContent(createSeedDraft()),before=structuredClone(data);
    await build({outputDir:dir,content:data});assert.deepEqual(data,before);
    for(const route of data.routes){const html=await readFile(path.join(dir,route.path,'index.html'),'utf8');assert.doesNotMatch(html,/\.jfif/);}
  }finally{await rm(dir,{recursive:true,force:true});}
});
