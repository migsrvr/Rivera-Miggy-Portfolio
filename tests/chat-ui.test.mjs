import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {renderPage} from '../src/render.mjs';

const css = fs.readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');

const escape = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Returns the declaration body of the first rule whose selector list is exactly `selector`.
const ruleBody = (source, selector) => {
  const match = source.match(new RegExp(`(?:^|[}\\s])${escape(selector)}\\{([^}]*)\\}`, 'm'));
  return match ? match[1] : null;
};

// Returns the inner text of every @media block whose prelude matches `prelude`.
const mediaBlocks = (source, prelude) => {
  const blocks = [];
  let index = 0;
  while ((index = source.indexOf('@media', index)) !== -1) {
    const open = source.indexOf('{', index);
    const header = source.slice(index + 6, open).trim();
    let depth = 1, cursor = open + 1;
    while (depth && cursor < source.length) {
      if (source[cursor] === '{') depth++;
      else if (source[cursor] === '}') depth--;
      cursor++;
    }
    if (prelude.test(header)) blocks.push(source.slice(open + 1, cursor - 1));
    index = cursor;
  }
  return blocks;
};

const topLevel = mediaBlocks(css, /.*/).reduce((rest, block) => rest.replace(block, ''), css);

test('chat answer link chips cancel the base text-link negative block margin', () => {
  const body = ruleBody(topLevel, '.chat-answer-links .text-link');
  assert.ok(body, 'expected a .chat-answer-links .text-link rule');
  assert.match(body, /(?:^|;)margin-block:0(?:;|$)/);
});

test('chat retry button uses a full margin shorthand instead of only margin-top', () => {
  const body = ruleBody(topLevel, '.chat-message>[data-chat-retry]');
  assert.ok(body, 'expected a .chat-message>[data-chat-retry] rule');
  assert.match(body, /(?:^|;)margin:12px 0 0(?:;|$)/);
  assert.doesNotMatch(body, /margin-top:/);
});

test('mobile chat bottom sheet overrides the modal dialog max-width', () => {
  const blocks = mediaBlocks(css, /^\(max-width:600px\)$/);
  assert.ok(blocks.length, 'expected a @media(max-width:600px) block');
  const body = blocks.map((block) => ruleBody(block, '.chat-dialog')).find(Boolean);
  assert.ok(body, 'expected a .chat-dialog rule inside the 600px block');
  assert.match(body, /(?:^|;)max-width:none(?:;|$)/);
});

test('mid-width desktop collapses the chat launcher to a circular icon button', () => {
  const blocks = mediaBlocks(css, /min-width:1025px\)\s*and\s*\(max-width:1299px/);
  assert.ok(blocks.length, 'expected a @media(min-width:1025px) and (max-width:1299px) block');
  const block = blocks.join('\n');
  const launcher = ruleBody(block, '.chat-launcher');
  assert.ok(launcher, 'expected a .chat-launcher rule in the 1025-1299px block');
  assert.match(launcher, /border-radius:50%/);
  assert.match(launcher, /width:48px/);
  assert.match(launcher, /height:48px/);
  const label = ruleBody(block, '.chat-launcher span');
  assert.ok(label, 'expected the launcher text span to be visually hidden');
  assert.match(label, /position:absolute/);
  assert.match(label, /width:1px/);
});

test('desktop page column leaves room below content for the fixed chat launcher', () => {
  const blocks = mediaBlocks(css, /^\(min-width:1025px\)$/);
  const body = blocks.map((block) => ruleBody(block, '.page-shell')).find(Boolean);
  assert.ok(body, 'expected a .page-shell rule inside @media(min-width:1025px)');
  const padding = body.match(/padding-bottom:(\d+)px/);
  assert.ok(padding && Number(padding[1]) >= 96, 'desktop page-shell bottom padding should be at least 96px');
});

test('chat header identity text wrapper can shrink beside the close button', () => {
  const body = ruleBody(topLevel, '.chat-identity>div');
  assert.ok(body, 'expected a .chat-identity>div rule');
  assert.match(body, /min-width:0/);
});

test('chat launcher keeps an accessible name when its text is visually hidden', () => {
  const html = renderPage('/');
  assert.match(html, /<button class="chat-launcher"[^>]*aria-label="Ask about my work"/);
});
