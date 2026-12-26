import test from 'node:test';
import assert from 'node:assert/strict';
import { extractMermaidBlocks, getMermaidSource, parseRenderCli } from '../scripts/render-mermaid.mjs';

test('extractMermaidBlocks gets fenced mermaid blocks from Markdown and ignores other fences', () => {
  const md = '# Map\n\n```js\nlet x = 1;\n```\n\n```mermaid\nmindmap\n  root((Книга))\n    Ветвь\n```\n\n```mermaid\ngraph TD\n  A --> B\n```';
  const blocks = extractMermaidBlocks(md);
  assert.equal(blocks.length, 2);
  assert.match(blocks[0], /^mindmap/);
  assert.match(blocks[1], /^graph TD/);
  const fromMd = getMermaidSource(md, 'map.md');
  assert.equal(fromMd.blocks, 2);
  assert.match(fromMd.source, /mindmap/);
  const fromMmd = getMermaidSource('graph LR\n  A --> B\n', 'diagram.mmd');
  assert.equal(fromMmd.source, 'graph LR\n  A --> B');
  assert.throws(() => getMermaidSource('# no diagram', 'x.md'), /mermaid/i);
});

test('render CLI parses input, width, output name and SVG/PNG switches', () => {
  const a = parseRenderCli(['deep/map.md', '--name', 'mindmap', '--width', '1200', '--no-png', '--json']);
  assert.equal(a.input, 'deep/map.md');
  assert.equal(a.opts.name, 'mindmap');
  assert.equal(a.opts.width, 1200);
  assert.equal(a.opts.png, false);
  assert.equal(a.opts.svg, true);
  assert.equal(a.json, true);
  const b = parseRenderCli(['--no-svg', 'x.mmd']);
  assert.equal(b.opts.svg, false);
  assert.equal(b.opts.png, true);
});
