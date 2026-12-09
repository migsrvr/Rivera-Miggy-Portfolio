import {cp,mkdir,readdir,readFile,rm,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createGrounding} from '../server/guide.mjs';
import {githubUsername} from '../src/activity.mjs';

export const vercelConfig={framework:null,buildCommand:'',installCommand:'',outputDirectory:'public',cleanUrls:false,trailingSlash:true,
  functions:{'api/guide.mjs':{maxDuration:30},'api/github-activity.mjs':{maxDuration:15}},headers:[
    {source:'/(.*)\\.jfif',headers:[{key:'Content-Type',value:'image/jpeg'}]},
    {source:'/(.*)\\.mjs',headers:[{key:'Content-Type',value:'text/javascript; charset=utf-8'}]},
    {source:'/(.*)\\.(png|webp|svg)',headers:[{key:'Cache-Control',value:'public, max-age=0, must-revalidate'}]},
    {source:'/manifest.webmanifest',headers:[{key:'Content-Type',value:'application/manifest+json; charset=utf-8'}]},
    {source:'/opensearch.xml',headers:[{key:'Content-Type',value:'application/opensearchdescription+xml; charset=utf-8'}]},
  ]};

export async function stageRelease(release,site){
  // Grounding is extracted from this immutable release, never the current draft
  // or seed source. A public-only allowlist also strips future unrelated fields.
  const html=await readFile(path.join(release,'index.html'),'utf8');
  const embedded=html.match(/<script id="assistant-data"[^>]*>([\s\S]*?)<\/script>/)?.[1];
  if(!embedded)throw Error('Published release has no guide grounding. Publish a new release first.');
  const published=JSON.parse(embedded),facts=createGrounding(published).facts,username=githubUsername(published.profile?.github);
  if(!facts.profile.name)throw Error('Published guide grounding has no profile.');
  await mkdir(site,{recursive:true});
  for(const entry of await readdir(site))if(entry!=='.vercel')await rm(path.join(site,entry),{recursive:true,force:true});
  await cp(release,path.join(site,'public'),{recursive:true});
  await mkdir(path.join(site,'api'),{recursive:true});await mkdir(path.join(site,'guide'),{recursive:true});
  const root=path.dirname(path.dirname(fileURLToPath(import.meta.url)));
  for(const file of ['guide.mjs','guide-http.mjs'])await cp(path.join(root,'server',file),path.join(site,'guide',file));
  await writeFile(path.join(site,'guide','portfolio.mjs'),'export default '+JSON.stringify(facts)+';\n');
  await writeFile(path.join(site,'api','guide.mjs'),"import {createGuideHandler} from '../guide/guide-http.mjs';\nimport portfolio from '../guide/portfolio.mjs';\nexport default createGuideHandler(portfolio);\n");
  // Live GitHub calendar, fixed to the release's published profile.
  if(username){
    await mkdir(path.join(site,'github'),{recursive:true});
    for(const file of ['github-calendar.mjs','github-http.mjs'])await cp(path.join(root,'server',file),path.join(site,'github',file));
    await writeFile(path.join(site,'api','github-activity.mjs'),"import {createGithubActivityHandler} from '../github/github-http.mjs';\nexport default createGithubActivityHandler("+JSON.stringify(username)+");\n");
  }
  await writeFile(path.join(site,'package.json'),JSON.stringify({private:true,type:'module',engines:{node:'22.x'}},null,2)+'\n');
  await writeFile(path.join(site,'vercel.json'),JSON.stringify(vercelConfig,null,2)+'\n');
}
