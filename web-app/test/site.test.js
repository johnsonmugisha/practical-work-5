// Unit tests for site.js (Node.js built-in test runner, no extra packages)
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const site = require('../site');

describe('study planner', () => {
  it('adds up the weekly hours', () => {
    assert.equal(site.totalHours([{ hours: 2 }, { hours: 3 }]), 5);
    assert.equal(site.totalHours(site.modules), 23);
  });

  it('ignores missing hour values', () => {
    assert.equal(site.totalHours([{ hours: 4 }, {}]), 4);
  });

  it('escapes HTML special characters', () => {
    assert.equal(site.escapeHtml('<b>"A&B"</b>'), '&lt;b&gt;&quot;A&amp;B&quot;&lt;/b&gt;');
  });

  it('builds a page with every module and the release version', () => {
    const html = site.buildPage(site.modules, 'v9.9.9');
    for (const m of site.modules) assert.ok(html.includes(m.title), m.title);
    assert.ok(html.includes('v9.9.9'));
    assert.ok(html.includes('23 hours per week'));
  });

  it('writes index.html to the output folder', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'planner-'));
    const file = site.writeSite(dir);
    assert.ok(fs.readFileSync(file, 'utf8').includes('<h1>Study Planner</h1>'));
  });
});
