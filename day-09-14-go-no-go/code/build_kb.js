// Turns the 4 company tabs into one text block for Gemini.
const clean = (v) => String(v ?? '').trim();
const rows = (node) =>
  $(node).all().map((i) => i.json).filter((r) => Object.values(r).some((v) => clean(v) !== ''));

const toLines = (list) =>
  list
    .map((r) =>
      Object.entries(r)
        .filter(([k, v]) => k !== 'row_number' && clean(v) !== '')
        .map(([k, v]) => `${k}: ${clean(v)}`)
        .join(' | ')
    )
    .map((line, i) => `${i + 1}. ${line}`)
    .join('\n');

const profile = rows('Read Profile').map((r) => `- ${clean(r.field)}: ${clean(r.value)}`).join('\n');
const projects = rows('Read Past Projects');
const certs = rows('Read Certifications');
const team = rows('Read Team');

if (!profile) throw new Error('Profile tab is empty – check the tab names in the sheet.');

const kb = [
  '## COMPANY PROFILE', profile,
  `## PAST PROJECTS (${projects.length})`, toLines(projects),
  `## CERTIFICATIONS (${certs.length})`, toLines(certs),
  `## TEAM (${team.length})`, toLines(team),
].join('\n\n');

return [{ json: { kb } }];
