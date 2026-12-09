import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,readFile,readdir,rm} from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {pathToFileURL} from 'node:url';
import {stageRelease} from '../scripts/stage-vercel.mjs';

test('Vercel staging preserves published pages, isolates function files, and strips unrelated grounding fields',async()=>{
  const root=await mkdtemp(path.join(os.tmpdir(),'portfolio-guide-stage-'));
  try{
    const release=path.join(root,'release'),site=path.join(root,'site');await mkdir(release);await mkdir(path.join(site,'.vercel'),{recursive:true});
    await writeFile(path.join(site,'.vercel','project.json'),'LINK');await writeFile(path.join(site,'old.txt'),'OLD');
    const html='<script id="assistant-data" type="application/json">'+JSON.stringify({profile:{name:'Published owner',github:'https://github.com/published-owner',secret:'PRIVATE'},projects:[{id:'published',title:'Published project',experienceLinks:['PRIVATE']}]})+'</script>';
    await writeFile(path.join(release,'index.html'),html);await writeFile(path.join(release,'BingSiteAuth.xml'),'VERIFICATION');
    await stageRelease(release,site);
    assert.equal(await readFile(path.join(site,'public','index.html'),'utf8'),html);assert.equal(await readFile(path.join(site,'public','BingSiteAuth.xml'),'utf8'),'VERIFICATION');
    assert.deepEqual((await readdir(path.join(site,'public'))).sort(),['BingSiteAuth.xml','index.html']);
    assert.equal(await readFile(path.join(site,'.vercel','project.json'),'utf8'),'LINK');assert.ok(!(await readdir(site)).includes('old.txt'));
    const {default:facts}=await import(pathToFileURL(path.join(site,'guide','portfolio.mjs')));assert.equal(facts.profile.name,'Published owner');assert.doesNotMatch(JSON.stringify(facts),/PRIVATE/);
    assert.equal(typeof (await import(pathToFileURL(path.join(site,'api','guide.mjs')))).default,'function');
    const config=JSON.parse(await readFile(path.join(site,'vercel.json'),'utf8'));assert.equal(config.outputDirectory,'public');assert.equal(config.functions['api/guide.mjs'].maxDuration,30);
    assert.equal(config.functions['api/github-activity.mjs'].maxDuration,15);
    const activityApi=await readFile(path.join(site,'api','github-activity.mjs'),'utf8');assert.match(activityApi,/createGithubActivityHandler\("published-owner"\)/);
    assert.equal(typeof (await import(pathToFileURL(path.join(site,'api','github-activity.mjs')))).default,'function');
  }finally{await rm(root,{recursive:true,force:true});}
});

test('local guide uses the active public release without reading the draft or requiring owner authentication',async()=>{
  const {createApp}=await import('../server/app.mjs');
  const root=await mkdtemp(path.join(os.tmpdir(),'portfolio-guide-local-'));let app;
  try{
    await mkdir(path.join(root,'dist'));await writeFile(path.join(root,'dist','index.html'),'<script id="assistant-data">{"profile":{"name":"Published owner"}}</script>');
    app=await createApp({config:{root,origin:'http://localhost:4173',configured:false,secure:false,groqApiKey:''},auth:{authenticate(){throw Error('Guide should not authenticate');}},repository:()=>{throw Error('Guide should not read database');}});
    const res=await app.inject({method:'POST',url:'/api/guide/',headers:{host:'localhost:4173',origin:'http://localhost:4173'},payload:{question:'Who is Miggy?'}});
    assert.equal(res.statusCode,503);assert.match(res.json().error.message,/not configured/);assert.equal(res.headers['cache-control'],'no-store');
    const forbidden=await app.inject({method:'POST',url:'/api/guide/',headers:{host:'localhost:4173',origin:'http://evil.example'},payload:{question:'Hello'}});assert.equal(forbidden.statusCode,403);
    const noProfile=await app.inject({method:'GET',url:'/api/github-activity/'});assert.equal(noProfile.statusCode,404);assert.equal(noProfile.headers['cache-control'],'no-store');
  }finally{await app?.close();await rm(root,{recursive:true,force:true});}
});
