import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as content from '../src/content.mjs';
import {routes} from '../src/content.mjs';
import {renderPage} from '../src/render.mjs';

test('every public route renders the mobile bottom dock with primary destinations and guide trigger', () => {
  for (const route of routes) {
    const html = renderPage(route.path);
    const dockMatch = html.match(/<nav class="mobile-dock" aria-label="Mobile quick navigation">([\s\S]*?)<\/nav>/);
    assert.ok(dockMatch, `${route.path} should render .mobile-dock`);
    const dock = dockMatch[1];

    for (const href of ['/', '/projects/', '/experience/', '/credentials/']) {
      assert.ok(dock.includes(`href="${href}"`), `${route.path} mobile dock should link to ${href}`);
    }
    assert.match(dock, /<button[^>]*data-chat-open[^>]*aria-controls="portfolio-chat"/);

    if (route.path === '/') {
      assert.match(dock, /href="\/"[^>]*aria-current="page"/);
    } else if (route.path === '/projects/' || route.path.startsWith('/projects/')) {
      assert.match(dock, /href="\/projects\/"[^>]*aria-current="page"/);
    } else if (route.path === '/experience/') {
      assert.match(dock, /href="\/experience\/"[^>]*aria-current="page"/);
    } else if (route.path === '/credentials/') {
      assert.match(dock, /href="\/credentials\/"[^>]*aria-current="page"/);
    }
  }
});

test('mobile top bar displays brand monogram and owner name with menu sheet trigger', () => {
  const html = renderPage('/');
  const barMatch = html.match(/<div class="mobile-bar">([\s\S]*?)<\/div>/);
  assert.ok(barMatch, 'Home should render .mobile-bar');
  const bar = barMatch[1];
  assert.match(bar, /class="mobile-brand"/);
  assert.match(bar, /Miggy Rivera/);
  assert.match(bar, /data-dialog-open="mobile-navigation"/);
});

test('preview basePath prefixes all mobile dock links without altering external URLs', () => {
  const preview = renderPage('/projects/', {
    ...content,
    basePath: '/admin/preview/mobile/'
  });
  const dock = preview.match(/<nav class="mobile-dock"[\s\S]*?<\/nav>/)[0];
  assert.match(dock, /href="\/admin\/preview\/mobile\/"/);
  assert.match(dock, /href="\/admin\/preview\/mobile\/projects\/"/);
  assert.match(dock, /href="\/admin\/preview\/mobile\/experience\/"/);
  assert.match(dock, /href="\/admin\/preview\/mobile\/credentials\/"/);
});

test('styles.css defines Option A mobile app rules for dock, bottom sheets, segmented folio, and chip grids', () => {
  const css = fs.readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
  assert.match(css, /\.mobile-dock\{display:none\}/);
  assert.match(css, /@media\(max-width:1024px\)[\s\S]*?\.mobile-dock\{display:grid/);
  assert.match(css, /@media\(max-width:600px\)[\s\S]*?\.folio-tabs\{[^}]*display:grid/);
  assert.match(css, /@media\(max-width:600px\)[\s\S]*?\.project-diagram\{[^}]*flex-direction:column/);
  assert.match(css, /@media\(max-width:600px\)[\s\S]*?\.tech-stack-list\{[^}]*display:grid/);
  assert.match(css, /@media\(max-width:600px\)[\s\S]*?\.profile-links\{[^}]*display:grid/);
});

test('projects page cards render tool pills, single-row footer with GitHub icon button, and omit redundant Project details button', () => {
  const html = renderPage('/projects/');
  assert.doesNotMatch(html, />Project details</);
  assert.match(html, /class="tile-tags"/);
  assert.match(html, /class="tile-footer"/);
  assert.match(html, /class="repo-icon-link"[^>]*href="https:\/\/github\.com\/migsrvr\/awssbgjru"[^>]*aria-label="View AWS Website source code on GitHub"/);
  assert.match(html, /id="hydra"[\s\S]*?Website link coming soon/);
});

test('individual project page renders hero actions, workflow diagram, visual tech stack logos, and project pager without redundant owner row', () => {
  const aws = renderPage('/projects/aws-website/');
  assert.match(aws, /class="project-hero-actions"/);
  assert.match(aws, /class="repo-icon-link"[^>]*href="https:\/\/github\.com\/migsrvr\/awssbgjru"/);
  assert.match(aws, /class="project-diagram"/);
  assert.match(aws, /Registration/);
  assert.match(aws, /class="tech-stack-list/);
  assert.match(aws, /\/assets\/tech\/fastapi\.svg/);
  assert.doesNotMatch(aws, /<dt>Owner<\/dt>/);
  assert.match(aws, /<nav class="project-pager" aria-label="Other projects">/);
  assert.match(aws, /href="\/projects\/aws-photobooth\/"/);
});

