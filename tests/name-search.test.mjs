import test from 'node:test';
import assert from 'node:assert/strict';
import {createSeedDraft,toContent,validateEntry,getRoutes} from '../src/model.mjs';
import {renderPage} from '../src/render.mjs';
import {llmsTxt,llmsFullTxt} from '../src/discovery.mjs';

const graph=html=>[...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap(m=>{const doc=JSON.parse(m[1]);return doc['@graph']||[doc];});
const person=html=>graph(html).find(node=>node['@type']==='Person');
const meta=(html,name)=>html.match(new RegExp(`<meta name="${name}" content="([^"]*)"`))?.[1];
function draftWith(changes={}){
  const draft=createSeedDraft(),profile=draft.entries.find(e=>e.collection==='profile');
  Object.assign(profile.data,changes);return draft;
}

test('profile accepts location, education, SEO description, and extra profile links',()=>{
  const profile=createSeedDraft().entries.find(e=>e.collection==='profile');
  const data={...profile.data,location:'Metro Manila, Philippines',education:'Jose Rizal University',metaDescription:'Short summary.',profiles:['https://dev.to/example']};
  const parsed=validateEntry('profile',{...profile,data}).data;
  assert.equal(parsed.location,'Metro Manila, Philippines');assert.equal(parsed.education,'Jose Rizal University');
  assert.equal(parsed.metaDescription,'Short summary.');assert.deepEqual(parsed.profiles,['https://dev.to/example']);
  assert.throws(()=>validateEntry('profile',{...profile,data:{...data,profiles:['javascript:alert(1)']}}));
  assert.throws(()=>validateEntry('profile',{...profile,data:{...data,metaDescription:'x'.repeat(161)}}));
  assert.deepEqual(validateEntry('profile',{...profile,data:{...profile.data,profiles:undefined}}).data.profiles,[]);
});

test('Person entity names location, school, current employers, and every public profile once',()=>{
  const html=renderPage('/',toContent(draftWith({profiles:['https://dev.to/example','https://github.com/migsrvr']})));
  const p=person(html);
  assert.deepEqual(p.alternateName,['Miggy G. Rivera','migsrvr']);
  assert.equal(p.givenName,'Miggy');assert.equal(p.familyName,'Rivera');
  assert.equal(p.homeLocation.address.addressRegion,'Metro Manila');assert.equal(p.homeLocation.address.addressCountry,'PH');
  assert.equal(p.alumniOf.name,'Jose Rizal University');
  const employers=p.worksFor.map(org=>org.name);
  assert.ok(employers.includes('Top Realty Corporation'));assert.ok(employers.includes('WorkFlow PH'));
  assert.ok(!employers.includes('FlyRank AI'),'ended roles are not current employers');
  assert.deepEqual(p.affiliation.map(org=>org.name),['AWS Student Builder Group — JRU'],'student organizations are listed once as affiliations');
  assert.ok(p.sameAs.includes('https://dev.to/example'));assert.ok(p.sameAs.includes('https://www.linkedin.com/in/miggy-rivera-b20047296/'));
  assert.ok(!p.sameAs.includes('https://www.awssbgjru.me'),'project sites are not identity pages');
  assert.equal(new Set(p.sameAs).size,p.sameAs.length,'sameAs has no duplicates');
  assert.equal(p.image['@type'],'ImageObject');assert.match(p.image.url,/^https:\/\/www\.miggyrivera\.tech\//);
  assert.equal(p.mainEntityOfPage,'https://www.miggyrivera.tech/');
});

test('home title and description carry the name, role, and location',()=>{
  const html=renderPage('/',toContent(draftWith()));
  assert.match(html.match(/<title>([^<]*)<\/title>/)[1],/^Miggy Rivera — Software developer in Metro Manila, Philippines$/);
  const description=meta(html,'description');
  assert.ok(description.length<=160);assert.match(description,/Miggy Rivera/);assert.match(description,/Metro Manila/);
  const fallback=renderPage('/',toContent(draftWith({metaDescription:null,intro:'A plain introduction.'})));
  assert.equal(meta(fallback,'description'),'A plain introduction.');
  const noLocation=renderPage('/',toContent(draftWith({location:null})));
  assert.match(noLocation,/<title>Miggy Rivera — Software developer<\/title>/);
});

test('project pages put the owner name in every title',()=>{
  const routes=getRoutes(toContent(draftWith()));
  const project=routes.find(route=>route.path.startsWith('/projects/')&&route.path!=='/projects/');
  assert.match(project.title,/ by Miggy Rivera$/);
});

test('FAQ and llms files open with one unambiguous identity sentence',()=>{
  const content=toContent(draftWith());
  const identity='Miggy Rivera is a software developer and student at Jose Rizal University, based in Metro Manila, Philippines.';
  const html=renderPage('/',content);
  const faq=graph(html).find(node=>node['@type']==='FAQPage');
  assert.ok(faq.mainEntity[0].acceptedAnswer.text.startsWith(identity));
  for(const file of [llmsTxt(content,content.routes),llmsFullTxt(content,content.routes)]){
    assert.equal(file.split('\n')[2],identity);
    assert.match(file,/- Location: Metro Manila, Philippines/);assert.match(file,/- Education: Jose Rizal University/);
  }
});
