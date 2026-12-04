#!/usr/bin/env python3
"""Shane (2026-12-04): first name and last name stay mandatory on every form; cell phone and email are collected; a social media handle is OPTIONAL, with a choice of which one (Instagram, TikTok, ...).
Adds that optional field (select + handle) after the phone field of every Key Technologies lead form, and makes the short home form's phone required like the others.
key-platform/lead-send.js reads socialHandle / socialPlatform from the submitted form (like the three qualifier answers), so no page script changes. Idempotent."""
import re, pathlib
SITE = pathlib.Path('sites/key-technologies')
OPTS = ''.join('<option value="%s">%s</option>' % (o, o) for o in ['Instagram','TikTok','Facebook','X (Twitter)','LinkedIn','YouTube','Other'])
def field(p):
    return ('<div class="field social-row"><label for="%s-social">Social media handle <span class="opt">(optional)</span></label>'
            '<div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.4fr);gap:10px">'
            '<select id="%s-social-kind" name="socialPlatform" aria-label="Which social media">%s</select>'
            '<input id="%s-social" name="socialHandle" type="text" maxlength="60" placeholder="@yourname" autocomplete="off" autocapitalize="off" spellcheck="false"></div></div>') % (p, p, OPTS, p)
PAGES = ['index.html','law.html','medical-dental.html','real-estate.html','ecommerce.html','restaurants.html','chiropractors-specialists.html','mobile-apps.html','website-development.html','book.html']
for rel in PAGES:
    f = SITE / rel; s = f.read_text(encoding='utf-8'); o = s
    for pid in ('s-phone', 'au-phone', 'bp'):
        if ('id="%s"' % pid) not in s: continue
        prefix = {'s-phone': 's', 'au-phone': 'au', 'bp': 'b'}[pid]
        if ('id="%s-social"' % prefix) in s: continue
        m = re.search(r'(<input id="%s"[^>]*>)(\s*</div>)' % pid, s) or re.search(r'(<input id="%s"[^>]*>)' % pid, s)
        end = m.end()
        # for the inline book.html layout the field div closes right after the input
        if m.lastindex == 2 or s[end:end+6] == '</div>':
            if m.lastindex != 2: end += 6
            s = s[:end] + '\n' + field(prefix) + s[end:]
    # the short home form and every other s-phone: label + required
    s = s.replace('Phone Number <span class="opt">(optional)</span>', 'Cell phone <span class="req" aria-hidden="true">*</span> (for texts)')
    s = re.sub(r'(<input id="s-phone" name="phone" type="tel" autocomplete="tel")(?![^>]*required)', r'\1 required', s)
    if s != o: f.write_text(s, encoding='utf-8'); print(rel, 'updated')
    else: print(rel, 'unchanged')
# lead-send.js: read the optional social fields
js = SITE / 'key-platform/lead-send.js'; t = js.read_text(encoding='utf-8')
if 'socialHandle' not in t:
    old = "    [['businessDoes', 160], ['wantDone', 600], ['startWhen', 60]].forEach(function (p) {\n      var el = lastForm.elements[p[0]];\n      if (el && !data[p[0]]) data[p[0]] = String(el.value || '').trim().slice(0, p[1]);\n    });\n"
    new = old + "    // optional social media handle (and which one it is): saved only when a handle was typed\n    var sh = lastForm.elements.socialHandle, sp = lastForm.elements.socialPlatform;\n    if (sh && String(sh.value || '').trim()) { data.socialHandle = String(sh.value).trim().slice(0, 60); if (sp) data.socialPlatform = String(sp.value || '').trim().slice(0, 30); }\n"
    assert old in t
    js.write_text(t.replace(old, new), encoding='utf-8'); print('lead-send.js updated')
