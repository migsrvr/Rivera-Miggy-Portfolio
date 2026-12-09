import {GITHUB_USERNAME,fetchGithubCalendar} from './github-calendar.mjs';

// Read-only, fixed-identity endpoint: the username is set when the handler is
// created, so query strings can never turn it into a proxy for other profiles.
// Vercel's CDN caches successes for an hour; failures are never cached.
export function createGithubActivityHandler(username,{fetcher=fetch,ttl=10*60*1000}={}){
  if(!GITHUB_USERNAME.test(username||''))throw Error('Invalid GitHub username.');
  let cached=null,pending=null;
  return async function handler(req,res){
    res.setHeader('Content-Type','application/json; charset=utf-8');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('X-Robots-Tag','noindex, nofollow');
    if(req.method!=='GET'&&req.method!=='HEAD'){res.statusCode=405;res.setHeader('Allow','GET, HEAD');res.setHeader('Cache-Control','no-store');res.end(JSON.stringify({error:{message:'Use GET.'}}));return;}
    try{
      if(!cached||Date.now()-cached.at>ttl){
        pending??=fetchGithubCalendar(username,{fetcher}).finally(()=>{pending=null;});
        cached={at:Date.now(),activity:await pending};
      }
      res.statusCode=200;res.setHeader('Cache-Control','public, max-age=0, s-maxage=3600, stale-while-revalidate=86400');
      res.end(req.method==='HEAD'?undefined:JSON.stringify(cached.activity));
    }catch{
      // Prefer a slightly old calendar over none, but only briefly at the CDN.
      if(cached){res.statusCode=200;res.setHeader('Cache-Control','public, max-age=0, s-maxage=300');res.end(req.method==='HEAD'?undefined:JSON.stringify(cached.activity));return;}
      res.statusCode=502;res.setHeader('Cache-Control','no-store');
      res.end(JSON.stringify({error:{message:'GitHub activity is temporarily unavailable.'}}));
    }
  };
}
