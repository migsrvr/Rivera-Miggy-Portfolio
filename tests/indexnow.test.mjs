import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,writeFile,rm} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {indexNowPayload,pingIndexNow} from '../scripts/indexnow.mjs';

const KEY='fcbb5367a40c46c39580b84b9b3181be';
const sitemap=`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://www.miggyrivera.tech/</loc></url>
  <url><loc>https://www.miggyrivera.tech/projects/</loc></url>
  <url><loc>https://www.miggyrivera.tech/projects/aws-website/</loc></url>
  <url><loc>https://www.miggyrivera.tech/</loc></url>
</urlset>`;
const quiet={log(){},warn(){}};
const liveThen=post=>async(url,init)=>init.method==='GET'?new Response(url.endsWith('/sitemap.xml')?sitemap:KEY):post(url,init);

async function release(files={}){
  const site=await mkdtemp(path.join(os.tmpdir(),'portfolio-indexnow-'));
  for(const [name,body] of Object.entries(files))await writeFile(path.join(site,name),body);
  return site;
}

test('the IndexNow payload names the host, key location, and every unique URL',()=>{
  const payload=indexNowPayload({keyFile:KEY+'.txt',sitemap});
  assert.equal(payload.host,'www.miggyrivera.tech');
  assert.equal(payload.key,KEY);
  assert.equal(payload.keyLocation,'https://www.miggyrivera.tech/'+KEY+'.txt');
  assert.deepEqual(payload.urlList,['https://www.miggyrivera.tech/','https://www.miggyrivera.tech/projects/','https://www.miggyrivera.tech/projects/aws-website/']);
  assert.equal(indexNowPayload({keyFile:KEY+'.txt',sitemap:'<urlset></urlset>'}),null,'an empty sitemap has nothing to submit');
});

test('a production ping posts the sitemap URLs and tolerates a rejection',async()=>{
  const site=await release({[KEY+'.txt']:KEY+'\n','sitemap.xml':sitemap});
  const calls=[];
  try{
    const ok=await pingIndexNow(site,{log:quiet,fetchImpl:liveThen(async (url,init)=>{calls.push({url,init});return new Response('', {status:202});})});
    assert.deepEqual(ok,{status:'ok',code:202,count:3});
    assert.equal(calls[0].url,'https://api.indexnow.org/indexnow');
    assert.equal(calls[0].init.method,'POST');
    assert.equal(calls[0].init.headers['Content-Type'],'application/json; charset=utf-8');
    const body=JSON.parse(calls[0].init.body);
    assert.equal(body.key,KEY);
    assert.equal(body.keyLocation,'https://www.miggyrivera.tech/'+KEY+'.txt');
    assert.equal(body.urlList.length,3);

    const rejected=await pingIndexNow(site,{log:quiet,fetchImpl:liveThen(async ()=>new Response('', {status:422,statusText:'Unprocessable Entity'}))});
    assert.equal(rejected.status,'warning');
    assert.equal(rejected.code,422);

    const thrown=await pingIndexNow(site,{log:quiet,fetchImpl:liveThen(async ()=>{throw new Error('offline');})});
    assert.equal(thrown.status,'warning');
    assert.equal(thrown.error,'offline');
  }finally{await rm(site,{recursive:true,force:true});}
});

test('previews and incomplete releases never contact IndexNow',async()=>{
  let calls=0;
  const fetchImpl=async ()=>{calls++;return new Response('',{status:200});};
  const site=await release({[KEY+'.txt']:KEY+'\n','sitemap.xml':sitemap});
  const bare=await release({});
  try{
    assert.deepEqual(await pingIndexNow(site,{preview:true,fetchImpl,log:quiet}),{skipped:'preview'});
    assert.deepEqual(await pingIndexNow(site,{skipDomain:true,fetchImpl,log:quiet}),{skipped:'awaiting promotion'});
    assert.deepEqual(await pingIndexNow(bare,{fetchImpl,log:quiet}),{skipped:'no key file'});
    assert.equal(calls,0);
  }finally{await rm(site,{recursive:true,force:true});await rm(bare,{recursive:true,force:true});}
});

test('canonical release mismatches, bad keys, and inaccessible releases never submit',async()=>{
  const site=await release({[KEY+'.txt']:KEY,'sitemap.xml':sitemap});
  try{
    for(const mismatch of ['sitemap','key','offline','404']){
      let posts=0;
      const result=await pingIndexNow(site,{log:quiet,fetchImpl:async(url,init)=>{
        if(init.method==='POST'){posts++;return new Response('',{status:202});}
        if(mismatch==='offline')throw Error('offline');
        if(mismatch==='404')return new Response('',{status:404});
        return new Response(url.endsWith('/sitemap.xml')?(mismatch==='sitemap'?'old release':sitemap):(mismatch==='key'?'wrong key':KEY));
      }});
      assert.equal(result.status,'warning',mismatch);assert.equal(posts,0,mismatch);
    }
    await writeFile(path.join(site,KEY+'.txt'),'wrong');
    const result=await pingIndexNow(site,{log:quiet,fetchImpl:async()=>assert.fail('bad local key must not trigger a fetch')});
    assert.equal(result.status,'warning');
    assert.equal((await pingIndexNow(path.join(site,'missing'),{log:quiet})).status,'warning');
  }finally{await rm(site,{recursive:true,force:true});}
});

test('IndexNow rejects mixed or noncanonical sitemap origins',()=>{
  assert.throws(()=>indexNowPayload({keyFile:KEY+'.txt',sitemap:sitemap.replace('https://www.miggyrivera.tech/projects/','https://evil.example/projects/')}),/canonical/);
});

test('a release missing its sitemap is skipped rather than deployed loudly',async()=>{
  const site=await release({[KEY+'.txt']:KEY+'\n'});
  try{
    assert.deepEqual(await pingIndexNow(site,{fetchImpl:async ()=>new Response('',{status:200}),log:quiet}),{skipped:'no sitemap'});
  }finally{await rm(site,{recursive:true,force:true});}
});
