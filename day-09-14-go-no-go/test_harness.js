// Runs the Score & decide Code node locally with a fake AI output.
// Usage: node test_harness.js [fake_ai_output.json] [days_left]
const fs = require('fs'), path = require('path');
const data = JSON.parse(fs.readFileSync(path.join(__dirname, process.argv[2] || 'fake_ai_output.json'), 'utf8'));
if (process.argv[3] !== undefined) data.days_left = Number(process.argv[3]);
const src = fs.readFileSync(path.join(__dirname, 'code', 'score.js'), 'utf8');
const r = new Function('$input', src)({ first: () => ({ json: data }) })[0].json;
console.log(`${r.decision} · ${r.fit_score}% · ${r.decision_reason}\n`);
console.log(r.decision_block_html.replace(/<\/?b>/g, ''));
