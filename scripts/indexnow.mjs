// IndexNow lets Bing, Yandex, Seznam, and Naver know a release changed.
// The key is public by design: search engines fetch it from the site root to
// prove the same owner submitted the URLs.
import {readFile,readdir} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {SITE_URL} from '../src/site.mjs';

export const INDEXNOW_ENDPOINT='https://api.indexnow.org/indexnow';
export const INDEXNOW_KEY_FILE=/^[0-9a-f]{8,128}\.txt$/i;

export function indexNowPayload({keyFile,sitemap}){
  const urls=[...String(sitemap).matchAll(/<loc>([^<]+)<\/loc>/g)].map(match=>match[1]);
  const urlList=[...new Set(urls.filter(value=>/^https?:\/\//.test(value)))];
  if(!urlList.length)return null;
  const first=new URL(urlList[0]),canonical=new URL(SITE_URL);
  if(urlList.some(value=>{const url=new URL(value);return url.origin!==canonical.origin||url.username||url.password;}))throw Error('Sitemap URLs must use the canonical site origin.');
  return {
    host:first.host,
    key:path.basename(keyFile,'.txt'),
    keyLocation:first.origin+'/'+keyFile,
    urlList,
  };
}

export async function pingIndexNow(site,{preview=false,skipDomain=false,fetchImpl=globalThis.fetch,log=console,timeout=10_000}={}){
  if(preview)return {skipped:'preview'};
  if(skipDomain)return {skipped:'awaiting promotion'};
  let count=0;
  try{
    const keyFiles=(await readdir(site)).filter(entry=>INDEXNOW_KEY_FILE.test(entry));
    if(!keyFiles.length)return {skipped:'no key file'};
    if(keyFiles.length!==1)throw Error('Expected one IndexNow key file.');
    const keyFile=keyFiles[0];
    let sitemap;
    try{sitemap=await readFile(path.join(site,'sitemap.xml'),'utf8');}
    catch(error){if(error.code==='ENOENT')return {skipped:'no sitemap'};throw error;}
    const payload=indexNowPayload({keyFile,sitemap});
    if(!payload)return {skipped:'empty sitemap'};
    count=payload.urlList.length;
    const key=(await readFile(path.join(site,keyFile),'utf8')).trim();
    if(key!==payload.key)throw Error('Local IndexNow key does not match its filename.');
    const get=async url=>{
      const response=await fetchImpl(url,{method:'GET',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(timeout)});
      if(!response.ok)throw Error('Canonical release is not available ('+response.status+').');
      return response.text();
    };
    const liveMap=await get(new URL('/sitemap.xml',SITE_URL).href);
    if(liveMap.trim()!==sitemap.trim())throw Error('Canonical sitemap does not match the selected release; promote it first.');
    if((await get(payload.keyLocation)).trim()!==key)throw Error('Canonical IndexNow key does not match the selected release.');
    const response=await fetchImpl(INDEXNOW_ENDPOINT,{
      method:'POST',
      headers:{'Content-Type':'application/json; charset=utf-8'},
      body:JSON.stringify(payload),
      signal:AbortSignal.timeout(timeout),
    });
    if(response.ok){
      log.log(`IndexNow: ${response.status} for ${payload.urlList.length} URLs`);
      return {status:'ok',code:response.status,count:payload.urlList.length};
    }
    log.warn(`IndexNow: ${response.status} ${response.statusText||''} — deploy unaffected.`.trim());
    return {status:'warning',code:response.status,count:payload.urlList.length};
  }catch(error){
    log.warn(`IndexNow: ${error.message} — deploy unaffected.`);
    return {status:'warning',error:error.message,count};
  }
}

if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const args=process.argv.slice(2),id=args[1];
  if(args.length!==2||args[0]!=='--release'||!id||!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(id)){
    console.error('Usage: node scripts/indexnow.mjs --release <release-uuid>');process.exitCode=1;
  }else{
    const root=path.dirname(path.dirname(fileURLToPath(import.meta.url)));
    const result=await pingIndexNow(path.join(root,'.local','releases',id));
    if(result.skipped)console.log(`IndexNow: skipped (${result.skipped}).`);
  }
}
