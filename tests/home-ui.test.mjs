import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {readFileSync} from 'node:fs';
import {createSeedDraft,toContent} from '../src/model.mjs';
import {renderPage} from '../src/render.mjs';

const mainOf=html=>html.match(/<main id="main">([\s\S]*?)<\/main>/)[1];
const profileLinksOf=html=>{
  const main=mainOf(html);
  const match=main.match(/<div class="profile-links">([\s\S]*?)<\/div>/);
  assert.ok(match,'home renders a .profile-links container');
  return match[1];
};
const anchorsOf=block=>block.match(/<a class="profile-link"[\s\S]*?<\/a>/g)||[];
const labelOf=anchor=>anchor.match(/<span class="profile-link-label">([^<]*)<\/span>/)?.[1];
const cssPromise=readFile(new URL('../src/styles.css',import.meta.url),'utf8');

test('home profile links are exactly Résumé, GitHub and LinkedIn icon buttons',()=>{
  const block=profileLinksOf(renderPage('/'));
  const anchors=anchorsOf(block);
  assert.equal(anchors.length,3);
  assert.deepEqual(anchors.map(labelOf),['Résumé','GitHub','LinkedIn']);
  assert.doesNotMatch(block,/mailto:/);
  for(const anchor of anchors)assert.match(anchor,/<svg/);
  assert.match(anchors[0],/rel="noopener"/);
  assert.match(anchors[1],/rel="me noopener noreferrer"/);
  assert.match(anchors[2],/rel="me noopener noreferrer"/);
  for(const anchor of anchors)assert.match(anchor,/target="_blank"/);
});

test('email stays in the sidebar after leaving the home profile links',()=>{
  const html=renderPage('/');
  const sidebar=html.match(/<aside class="site-sidebar">([\s\S]*?)<\/aside>/)[1];
  assert.match(sidebar,/rivera\.dev\.miggy@gmail\.com/);
});

test('a missing LinkedIn URL leaves only two profile buttons',()=>{
  const draft=createSeedDraft(),profile=draft.entries.find(entry=>entry.collection==='profile');
  profile.data.linkedin=null;
  const anchors=anchorsOf(profileLinksOf(renderPage('/',toContent(draft))));
  assert.equal(anchors.length,2);
  assert.deepEqual(anchors.map(labelOf),['Résumé','GitHub']);
});

test('home lists drop the last-row rule so sections show a single divider',async()=>{
  const css=await cssPromise;
  const rule=css.match(/([^{}]*:last-child[^{}]*)\{([^}]*border-bottom:0[^}]*)\}/g)||[];
  const covered=rule.join('\n');
  assert.match(covered,/\.compact-experience>li:last-child/);
  assert.match(covered,/\.credential-preview>li:last-child/);
  assert.match(renderPage('/experience/'),/experience-row/);
  assert.match(renderPage('/credentials/'),/credential-row/);
});

test('profile links CSS lays out three equal columns at every width',async()=>{
  const css=await cssPromise;
  assert.match(css,/(^|\n)\.profile-links\{[^}]*grid-template-columns:repeat\(3,minmax\(0,1fr\)\)/);
  assert.match(css,/@media\(max-width:600px\)[\s\S]*?\.profile-links\{[^}]*display:grid[^}]*repeat\(3,minmax\(0,1fr\)\)/);
  const narrow=css.match(/@media\(max-width:360px\)\{([\s\S]*?)\n\}/)[1];
  for(const [,selectors,body] of narrow.matchAll(/([^{}]+)\{([^}]*)\}/g)){
    if(/grid-template-columns:1fr/.test(body))assert.doesNotMatch(selectors,/\.profile-links/);
  }
});

test('links page actions use their own row, not the home button grid',()=>{
  const main=renderPage('/links/').match(/<main id="main">([\s\S]*?)<\/main>/)[1];
  assert.doesNotMatch(main,/class="profile-links"/,'the 3-column home grid is home-only');
  assert.match(main,/<div class="link-actions">[\s\S]*?Read the projects[\s\S]*?View experience[\s\S]*?<\/div>/);
  const css=readFileSync('src/styles.css','utf8');
  assert.match(css,/\.link-actions\{[^}]*display:flex[^}]*flex-wrap:wrap/);
  assert.match(css,/\.link-actions \.text-link\{[^}]*margin-block:0/,'wrapped links must not overlap');
});

test('phone-width profile buttons drop the arrow and tighten padding at 600px, not only at 360px',()=>{
  const css=readFileSync('src/styles.css','utf8');
  const block=width=>{const start=css.indexOf(`@media(max-width:${width}px){`);let depth=0,i=css.indexOf('{',start);for(;i<css.length;i++){if(css[i]==='{')depth++;else if(css[i]==='}'&&--depth===0)break;}return css.slice(start,i);};
  assert.match(block(600),/\.profile-link\{[^}]*padding:8px[^}]*font-size:12px/);
  assert.match(block(600),/\.profile-link \.icon\{display:none\}/);
});
