#!/usr/bin/env node
// READ-ONLY restore check. Runs on YOUR Mac against the backups in ~/lvr-backups (made by backup-database.js). Never touches the live database.
// Proves each saved file unzips and parses, counts records, and compares to the previous week so a sudden loss of data stands out.
// Usage: node ~/.lvr/backup-verify.js [folder-date YYYY-MM-DD]   Prints counts only, never data.
const fs = require('fs'), path = require('path'), os = require('os'), zlib = require('zlib');
const ROOT = process.env.BACKUP_OUT || path.join(os.homedir(), 'lvr-backups');
const days = fs.existsSync(ROOT) ? fs.readdirSync(ROOT).filter(d => /^\d{4}-\d{2}-\d{2}$/.test(d)).sort() : [];
if (!days.length) { console.log('No backups found in ' + ROOT + '. Run backup-setup.sh first.'); process.exit(1); }
const want = process.argv[2] || days[days.length - 1];
const idx = days.indexOf(want); if (idx < 0) { console.log('No folder ' + want); process.exit(1); }
const prev = idx > 0 ? days[idx - 1] : null;
const count = f => { const j = JSON.parse(zlib.gunzipSync(fs.readFileSync(f)).toString()); return j && typeof j === 'object' ? Object.keys(j).length : 1; };
let bad = 0, drops = 0, ok = 0;
for (const f of fs.readdirSync(path.join(ROOT, want)).filter(x => x.endsWith('.json.gz')).sort()) {
  try {
    const n = count(path.join(ROOT, want, f)); ok++;
    let note = '';
    if (prev && fs.existsSync(path.join(ROOT, prev, f))) {
      const p = count(path.join(ROOT, prev, f));
      if (p >= 10 && n < p * 0.8) { drops++; note = '  <-- DROPPED from ' + p + ' (check this)'; }
    }
    console.log('ok   ' + f.replace('.json.gz', '') + ': ' + n + ' records' + note);
  } catch (e) { bad++; console.log('BAD  ' + f + ': ' + e.message); }
}
console.log('\nVERIFY ' + want + ': ' + ok + ' files restore cleanly, ' + bad + ' damaged, ' + drops + ' dropped by 20% or more' + (prev ? ' (compared with ' + prev + ')' : ' (no earlier week to compare)'));
console.log('To restore an area, tell Claude which one and which date: nothing is ever restored automatically.');
process.exit(bad || drops ? 2 : 0);
