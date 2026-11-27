// site.js - builds the Study Planner web page into the "public" folder.
// Run with: npm run build
const fs = require('fs');
const path = require('path');

const VERSION = process.env.RELEASE_VERSION || require('./package.json').version;

// Modules of the study plan (dummy data)
const modules = [
  { code: 'DEV401', title: 'DevOps Practices', hours: 6 },
  { code: 'NET402', title: 'Network Security', hours: 4 },
  { code: 'CLD403', title: 'Cloud Fundamentals', hours: 5 },
  { code: 'PRJ404', title: 'Final Year Project', hours: 8 },
];

// Total study hours per week
function totalHours(list) {
  return list.reduce((sum, m) => sum + (Number(m.hours) || 0), 0);
}

// Escape text before putting it inside HTML
function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Build the HTML page
function buildPage(list = modules, version = VERSION) {
  const rows = list
    .map((m) => `      <tr><td>${escapeHtml(m.code)}</td><td>${escapeHtml(m.title)}</td><td>${m.hours} h</td></tr>`)
    .join('\n');
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Study Planner</title>
  <style>
    body { font-family: Tahoma, sans-serif; margin: 36px; background: #f3f7fb; color: #1c2b39; }
    h1 { color: #0d47a1; }
    table { border-collapse: collapse; min-width: 420px; background: #fff; }
    td, th { border: 1px solid #c5d3e0; padding: 6px 12px; text-align: left; }
    th { background: #e3edf7; }
  </style>
</head>
<body>
  <h1>Study Planner</h1>
  <p>Weekly plan - deployed automatically by a CI/CD pipeline.</p>
  <table>
    <thead><tr><th>Code</th><th>Module</th><th>Hours</th></tr></thead>
    <tbody>
${rows}
    </tbody>
  </table>
  <p><b>Total:</b> ${totalHours(list)} hours per week &middot; <b>Release:</b> ${escapeHtml(version)}</p>
  <p style="color:#607080">MUGISHA Johnson - 26RP02147</p>
</body>
</html>
`;
}

// Write public/index.html
function writeSite(outDir = path.join(__dirname, 'public')) {
  fs.mkdirSync(outDir, { recursive: true });
  const target = path.join(outDir, 'index.html');
  fs.writeFileSync(target, buildPage());
  return target;
}

module.exports = { modules, totalHours, escapeHtml, buildPage, writeSite };

if (require.main === module) {
  console.log(`Site written to ${writeSite()} (release ${VERSION})`);
}
