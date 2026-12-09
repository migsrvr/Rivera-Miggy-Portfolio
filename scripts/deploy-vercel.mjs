// Deploys the active published release and server-only AI guide to Vercel.
// Publish in the admin first; this ships exactly what visitors see on localhost.
//   npm run deploy            production deploy
//   npm run deploy -- --preview   preview deploy
//   npm run deploy -- --skip-domain   production deploy for verification before promotion
import {readFile,stat} from 'node:fs/promises';
import {spawn} from 'node:child_process';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {pingIndexNow} from './indexnow.mjs';
import {stageRelease} from './stage-vercel.mjs';

const root=path.dirname(path.dirname(fileURLToPath(import.meta.url))),project='miggy-rivera';
const site=path.join(root,'.local','vercel-site'),preview=process.argv.includes('--preview'),skipDomain=process.argv.includes('--skip-domain');

function run(args){
  return new Promise((resolve,reject)=>{
    const child=spawn('npx',['vercel',...args],{cwd:site,stdio:'inherit',shell:process.platform==='win32'});
    child.on('error',reject);
    child.on('exit',code=>code===0?resolve():reject(new Error(`vercel ${args[0]} exited with ${code}`)));
  });
}

const {id}=JSON.parse(await readFile(path.join(root,'.local','active-release.json'),'utf8'));
if(!/^[0-9a-f-]{36}$/i.test(id))throw new Error('No valid active release. Publish from the admin first.');
const release=path.join(root,'.local','releases',id);
await stat(path.join(release,'index.html'));

await stageRelease(release,site);
console.log(`Staged release ${id} in ${site}`);
if(process.argv.includes('--stage-only'))process.exit(0);

try{await stat(path.join(site,'.vercel','project.json'));}
catch{await run(['link','--yes','--project',project]);}
await run(['deploy','--yes',...(preview?[]:['--prod']),...(skipDomain?['--skip-domain']:[]),'--meta',`portfolioReleaseId=${id}`]);

// IndexNow tells Bing, Yandex, Seznam, and Naver that the release changed.
// It is deliberately best-effort: a crawler ping must never fail a deploy.
const ping=await pingIndexNow(release,{preview,skipDomain});
if(ping.skipped&&!preview)console.log(`IndexNow: skipped (${ping.skipped}).`);
if(skipDomain&&!preview)console.log(`After promotion: node scripts/indexnow.mjs --release ${id}`);
