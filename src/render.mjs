import {formatExperiencePeriod,formatExperienceContext} from './experience.mjs';
import {createSeedDraft,toContent,getRoutes} from './model.mjs';
const baselineContent=toContent(createSeedDraft());
import {safeExternalUrl} from './media.mjs';
import {githubUsername,stackFor,techLogo,techBadge} from './activity.mjs';
import {calendarHtml} from './calendar.mjs';
import {identitySentence,parseLocation,currentEmployers,currentAffiliations} from './identity.mjs';
import {SITE_URL} from './site.mjs';

export function escapeHtml(value=''){return String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
export function safeJson(value){return JSON.stringify(value).replace(/[<>&\u2028\u2029]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0'));}
const e=escapeHtml;
const icon=(name='arrow-right',size=14)=>`<img class="icon icon-${name}" src="/assets/${name}.svg" width="${size}" height="${size}" alt="" aria-hidden="true">`;
const githubIcon='<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"/></svg>';
const link=(text,href,extra='')=>`<a class="text-link" href="${e(href)}"${extra}>${e(text)}${icon()}</a>`;
const external=(text,url)=>{const href=safeExternalUrl(url);return href?link(text,href,' target="_blank" rel="noopener noreferrer"'):'';};
const repoIconLink=(title,url)=>{const href=safeExternalUrl(url);return href?`<a class="repo-icon-link" href="${e(href)}" target="_blank" rel="noopener noreferrer" aria-label="View ${e(title)} source code on GitHub" title="View source code on GitHub">${githubIcon}</a>`:'';};
const logo=(src,alt)=>src?`<img class="organization-logo" src="${e(src)}" alt="${e(alt)}" width="44" height="44" loading="lazy">`:'<span class="logo-placeholder" aria-label="Organization logo placeholder">LOGO</span>';
const absUrl=value=>new URL(value,SITE_URL).href;
const SHARE_IMAGE='/assets/og-default.png';
const meLink=(text,url)=>{const href=safeExternalUrl(url);return href?`<a class="text-link" rel="me noopener noreferrer" target="_blank" href="${e(href)}">${e(text)}${icon()}</a>`:'';};
// LinkedIn glyph: Simple Icons (CC0-1.0), see public/assets/tech/SOURCES.txt.
const linkedinIcon='<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>';
const documentIcon='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/></svg>';
const profileButton=(label,href,svg,rel)=>href?`<a class="profile-link" href="${e(href)}" target="_blank" rel="${rel}"><span class="profile-link-icon" aria-hidden="true">${svg}</span><span class="profile-link-label">${e(label)}</span>${icon('arrow-external',12)}</a>`:'';
const profileButtons=profile=>profileButton('Résumé',profile.resume,documentIcon,'noopener')+profileButton('GitHub',safeExternalUrl(profile.github),githubIcon,'me noopener noreferrer')+profileButton('LinkedIn',safeExternalUrl(profile.linkedin),linkedinIcon,'me noopener noreferrer');

function evidenceUrl(value){
  if(typeof value!=='string')return undefined;
  if(/^\/assets\/[a-zA-Z0-9_./-]+$/.test(value)&&!value.split('/').some(p=>p==='.'||p==='..'))return absUrl(value);
  return safeExternalUrl(value)||undefined;
}
function expiryDate(label){
  const match=String(label||'').match(/^Expires (\d{4}-\d{2}-\d{2}|[A-Za-z]+ \d{1,2}, \d{4})$/);if(!match)return undefined;
  let value=match[1];
  if(!/^\d{4}-/.test(value)){
    const m=value.match(/^([A-Za-z]+) (\d{1,2}), (\d{4})$/),months=['january','february','march','april','may','june','july','august','september','october','november','december'],index=months.indexOf(m[1].toLowerCase());
    if(index<0)return undefined;
    value=m[3]+'-'+String(index+1).padStart(2,'0')+'-'+m[2].padStart(2,'0');
  }
  const date=new Date(value+'T00:00:00Z');return !isNaN(date)&&date.toISOString().slice(0,10)===value?value:undefined;
}

export function renderPage(path,content=baselineContent){
  const {profile,deployed=[],featured=[],experiences=[],credentials=[],communityPages=[]}=content;
  const routes=getRoutes(content),basePath=content.basePath||'/';
  const photoSources=profile.photo==='/assets/stage-speaking.png'?` srcset="${e(basePath)}assets/stage-speaking-640.jpg 640w, ${e(basePath)}assets/stage-speaking-1033.jpg 1033w" sizes="(max-width: 600px) calc(100vw - 48px), 744px"`:'';
  const homeExperiences=['top-realty','freelance','flyrank-ai'].flatMap(id=>experiences.filter(item=>item.id===id));
  if(!/^\/(?:[a-zA-Z0-9_-]+\/)*$/.test(basePath))throw new Error('Invalid basePath');
  const assistantContent={profile,projects:deployed,experiences,credentials,communityPages,basePath};
function navigation(path){
  const entries=[['/','Home'],['/projects/','Projects'],['/experience/','Experience'],['/credentials/','Credentials']];
  const navLinks=(items)=>items.map(([href,label])=>`<a href="${href}"${path===href||(href==='/experience/'&&path.startsWith(href))?' aria-current="page"':''}>${label}</a>`).join('');
  const links=`<div class="sidebar-links">${navLinks(entries)}</div>`;
  const ask=`<button class="text-link ask-guide" type="button" data-chat-open aria-controls="portfolio-chat">Ask about my work${icon()}</button>`;
  const contact=`<div class="sidebar-contact"><p>Let’s build something useful.</p>${profile.email?`<a class="sidebar-email" href="mailto:${e(profile.email)}">${e(profile.email)}${icon()}</a>`:''}</div>`;
  const initials=e(profile.name.split(/\s+/).map(s=>s[0]).join(''));
  const dockIcons={
    '/':'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/></svg>',
    '/projects/':'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 20V10"/></svg>',
    '/experience/':'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
    '/credentials/':'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="9" r="6"/><path d="m8.5 14.5-1.5 6.5 5-2.5 5 2.5-1.5-6.5"/></svg>',
    ask:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 15a3 3 0 0 1-3 3H9l-5 3V6a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3Z"/><path d="M8 8h8M8 12h5"/></svg>'
  };
  const isDockActive=(href)=>path===href||(href==='/projects/'&&path.startsWith('/projects/'))||(href==='/experience/'&&path.startsWith('/experience/'));
  const dockLinks=entries.map(([href,label])=>`<a href="${href}"${isDockActive(href)?' aria-current="page"':''}>${dockIcons[href]}<span>${label}</span></a>`).join('');
  const dock=`<nav class="mobile-dock" aria-label="Mobile quick navigation">${dockLinks}<button type="button" data-chat-open aria-controls="portfolio-chat" aria-haspopup="dialog">${dockIcons.ask}<span>Ask</span></button></nav>`;
  return `<aside class="site-sidebar"><a class="sidebar-identity" href="/" aria-label="${e(profile.name)} home">${e(profile.name)}<span>${e(profile.role)}</span></a><nav aria-label="Main navigation">${links}</nav><div class="sidebar-bottom"><div class="utility-links">${link('All links','/links/')}</div>${contact}</div></aside><div class="mobile-bar"><a class="mobile-brand" href="/" aria-label="${e(profile.name)} home"><span class="mobile-monogram" aria-hidden="true">${initials}</span><span class="mobile-name">${e(profile.name)}</span></a><button class="text-link mobile-menu-btn" type="button" data-dialog-open="mobile-navigation" aria-controls="mobile-navigation" aria-haspopup="dialog">Menu</button></div><dialog id="mobile-navigation" class="navigation-dialog" aria-labelledby="navigation-title"><div class="dialog-heading"><p id="navigation-title">Explore the portfolio</p><button type="button" class="text-link" data-dialog-close>Close</button></div><nav aria-label="Mobile navigation">${links}</nav><div class="utility-links">${link('All links','/links/')}</div>${contact}${ask}</dialog>${dock}`;
}
function footer(){return `<footer class="site-footer"><div class="back-home">${link('Back to home','/')}</div><nav class="footer-profiles" aria-label="Profiles and contact">${meLink('GitHub',profile.github)}${meLink('LinkedIn',profile.linkedin)}${link('All links','/links/')}</nav></footer>`;}
function sectionHeading(title,href,label='View all'){return `<div class="section-heading"><h2>${e(title)}</h2>${link(label,href)}</div>`;}

function experienceMetadata(item,compact=false){const period=formatExperiencePeriod(item),context=compact?'':formatExperienceContext(item);return `${period?`<p class="row-provider">${e(period)}</p>`:''}${context?`<p class="row-provider">${e(context)}</p>`:''}`;}
function experienceRow(item,details=false){const heading=details?'h2':'h3';return `<li class="experience-row">${logo(item.logo,item.organization)}<div class="row-copy"><${heading} class="row-name">${e(item.role)}</${heading}><p class="row-provider">${e(item.organization)}</p>${experienceMetadata(item,!details)}${item.sample?'<p class="row-provider">Sample entry</p>':''}${details&&item.description?`<p class="experience-description">${e(item.description)}</p>`:''}</div></li>`;}
function credentialRow(item,heading='h3'){const local=typeof item.url==='string'&&/^\/assets\/[a-zA-Z0-9_./-]+$/.test(item.url)&&!item.url.split('/').some(p=>p==='.'||p==='..')?item.url:null,url=local||safeExternalUrl(item.url);return `<li class="credential-row">${logo(item.logo,item.provider)}<div class="row-copy"><${heading} class="row-name">${e(item.name)}</${heading}><p class="row-provider">${e(item.provider)}</p>${item.date?`<p class="row-provider">${e(item.date)}</p>`:''}${item.sample?'<p class="row-provider">Sample entry</p>':''}</div><div class="verification">${url?(local?link(item.linkLabel,url,' target="_blank" rel="noopener noreferrer"'):external(item.linkLabel,url)):`<span class="text-link unavailable" aria-disabled="true" title="Verification link has not been added">${e(item.linkLabel)}${icon()}</span>`}</div></li>`;}

function diagram(item){return `<div class="project-diagram" aria-label="Conceptual project workflow">${item.stages.map((s,i)=>`${i?`<span class="diagram-arrow" aria-hidden="true"><img class="desktop-detail" src="/assets/diagram-arrow.svg" width="16" height="16" alt=""><img class="mobile-detail" src="/assets/diagram-arrow-mobile.svg" width="12" height="12" alt=""></span>`:''}<div class="diagram-stage"><p class="diagram-label"><span class="desktop-detail">${e(s.title)}</span><span class="mobile-detail">${e(s.shortTitle||s.title)}</span></p><p class="diagram-detail desktop-detail">${s.detail.map(e).join('<br>')}</p><p class="diagram-detail mobile-detail">${e(s.shortDetail||s.detail.join(' · '))}</p></div>`).join('')}</div>`;}
function folio(){return `<div class="folio" data-folio data-sheet-count="${featured.length}"><div class="folio-tabs" role="tablist" aria-label="Selected projects" aria-orientation="vertical">${featured.map((p,i)=>`<button type="button" role="tab" id="folio-tab-${p.id}" data-folio-tab="${p.id}" data-sheet-order="${i===0?featured.length-1:i-1}" aria-controls="folio-${p.id}" aria-selected="${i===0}" tabindex="${i===0?0:-1}"><span>${e(p.title)}</span><span class="sheet-action" aria-hidden="true">${i===0?'Selected':'View project'} ${icon()}</span></button>`).join('')}</div><div class="folio-sheets">${featured.map((item,i)=>{const live=deployed.find(p=>p.id===item.id),url=safeExternalUrl(live?.url);return `<article class="folio-sheet" id="folio-${item.id}" role="tabpanel" tabindex="0" aria-labelledby="folio-tab-${item.id}"${i?' hidden':''}><h3 class="sr-only">${e(item.title)}</h3><p class="folio-summary">${e(item.summary)}</p>${diagram(item)}<p class="folio-contribution">${e(item.contribution)}</p><p class="folio-tools">${e(item.tools)}</p><div class="folio-links">${link('View project',`/projects/${item.id}/`)}${url?external('Open website',url):''}</div></article>`;}).join('')}</div></div>`;}
function communityPage(page){return `<header class="page-intro"><h1>${e(page.title)}.</h1><p>${e(page.intro)}</p></header>${page.sampleNote?`<p class="sample-note">${e(page.sampleNote)}</p>`:''}<ul class="plain-list full-experience">${page.entries.map(item=>experienceRow(item,true)).join('')}</ul>`;}

function activitySection(){
  const stack=stackFor(profile,deployed),username=githubUsername(profile.github),activity=content.githubActivity;
  const stackHtml=stack.length?`<section class="home-section" aria-labelledby="tech-stack-title"><div class="section-heading"><h2 id="tech-stack-title">Tech stack</h2></div><ul class="tech-stack-list" aria-label="Technologies">${stack.map(name=>{const mark=techLogo(name),badge=techBadge(name);return `<li><span class="tech-icon${badge?' tech-badge':''}" aria-hidden="true">${mark?`<img src="/assets/tech/${mark}.svg" alt="" width="28" height="28" loading="lazy">`:badge||''}</span><span>${e(name)}</span></li>`;}).join('')}</ul></section>`:'';
  let calendar;
  if(activity)calendar=calendarHtml(activity);
  else calendar=`<p class="activity-empty">${username?'Contribution calendar is currently unavailable. View the latest activity on GitHub.':'GitHub profile not connected yet.'}</p>`;
  return stackHtml+`<section class="home-section github-activity" aria-labelledby="github-activity-title"><div class="section-heading"><h2 id="github-activity-title">GitHub contributions</h2>${username?external('View GitHub',`https://github.com/${username}`):''}</div>${username?`<div class="github-calendar" data-github-calendar data-username="${e(username)}" data-fetched-at="${e(activity?.fetchedAt||'')}">${calendar}</div>`:calendar}</section>`;
}

function home(){return `<header class="home-intro"><h1>${e(profile.name)}.</h1><p class="role">${e(profile.role)}</p></header>${profile.photo?`<figure class="stage-photo"><img src="${e(profile.photo)}"${photoSources} width="1033" height="672" alt="${e(profile.photoAlt)}" fetchpriority="high" decoding="async">${profile.photoCaption?`<figcaption>${e(profile.photoCaption)}</figcaption>`:''}</figure>`:''}<div class="biography"><p class="intro-text">${e(profile.intro)}</p><p class="current-practice">${e(profile.current)}</p><div class="profile-links">${profileButtons(profile)}</div></div><section class="home-section selected-work" aria-labelledby="selected-work-title"><div class="section-heading"><h2 id="selected-work-title">Selected work</h2>${link('View all','/projects/')}</div>${featured.length?folio()+'<p class="artwork-note">Conceptual project diagrams.</p>':'<p class="muted">Selected work will be added here.</p>'}</section><section class="home-section" aria-labelledby="experience-title"><div class="section-heading"><h2 id="experience-title">Experience</h2>${link('View all','/experience/')}</div><ul class="plain-list compact-experience">${homeExperiences.map(item=>experienceRow(item)).join('')}</ul></section><section class="home-section" aria-labelledby="credentials-title"><div class="section-heading"><h2 id="credentials-title">Credentials</h2>${link('View all','/credentials/')}</div><ul class="plain-list credential-preview">${credentials.slice(0,2).map(item=>credentialRow(item)).join('')}</ul></section>${activitySection()}`;}

function deployedTile(p,index){
  const url=safeExternalUrl(p.url),tools=(p.tools||[]).filter(Boolean);
  const tags=tools.length?`<ul class="tile-tags" aria-label="Technologies">${tools.map(t=>`<li>${e(t)}</li>`).join('')}</ul>`:'';
  const liveAction=url?external('Live site',url):'<p class="tile-availability">Website link coming soon</p>';
  const repoAction=repoIconLink(p.title,p.repositoryUrl);
  return `<article class="deployed-tile${index===0?' deployed-featured':''}" id="${p.id}" aria-labelledby="title-${p.id}"><div class="tile-header"><h3 id="title-${p.id}"><a href="/projects/${p.id}/">${e(p.title)}${icon()}</a></h3><p class="tile-role">${e(p.role||'Deployed project')}</p></div>${p.purpose?`<p class="tile-purpose">${e(p.purpose)}</p>`:'<p class="muted">Overview and contribution details coming soon.</p>'}${p.contribution?`<p class="tile-contribution">${e(p.contribution)}</p>`:''}${tags}<div class="tile-footer">${liveAction}${repoAction}</div></article>`;
}

function projects(){return `<header class="page-intro"><h1>Projects.</h1><p>Live projects and code.</p></header><section aria-labelledby="deployed-title"><h2 id="deployed-title">Deployed projects</h2><div class="deployed-grid">${deployed.map(deployedTile).join('')}</div></section>`;}
function experience(){return `<header class="page-intro"><h1>Experience.</h1><p>Internships, independent work, and student leadership.</p></header><ul class="plain-list full-experience">${experiences.map(item=>experienceRow(item,true)).join('')}</ul>`;}
function credentialPage(){return `<header class="page-intro"><h1>Credentials.</h1><p>Certifications, speaking, hackathons, and other recognition.</p></header>${credentials.some(item=>item.sample)?'<p class="sample-note">Sample entries. Certificate details will be added here.</p>':''}<ul class="plain-list full-credentials">${credentials.map(item=>credentialRow(item,'h2')).join('')}</ul>`;}


function projectPage(project){
  const live=safeExternalUrl(project.url),tools=(project.tools||[]).filter(Boolean);
  const stages=project.stages?.length?project.stages:featured.find(item=>item.id===project.id)?.stages||[];
  const idx=deployed.findIndex(item=>item.id===project.id);
  const prev=idx>0?deployed[idx-1]:deployed.at(-1);
  const next=idx>=0&&idx<deployed.length-1?deployed[idx+1]:deployed[0];
  const heroActions=`<div class="project-hero-actions">${live?external('Open live site',live):'<span class="text-link unavailable" aria-disabled="true">Website link coming soon</span>'}${repoIconLink(project.title,project.repositoryUrl)}</div>`;
  const workflowSection=stages.length?`<section class="home-section" aria-labelledby="project-workflow"><div class="section-heading"><h2 id="project-workflow">System workflow</h2></div>${diagram({stages})}<p class="artwork-note">Conceptual architecture and data flow.</p></section>`:'';
  const stackSection=tools.length?`<section class="home-section" aria-labelledby="project-stack"><div class="section-heading"><h2 id="project-stack">Tech stack</h2></div><ul class="tech-stack-list project-stack-list" aria-label="Technologies used in ${e(project.title)}">${tools.map(name=>{const mark=techLogo(name),badge=techBadge(name);return `<li><span class="tech-icon${badge?' tech-badge':''}" aria-hidden="true">${mark?`<img src="/assets/tech/${mark}.svg" alt="" width="28" height="28" loading="lazy">`:badge||''}</span><span>${e(name)}</span></li>`;}).join('')}</ul></section>`:'';
  const pager=deployed.length>1?`<nav class="project-pager" aria-label="Other projects">${prev&&prev.id!==project.id?`<a class="pager-card pager-prev" href="/projects/${prev.id}/"><span class="pager-label">← Previous project</span><span class="pager-title">${e(prev.title)}</span><span class="pager-role">${e(prev.role||'Deployed project')}</span></a>`:''}${next&&next.id!==project.id?`<a class="pager-card pager-next" href="/projects/${next.id}/"><span class="pager-label">Next project →</span><span class="pager-title">${e(next.title)}</span><span class="pager-role">${e(next.role||'Deployed project')}</span></a>`:''}</nav>`:'';
  return `<article class="project-case-study"><header class="page-intro project-hero"><div class="project-breadcrumbs"><a class="text-link back-projects" href="/projects/">← All projects</a>${project.role?`<span class="project-role-badge">${e(project.role)}</span>`:''}</div><h1>${e(project.title)}.</h1><p class="project-lead">${e(project.purpose||project.role||(project.title+' is a project by '+profile.name+'.'))}</p>${heroActions}</header><section class="home-section" aria-labelledby="project-contribution"><div class="section-heading"><h2 id="project-contribution">Engineering contribution</h2></div><div class="project-callout"><p class="callout-body">${e(project.contribution||'Contribution details have not been supplied.')}</p>${project.role?`<div class="callout-meta"><span class="callout-label">Role &amp; scope</span><span class="callout-value">${e(project.role)}</span></div>`:''}</div></section>${workflowSection}${stackSection}${pager}</article>`;
}

function linksPage(){
  return `<header class="page-intro"><h1>${e(profile.name)}.</h1><p class="role">${e(profile.role)}</p>${profile.current?`<p>${e(profile.current)}</p>`:''}</header><section class="home-section" aria-labelledby="links-title"><h2 id="links-title">Profiles and contact</h2><ul class="plain-list link-list">${profile.github?`<li class="link-row"><h3>GitHub</h3><p class="row-provider">@${e(githubUsername(profile.github)||'profile')}</p>${meLink('Open GitHub',profile.github)}</li>`:''}${profile.linkedin?`<li class="link-row"><h3>LinkedIn</h3><p class="row-provider">${e(profile.fullName||profile.name)}</p>${meLink('Open LinkedIn',profile.linkedin)}</li>`:''}${profile.email?`<li class="link-row"><h3>Email</h3><p class="row-provider">${e(profile.email)}</p>${link('Send email','mailto:'+profile.email)}</li>`:''}${profile.resume?`<li class="link-row"><h3>Résumé</h3><p class="row-provider">PDF</p>${link('Open résumé',profile.resume,' target="_blank" rel="noopener"')}</li>`:''}</ul></section><section class="home-section" aria-labelledby="source-title"><h2 id="source-title">Source</h2><p>This portfolio is a static site built from the same records that write these pages. Every project links to its live site or repository where one exists.</p><div class="link-actions">${link('Read the projects','/projects/')}${link('View experience','/experience/')}</div></section>`;
}

function searchPage(){
  const items=[...routes.filter(item=>item.path!=='/search/').map(item=>({title:item.title.replace(' — '+profile.name,''),path:item.path,summary:item.description})),...credentials.map(item=>({title:item.name,path:'/credentials/',summary:[item.provider,item.date].filter(Boolean).join(' · ')})),...experiences.map(item=>({title:[item.role,item.organization].filter(Boolean).join(' — '),path:'/experience/',summary:[formatExperiencePeriod(item),item.location].filter(Boolean).join(' · ')}))];
  return `<header class="page-intro"><h1>Search.</h1><p>Every page, project, and credential in this portfolio.</p></header><section class="home-section" aria-labelledby="search-title" data-search><h2 id="search-title">Index</h2><form class="search-form" role="search"><label for="search-input">Search the portfolio</label><input id="search-input" name="q" type="search" autocomplete="off" placeholder="Try a project or topic…"><p class="search-note" data-search-empty hidden>No matches. Try another term or clear your search.</p></form><ul class="plain-list search-list">${items.map(item=>`<li data-search-item="${e((item.title+' '+item.summary).toLowerCase())}"><a class="text-link" href="${e(item.path)}">${e(item.title)}</a><p class="row-provider">${e(item.summary)}</p></li>`).join('')}</ul></section>`;
}

function faqItems(){
  return [
    {question:'Who is '+profile.name+'?',answer:[identitySentence(profile),profile.intro,profile.current].filter(Boolean).join(' ')||profile.name+' is a software developer.'},
    {question:'What has '+profile.name+' built?',answer:deployed.length?deployed.length+' projects are listed, including '+deployed.slice(0,3).map(item=>item.title).join(', ')+'.':'Projects are listed on the projects page.'},
    {question:'Where has '+profile.name+' worked?',answer:experiences.length?experiences.map(item=>[item.role,item.organization].filter(Boolean).join(' at ')).join('; ')+'.':'Experience is listed on the experience page.'},
    {question:'How can I contact '+profile.name+'?',answer:profile.email?'Email '+profile.email+', or use the links page for GitHub and LinkedIn.':'Contact details are on the links page.'},
  ];
}

function faqSection(){
  const items=faqItems();
  return `<section class="home-section" aria-labelledby="faq-title"><div class="section-heading"><h2 id="faq-title">Questions</h2></div><dl class="faq">${items.map(item=>`<div><dt>${e(item.question)}</dt><dd>${e(item.answer)}</dd></div>`).join('')}</dl></section>`;
}

function structuredData(path,route){
  const id=value=>absUrl(value),personId=id('/#person'),websiteId=id('/#website'),pageId=id(path+'#page');
  const sameAs=[...new Set([profile.github,profile.linkedin,...(profile.profiles||[])].filter(Boolean))],username=githubUsername(profile.github),names=profile.name.trim().split(/\s+/);
  const alternateName=[...new Set([profile.fullName,username].filter(value=>value&&value!==profile.name))],address=parseLocation(profile.location),employers=currentEmployers(experiences),affiliations=currentAffiliations(experiences);
  const person={'@type':'Person','@id':personId,name:profile.name,alternateName:alternateName.length?alternateName:undefined,givenName:names.length>1?names[0]:undefined,familyName:names.length>1?names.at(-1):undefined,jobTitle:profile.role||undefined,description:identitySentence(profile)||profile.intro||undefined,url:id('/'),mainEntityOfPage:id('/'),image:profile.photo?{'@type':'ImageObject',url:id(profile.photo),caption:profile.photoAlt||undefined}:undefined,email:profile.email?'mailto:'+profile.email:undefined,homeLocation:address?{'@type':'Place',address}:undefined,alumniOf:profile.education?{'@type':'CollegeOrUniversity',name:profile.education}:undefined,worksFor:employers.length?employers:undefined,affiliation:affiliations.length?affiliations:undefined,sameAs,knowsAbout:stackFor(profile,deployed)};
  const website={'@type':'WebSite','@id':websiteId,name:profile.name,url:id('/'),inLanguage:'en',publisher:{'@id':personId}};
  const graph=[person,website],project=deployed.find(item=>'/projects/'+item.id+'/'===path);
  if(path==='/'||path==='/links/'){
    graph.push({'@type':'ProfilePage','@id':pageId,url:id(path),name:route.title,description:route.description,mainEntity:{'@id':personId},isPartOf:{'@id':websiteId}});
    if(path==='/')graph.push({'@type':'FAQPage','@id':id('/#faq'),mainEntity:faqItems().map(item=>({'@type':'Question',name:item.question,acceptedAnswer:{'@type':'Answer',text:item.answer}}))});
  }else if(project){
    graph.push({'@type':project.repositoryUrl?'SoftwareSourceCode':'CreativeWork','@id':id(path+'#project'),url:id(path),name:project.title,description:project.purpose||project.role||route.description,author:{'@id':personId},keywords:(project.tools||[]).join(', ')||undefined,sameAs:project.url||undefined,codeRepository:project.repositoryUrl||undefined,isPartOf:{'@id':websiteId}});
  }else{
    const list=path==='/projects/'?deployed.map(item=>({name:item.title,url:id('/projects/'+item.id+'/')}))
      :path==='/experience/'?experiences.map(item=>({name:[item.role,item.organization].filter(Boolean).join(' — '),url:id('/experience/')}))
      :path==='/credentials/'?credentials.map(item=>({name:item.name,url:evidenceUrl(item.url)}))
      :null;
    const page={'@type':'CollectionPage','@id':pageId,url:id(path),name:route.title,description:route.description,isPartOf:{'@id':websiteId}};
    if(list&&list.length)page.mainEntity={'@type':'ItemList',numberOfItems:list.length,itemListElement:list.map((item,index)=>({'@type':'ListItem',position:index+1,name:item.name,url:item.url}))};
    graph.push(page);
  }
  if(path==='/credentials/')for(const item of credentials){
    const url=evidenceUrl(item.url);if(item.sample||!url)continue;
    graph.push({'@type':'EducationalOccupationalCredential','@id':id('/credentials/#'+item.id),name:item.name,url,credentialCategory:item.category||undefined,recognizedBy:item.provider?{'@type':'Organization',name:item.provider}:undefined,expires:expiryDate(item.date)});
  }
  if(path!=='/'){
    const crumbs=[{'@type':'ListItem',position:1,name:'Home',item:id('/')}];
    if(project)crumbs.push({'@type':'ListItem',position:2,name:'Projects',item:id('/projects/')});
    crumbs.push({'@type':'ListItem',position:crumbs.length+1,name:project?project.title:route.title.split(' — ')[0],item:id(path)});
    graph.push({'@type':'BreadcrumbList','@id':id(path+'#breadcrumb'),itemListElement:crumbs});
  }
  return {'@context':'https://schema.org','@graph':graph};
}

function chatDialog(){
  const initials=String(profile.name||'MR').split(/\s+/).filter(Boolean).slice(0,2).map(word=>word[0]).join('');
  const closeIcon='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>';
  const sendIcon='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5m-6 6 6-6 6 6"/></svg>';
  const chatIcon='<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="M20 15a3 3 0 0 1-3 3H9l-5 3V6a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3Z"/><path d="M8 8h8M8 12h5"/></svg>';
  const prompts=[['Show projects','Explore the projects','What I’ve built and the tools behind it'],['Tell me about experience','Experience & roles','Where I’ve worked and contributed'],['How can I get in touch?','Get in touch','Find the best way to reach me']];
  return `<button class="chat-launcher" type="button" data-chat-open aria-controls="portfolio-chat" aria-haspopup="dialog" aria-label="Ask about my work">${chatIcon}<span>Ask about my work</span></button>
<dialog id="portfolio-chat" class="chat-dialog" aria-labelledby="chat-title" aria-describedby="chat-description">
  <div class="dialog-heading chat-heading">
    <div class="chat-identity"><span class="chat-avatar" aria-hidden="true">${e(initials)}</span><div><p id="chat-title" class="chat-title">Portfolio guide</p><p id="chat-description" class="chat-subtitle">A closer look at ${e(profile.name)}’s work</p></div></div>
    <button class="chat-close" type="button" data-dialog-close aria-label="Close chat" title="Close chat">${closeIcon}</button>
  </div>
  <div class="chat-messages" role="log" aria-live="polite" aria-relevant="additions" tabindex="0" aria-label="Conversation">
    <div class="chat-welcome"><p class="chat-eyebrow">Start a conversation</p><p class="chat-welcome-title">Let’s talk<br>about the work.</p><p class="chat-welcome-copy">Ask about my projects, experience, or the tools I use.</p>
      <div class="chat-suggestions" aria-label="Suggested questions">${prompts.map(([question,label,caption])=>`<button type="button" data-chat-question="${e(question)}"><span><span class="chat-prompt-title">${e(label)}</span><span class="chat-prompt-caption">${e(caption)}</span></span>${icon()}</button>`).join('')}</div>
    </div>
  </div>
  <div class="chat-footer"><p class="chat-status" role="status" aria-live="polite" hidden></p>
    <form class="chat-form"><label class="sr-only" for="chat-question">Ask about the portfolio</label><div class="chat-compose"><textarea id="chat-question" name="question" maxlength="500" rows="1" autocomplete="off" placeholder="Ask about my work…" required></textarea><button type="submit" class="chat-send" aria-label="Send question" title="Send question" disabled>${sendIcon}</button></div></form>
    <p class="chat-note">Powered by Groq. Questions &amp; recent context are sent to Groq. AI can make mistakes.</p>
  </div>
</dialog><script id="assistant-data" type="application/json">${safeJson(assistantContent)}</script>`;
}

const route=routes.find(r=>r.path===path);if(!route)throw new Error(`Unknown route: ${path}`);
const publicUrl=new URL(path,SITE_URL).href,community=communityPages.find(page=>page.path===path),isHome=path==='/',project=deployed.find(item=>'/projects/'+item.id+'/'===path);
const body=path==='/projects/'?projects():path==='/experience/'?experience():path==='/credentials/'?credentialPage():path==='/links/'?linksPage():path==='/search/'?searchPage():project?projectPage(project):community?communityPage(community):home();
const faq=isHome?faqSection():'',shareImage=new URL(SHARE_IMAGE,SITE_URL).href;
const html=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="dark"><meta name="theme-color" content="#0a0a0a"><meta name="theme-color" media="(prefers-color-scheme: light)" content="#f7f5f0"><title>${e(route.title)}</title><meta name="description" content="${e(route.description)}"><link rel="canonical" href="${e(publicUrl)}"><meta property="og:title" content="${e(route.title)}"><meta property="og:description" content="${e(route.description)}"><meta property="og:type" content="${project?'article':'website'}"><meta property="og:url" content="${e(publicUrl)}"><meta property="og:site_name" content="${e(profile.name)}"><meta property="og:image" content="${e(shareImage)}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${e(profile.name+' — '+profile.role)}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${e(route.title)}"><meta name="twitter:description" content="${e(route.description)}"><meta name="twitter:image" content="${e(shareImage)}"><link rel="icon" href="/assets/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/assets/apple-touch-icon.png" sizes="180x180"><link rel="manifest" href="/manifest.webmanifest"><link rel="mask-icon" href="/assets/favicon.svg" color="#0a0a0a"><link rel="search" type="application/opensearchdescription+xml" title="${e(profile.name)}" href="/opensearch.xml"><link rel="describedby" type="text/markdown" href="/llms.txt"><script type="application/ld+json">${safeJson(structuredData(path,route))}</script><link rel="preload" href="/assets/libre-caslon-display-regular.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="/assets/manrope-regular.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/styles.css"><script src="/client.mjs" type="module"></script></head><body class="${isHome?'home-page':path.slice(1,-1).replaceAll('/','-')+'-page'}"><a class="skip-link" href="#main">Skip to content</a>${navigation(path)}<div class="content-area"><div class="page-shell"><main id="main">${body}${faq}</main>${isHome?'':footer()}</div></div>${chatDialog()}</body></html>`;
const output=basePath==='/'?html:html.replace(/<link[^>]+rel="(?:manifest|search|describedby)"[^>]*>/g,'').replace('<head>','<head><meta name="robots" content="noindex, nofollow">');
return output.replace(/((?:href|src)=")\/(?!\/)([^"\s]*)"/g,(_,start,destination)=>start+e(basePath)+destination+'"');
}
