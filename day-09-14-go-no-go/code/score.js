// Go / No-Go decision. The AI matched each checklist item with Coretech's data;
// here fixed rules turn that into a decision, so the same tender always gets the same answer.
const j = $input.first().json;
const STATUSES = ['met', 'partial', 'not_met', 'unknown'];
const norm = (s) => String(s || 'unknown').toLowerCase().trim().replace(/[\s-]+/g, '_');
const isTrue = (v) => v === true || String(v).toLowerCase() === 'true';

const items = (Array.isArray(j.checklist) ? j.checklist : []).filter((c) => c && c.item);
items.forEach((c) => { c.status = STATUSES.includes(norm(c.status)) ? norm(c.status) : 'unknown'; c.mandatory = isTrue(c.mandatory); });

const total = items.length;
const count = (s) => items.filter((c) => c.status === s).length;
const met = count('met'), partial = count('partial'), notMet = count('not_met'), unknown = count('unknown');
const fit = total ? Math.round(((met + 0.5 * partial) / total) * 100) : 0;
const hardFails = items.filter((c) => c.mandatory && c.status === 'not_met');

let decision, reason;
if (!total) { decision = 'NO-GO'; reason = 'No requirements found – review manually.'; }
else if (j.deadline_valid && j.days_left < 0) { decision = 'NO-GO'; reason = 'The deadline has passed.'; }
else if (hardFails.length) { decision = 'NO-GO'; reason = `${hardFails.length} mandatory requirement(s) not met.`; }
else if (fit < 50) { decision = 'NO-GO'; reason = `Fit score ${fit}% is below 50%.`; }
else if (fit < 80 || notMet || unknown || partial) { decision = 'GO WITH CONDITIONS'; reason = `Fit ${fit}% – close the gaps before bidding.`; }
else { decision = 'GO'; reason = `Fit ${fit}% and no gaps found.`; }
if (j.deadline_valid && j.days_left >= 0 && j.days_left < 3) reason += ` Only ${j.days_left} day(s) left!`;

const order = { not_met: 0, unknown: 1, partial: 2, met: 3 };
const gaps = items.filter((c) => c.status !== 'met')
  .sort((a, b) => (b.mandatory - a.mandatory) || (order[a.status] - order[b.status]));
const actions = [...new Set(gaps.map((c) => clean(c.action)).filter(Boolean))].slice(0, 5);
function clean(s) { return String(s ?? '').trim(); }

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const icon = { 'GO': '🟢', 'GO WITH CONDITIONS': '🟡', 'NO-GO': '🔴' }[decision];
const sIcon = { met: '✅', partial: '🟠', not_met: '❌', unknown: '❔' };

let block = `${icon} <b>${decision}</b> · Fit score <b>${fit}%</b>\n` +
  `✅${met} 🟠${partial} ❌${notMet} ❔${unknown} of ${total} requirements\n💬 ${esc(reason)}\n`;
if (hardFails.length) block += `\n<b>Deal breakers:</b>\n` + hardFails.slice(0, 5).map((c) => `❌ ${esc(c.item)}`).join('\n') + '\n';
const other = gaps.filter((c) => !hardFails.includes(c)).slice(0, 5);
if (other.length) block += `\n<b>Gaps:</b>\n` + other.map((c) => `${sIcon[c.status]} ${esc(c.item)}${c.gap ? ' – ' + esc(c.gap) : ''}`).join('\n') + '\n';
if (actions.length) block += `\n<b>Next actions:</b>\n` + actions.map((a, i) => `${i + 1}. ${esc(a)}`).join('\n') + '\n';
if (j.fit_summary) block += `\n📝 ${esc(j.fit_summary)}\n`;
if (block.length > 2500) block = block.slice(0, 2490) + '…\n';

const page = `Fit score ${fit}% · ${reason}\n` +
  `Met ${met} · Partial ${partial} · Not met ${notMet} · Unknown ${unknown} (of ${total})` +
  (actions.length ? `\n\nNext actions:\n${actions.map((a, i) => `${i + 1}. ${a}`).join('\n')}` : '');

return [{
  json: {
    ...j,
    checklist: items,
    decision, decision_icon: icon, fit_score: fit, decision_reason: reason,
    met, partial, not_met: notMet, unknown, total_requirements: total,
    hard_fails: hardFails.map((c) => c.item), actions,
    decision_block_html: block, decision_page_text: page,
  },
}];
