import {SITE_URL} from './site.mjs';
import {formatExperiencePeriod,formatExperienceContext} from './experience.mjs';
import {safeExternalUrl} from './media.mjs';
import {identitySentence} from './identity.mjs';

const ORIGIN=new URL(SITE_URL).origin;
const clean=value=>String(value??'').replace(/\s+/g,' ').trim();
export const absoluteUrl=path=>new URL(path,SITE_URL).href;

function escapeXml(value){
  return String(value).replace(/[<>&'"]/g,character=>({'<':'&lt;','>':'&gt;','&':'&amp;',"'":'&apos;','"':'&quot;'}[character]));
}

// One explicit group per browser engine. Crawlers inherit from `*` when they are
// not named, so naming each one keeps the intent readable and auditable.
const crawlerGroups=[
  ['Googlebot','Google Search plus AI Overviews and Gemini grounding.'],
  ['bingbot','Bing, which also feeds Edge, Copilot, ChatGPT Search, and DuckDuckGo.'],
  ['Applebot','Spotlight, Siri, and Safari suggestions on Apple devices.'],
  ['Bravebot','Brave Search and the Brave Search API used by other AI tools.'],
];

const openGroups=[
  ['Google-Extended','Gates Gemini grounding. Allowing it keeps the site citable.'],
  ['Applebot-Extended','Gates Apple foundation-model training. It never crawls pages.'],
  ['OAI-SearchBot','ChatGPT Search citations.'],
  ['GPTBot','OpenAI training crawler. This is a public portfolio.'],
  ['ClaudeBot','Anthropic training crawler.'],
  ['Claude-SearchBot','Claude search citations.'],
  ['PerplexityBot','Perplexity citations.'],
];

export function robotsTxt(){
  const lines=['# Public portfolio: '+SITE_URL,'# Crawlers are named explicitly so no engine inherits a rule meant for another.',''];
  for(const [agent,why] of crawlerGroups){
    lines.push('# '+why,'User-agent: '+agent,'Allow: /','Disallow: /admin/','Disallow: /api/','');
  }
  for(const [agent,why] of openGroups){
    lines.push('# '+why,'User-agent: '+agent,'Allow: /','Disallow: /admin/','Disallow: /api/','');
  }
  lines.push('User-agent: *','Allow: /','Disallow: /admin/','Disallow: /api/','');
  lines.push('Sitemap: '+absoluteUrl('/sitemap.xml'));
  return lines.join('\n')+'\n';
}

export function sitemapXml(routes,{lastmod=new Date()}={}){
  const stamp=new Date(lastmod),iso=Number.isNaN(stamp.valueOf())?new Date().toISOString():stamp.toISOString();
  const entries=routes.map(route=>{
    const priority=route.path==='/'?'1.0':'0.8';
    return `  <url>\n    <loc>${escapeXml(absoluteUrl(route.path))}</loc>\n    <lastmod>${iso}</lastmod>\n    <priority>${priority}</priority>\n  </url>`;
  });
  return ['<?xml version="1.0" encoding="UTF-8"?>','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',...entries,'</urlset>',''].join('\n');
}

function profileLines(profile){
  const lines=[];
  if(profile.location)lines.push('- Location: '+clean(profile.location));
  if(profile.education)lines.push('- Education: '+clean(profile.education));
  if(profile.github)lines.push('- GitHub: '+profile.github);
  if(profile.linkedin)lines.push('- LinkedIn: '+profile.linkedin);
  if(profile.email)lines.push('- Email: '+profile.email);
  for(const url of profile.profiles||[])if(url!==profile.github&&url!==profile.linkedin)lines.push('- Profile: '+url);
  lines.push('- Website: '+absoluteUrl('/'));
  return lines;
}

export function llmsTxt(content,routes){
  const {profile={},deployed=[],experiences=[],credentials=[],communityPages=[]}=content;
  const lines=['# '+(profile.name||'Portfolio'),''],identity=identitySentence(profile);
  if(identity)lines.push(identity,'');
  if(profile.intro)lines.push(clean(profile.intro),'');
  if(profile.current)lines.push(clean(profile.current),'');
  lines.push(...profileLines(profile),'');
  lines.push('## Pages','');
  for(const route of routes)lines.push(`- [${clean(route.title)}](${absoluteUrl(route.path)}): ${clean(route.description)}`);
  if(deployed.length){
    lines.push('','## Projects','');
    for(const project of deployed){
      const detail=[clean(project.purpose)];
      if(project.sample)detail.push('Sample entry (illustrative).');
      if(project.role)detail.push('Role: '+clean(project.role)+'.');
      if(project.tools?.length)detail.push('Tools: '+project.tools.map(clean).join(', ')+'.');
      if(project.url)detail.push('Live: '+project.url+'.');
      if(project.repositoryUrl)detail.push('Code: '+project.repositoryUrl+'.');
      lines.push(`- [${clean(project.title)}](${absoluteUrl('/projects/'+project.id+'/')}): ${detail.filter(Boolean).join(' ')}`);
    }
  }
  if(experiences.length){
    lines.push('','## Experience','');
    for(const item of experiences){
      const facts=[clean(item.role),clean(item.organization),formatExperiencePeriod(item),formatExperienceContext(item)].filter(Boolean).join(' — ');
      lines.push('- '+facts+(item.sample?' — Sample entry (illustrative).':''));
    }
  }
  if(credentials.length){
    lines.push('','## Credentials','');
    for(const item of credentials){
      const facts=[clean(item.name),clean(item.provider),clean(item.date)].filter(Boolean).join(' — ');
      lines.push('- '+facts+(item.url?' — '+item.url:'')+(item.sample?' — Sample entry (illustrative).':''));
    }
  }
  if(communityPages.length){
    lines.push('','## Community','');
    for(const page of communityPages)lines.push(`- [${clean(page.title)}](${absoluteUrl(page.path)}): ${clean(page.intro)}${page.sampleNote?' '+clean(page.sampleNote):''}`);
  }
  lines.push('','## Notes','');
  lines.push('- Every fact above also appears in the public HTML. Entries marked as samples are illustrative.');
  lines.push('- Contact and verification links point at their original sources.');
  return lines.join('\n')+'\n';
}

export function llmsFullTxt(content,routes){
  const {profile={},deployed=[],experiences=[],credentials=[],communityPages=[]}=content;
  const lines=['# '+(profile.name||'Portfolio'),''],identity=identitySentence(profile);
  if(identity)lines.push(identity,'');else if(profile.role)lines.push(clean(profile.role)+'.','');
  if(profile.intro)lines.push(clean(profile.intro),'');
  if(profile.current)lines.push(clean(profile.current),'');
  lines.push('Canonical site: '+absoluteUrl('/'));
  lines.push(...profileLines(profile),'');
  lines.push('## Pages','');
  for(const route of routes)lines.push(`### ${clean(route.title)}\n\n${clean(route.description)}\n\n${absoluteUrl(route.path)}`);
  if(deployed.length){
    lines.push('## Projects','');
    for(const project of deployed){
      lines.push(`### ${clean(project.title)}`);
      if(project.sample)lines.push('Sample entry (illustrative).');
      if(project.role)lines.push('Role: '+clean(project.role)+'.');
      if(project.purpose)lines.push(clean(project.purpose));
      if(project.contribution)lines.push(clean(project.contribution));
      if(project.tools?.length)lines.push('Tools: '+project.tools.map(clean).join(', ')+'.');
      if(project.url)lines.push('Live site: '+project.url);
      if(project.repositoryUrl)lines.push('Source code: '+project.repositoryUrl);
      lines.push('Project page: '+absoluteUrl('/projects/'+project.id+'/'),'');
    }
  }
  if(experiences.length){
    lines.push('## Experience','');
    for(const item of experiences){
      lines.push(`### ${clean(item.role)} — ${clean(item.organization)}`);
      if(item.sample)lines.push('Sample entry (illustrative).');
      const period=formatExperiencePeriod(item),context=formatExperienceContext(item);
      if(period)lines.push(period+'.');
      if(context)lines.push(context+'.');
      if(item.description)lines.push(clean(item.description));
      lines.push('');
    }
  }
  if(credentials.length){
    lines.push('## Credentials','');
    for(const item of credentials){
      const facts=[clean(item.name),clean(item.provider),clean(item.date)].filter(Boolean).join(' — ');
      lines.push('- '+facts+(item.url?' — verification: '+item.url:'')+(item.sample?' — Sample entry (illustrative).':''));
    }
    lines.push('');
  }
  if(communityPages.length){
    lines.push('## Community','');
    for(const page of communityPages){
      lines.push(`### ${clean(page.title)}`,'',clean(page.intro),absoluteUrl(page.path),'');
      if(page.sampleNote)lines.push(clean(page.sampleNote),'');
      for(const entry of page.entries||[]){
        const facts=[clean(entry.role),clean(entry.organization),clean(entry.description)].filter(Boolean).join(' — ');
        if(facts)lines.push('- '+facts);
      }
      lines.push('');
    }
  }
  return lines.join('\n')+'\n';
}

export function openSearchXml(){
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<OpenSearchDescription xmlns="http://a9.com/-/spec/opensearch/1.1/">',
    '  <ShortName>Miggy Rivera</ShortName>',
    '  <Description>Search the Miggy Rivera portfolio</Description>',
    '  <InputEncoding>UTF-8</InputEncoding>',
    '  <Image width="16" height="16" type="image/svg+xml">'+absoluteUrl('/assets/favicon.svg')+'</Image>',
    '  <Url type="text/html" method="get" template="'+absoluteUrl('/search/')+'?q={searchTerms}"/>',
    '  <Url type="application/opensearchdescription+xml" rel="self" template="'+absoluteUrl('/opensearch.xml')+'"/>',
    '</OpenSearchDescription>',
    '',
  ].join('\n');
}

export function manifestJson(){
  return JSON.stringify({
    name:'Miggy Rivera',
    short_name:'Miggy Rivera',
    description:'Selected development work, experience, and credentials from Miggy Rivera.',
    start_url:'/',
    scope:'/',
    display:'standalone',
    background_color:'#0a0a0a',
    theme_color:'#0a0a0a',
    icons:[
      {src:'/assets/icon-192.png',sizes:'192x192',type:'image/png',purpose:'any'},
      {src:'/assets/icon-512.png',sizes:'512x512',type:'image/png',purpose:'any'},
      {src:'/assets/icon-512.png',sizes:'512x512',type:'image/png',purpose:'maskable'},
    ],
  },null,2)+'\n';
}

export {ORIGIN};
