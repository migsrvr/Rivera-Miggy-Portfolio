import {askGuide,GuideError,validateQuestion} from './guide.mjs';

// Additional process-local protection. Vercel's published WAF rule enforces the
// IP limit across instances; this map alone is not a distributed quota.
export function createGuideHandler(content,options={}){
  const visits=new Map(),limit=options.limit||10;
  return async function handler(req,res){
    res.setHeader('Cache-Control','no-store');res.setHeader('X-Robots-Tag','noindex, nofollow');res.setHeader('Content-Type','application/json; charset=utf-8');res.setHeader('X-Content-Type-Options','nosniff');
    try{
      if(req.method!=='POST'){res.setHeader('Allow','POST');throw new GuideError(405,'Send a question using the portfolio guide.');}
      const host=req.headers.host,origin=req.headers.origin;
      if(!host||!origin||!['https://'+host,'http://'+host].includes(origin)||req.headers['sec-fetch-site']==='cross-site')throw new GuideError(403,'Open the guide on this portfolio to ask a question.');
      if(!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type']||''))throw new GuideError(415,'Send the question as JSON.');
      if(Number(req.headers['content-length']||0)>12000)throw new GuideError(413,'This conversation is too long. Reload the page to start again.');
      let body=req.body;
      if(body===undefined){let text='';for await(const chunk of req){text+=chunk.toString();if(Buffer.byteLength(text)>12000)throw new GuideError(413,'This conversation is too long. Reload the page to start again.');}body=text;}
      if(typeof body==='string'){if(Buffer.byteLength(body)>12000)throw new GuideError(413,'This conversation is too long. Reload the page to start again.');try{body=JSON.parse(body);}catch{throw new GuideError(400,'The question could not be read. Please retry.');}}
      if(Buffer.byteLength(JSON.stringify(body)??'')>12000)throw new GuideError(413,'This conversation is too long. Reload the page to start again.');
      validateQuestion(body);
      const now=Date.now(),ip=req.headers['x-vercel-forwarded-for']||req.socket?.remoteAddress||'unknown';
      for(const [key,value] of visits)if(value.until<=now)visits.delete(key);
      const visit=visits.get(ip)||{count:0,until:now+60000};
      if(visit.count>=limit||visits.size>=10000&&!visits.has(ip)){res.setHeader('Retry-After','60');throw new GuideError(429,'Too many questions. Wait a minute, then retry.');}
      visit.count++;visits.set(ip,visit);
      const answer=await askGuide(body,typeof content==='function'?await content():content,options);
      res.statusCode=200;res.end(JSON.stringify(answer));
    }catch(error){res.statusCode=error instanceof GuideError?error.status:503;if(res.statusCode===429)res.setHeader('Retry-After','60');res.end(JSON.stringify({error:{message:error instanceof GuideError?error.message:'The AI guide is temporarily unavailable. Please retry shortly.'}}));}
  };
}
