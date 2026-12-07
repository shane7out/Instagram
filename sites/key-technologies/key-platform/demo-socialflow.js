/* KEY Platform demo: the weekly social media workflow (Shane 2026-12-07: "do a workflow"). Fictional sample business and owner. Everything runs in the visitor's browser;
   nothing is sent, posted or stored. A person approves every post; no views, followers or clients are promised. */
(function () {
  'use strict';
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function q(s, r) { return (r || document).querySelector(s); }
  var STEPS = [
    { t: 'Learn the business', ai: 'Reads your website and notes, then drafts a one-page voice sheet: tone, words to use and avoid, offers, hours.', you: 'Answer ten short questions (about 20 minutes) and approve the voice sheet.',
      sample: ['Tone: warm, calm, never pushy', 'Say: "small classes", "all levels"', 'Do not say: "guaranteed", "best in town"', 'Offers and hours: only from the approved list'] },
    { t: 'Plan the weeks', ai: 'Drafts a two-week calendar of eight ideas that match your offers and what your customers ask about.', you: 'Keep, swap or remove ideas. Nothing moves on without you.',
      sample: ['Mon: Meet the instructor (Reel)', 'Wed: 3 stretches for desk workers (Reel)', 'Fri: Beginner class this weekend (Post)', 'Sun: A question we get a lot (Story)'] },
    { t: 'Write the scripts', ai: 'Writes a short script and caption for each approved idea, and flags any claim it cannot support.', you: 'Edit any line so it sounds like you.',
      sample: ['Hook: "Sitting all day? Try this."', 'Line 1: Three gentle stretches, thirty seconds each.', 'Line 2: Come to our beginner class on Saturday.', 'Flagged for you: "fixes back pain" (cannot be promised, removed)'] },
    { t: 'Film or gather', ai: 'Makes a simple shot list for each idea and tells you what to capture.', you: 'Film short clips on your phone, or send photos. Your real face and voice are the point; the tools do not replace you.',
      sample: ['Shot 1: You, 10 seconds, saying hello', 'Shot 2: The stretch, side view', 'Shot 3: The studio door and the class time'] },
    { t: 'Edit and check', ai: 'Cuts the clips, adds captions and subtitles, then checks every post against your voice sheet and approved offers.', you: 'Nothing yet. Anything the check is unsure about waits for a person.',
      sample: ['Voice and tone: passed', 'Offers and hours match the list: passed', 'No guarantees or hype claims: passed', 'Music and images licensed: passed'] },
    { t: 'You approve', gate: true, ai: 'Shows each post exactly as it would appear.', you: 'Approve each post, or send it back with a change. Nothing is posted without your approval.', sample: [] },
    { t: 'Post and listen', ai: 'Schedules the approved posts in your own accounts (you keep the passwords and control), drafts replies to comments and messages, and writes a short weekly summary.', you: 'Approve the replies you like and read the summary.',
      sample: ['Reply draft: "Thank you! Saturday at 9 AM, all levels welcome."', 'Reply draft: "Great question. Here is how the first class works..."', 'Example summary: 3 posts approved, 6 replies drafted, 5 approved by you'] }
  ];
  var POSTS = ['Meet the instructor (Reel)', '3 stretches for desk workers (Reel)', 'Beginner class this weekend (Post)'];
  function mount(root) {
    var cur = 0, ok = [false, false, false];
    root.innerHTML = '<style>.sfc{display:flex;flex-wrap:nowrap;gap:6px;margin:10px 0 14px}.sfc button{flex:1 1 0;min-width:36px;height:46px;padding:0;border-radius:12px;border:1.5px solid var(--line,#304256);background:transparent;color:var(--ink,#fff);font:800 17px Lato,Arial,sans-serif;cursor:pointer}.sfc button.on{background:#00a8e1;border-color:#00a8e1;color:#04121f}.sfc button.done{border-color:#4cc3f1;color:#4cc3f1}@media(max-width:360px){.sfc{flex-wrap:wrap}.sfc button{flex:0 0 40px;min-width:40px}}</style>' +
      '<div class="panel"><div class="panel-heading"><h3>One week, step by step</h3><span class="tag outline">Fictional sample</span></div>' +
      '<p class="micro">Palm Street Pilates, owner Maya. Example data only. Tap a number, or use Next step.</p><div class="sfc" id="sfl" role="group" aria-label="Workflow steps"></div><div id="sfd"></div></div>';
    function who(s) { return s.gate ? 'You decide' : (s.t === 'Film or gather' ? 'You film' : 'AI works'); }
    function list() {
      q('#sfl', root).innerHTML = STEPS.map(function (s, i) {
        return '<button type="button" data-i="' + i + '" class="' + (i === cur ? 'on' : i < cur ? 'done' : '') + '" aria-label="Step ' + (i + 1) + ': ' + esc(s.t) + '"' + (i === cur ? ' aria-current="step"' : '') + '>' + (i + 1) + '</button>';
      }).join('');
      [].slice.call(root.querySelectorAll('#sfl [data-i]')).forEach(function (b) { b.onclick = function () { var i = +this.getAttribute('data-i'); if (i > cur && STEPS[cur].gate && !ok.every(Boolean)) { say('Approve the three posts first (demo)'); return; } if (i > cur + 1) { say('Take the steps in order (demo)'); return; } cur = i; draw(); }; });
    }
    function say(t) { if (window.toast) window.toast(t); }
    function draw() {
      list(); var s = STEPS[cur], h = '<p class="micro">Step ' + (cur + 1) + ' of ' + STEPS.length + ' &middot; ' + esc(who(s)) + '</p><h3 style="margin:2px 0 10px">' + esc(s.t) + '</h3>' +
        '<div class="rowstat"><span><b>What the tools do</b></span><span></span></div><p style="margin:6px 0 12px">' + esc(s.ai) + '</p>' +
        '<div class="rowstat"><span><b>What you do</b></span><span></span></div><p style="margin:6px 0 12px">' + esc(s.you) + '</p>';
      if (s.gate) {
        h += '<p class="micro" style="font-weight:700">Posts waiting for you</p>' + POSTS.map(function (p, i) {
          return '<div class="rowstat"><span>' + esc(p) + '</span><span>' + (ok[i] ? '<span class="tag">Approved</span>' : '<button class="outline" data-a="' + i + '" type="button">Approve</button>') + '</span></div>';
        }).join('') + '<p class="micro" style="margin-top:8px">' + (ok.every(Boolean) ? 'All approved. Nothing is posted until you say so.' : 'Nothing is posted until all three are approved.') + '</p>';
      } else {
        h += '<p class="micro" style="font-weight:700">Example</p><ul style="margin:6px 0 0;padding-left:18px;display:grid;gap:4px">' + s.sample.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>';
      }
      h += '<div class="action-row" style="margin-top:14px">' + (cur > 0 ? '<button class="outline" id="sfb" type="button">Back</button>' : '') +
        (cur < STEPS.length - 1 ? '<button class="primary" id="sfn" type="button">Next step</button>' : '<button class="primary" id="sfr" type="button">Start over</button>') + '</div>';
      if (cur === STEPS.length - 1) h += '<p class="micro" style="margin-top:12px">What happens next depends on many things outside anyone\'s control. No views, followers or customers are promised. The tools save you time; you stay in charge of what goes out.</p>';
      q('#sfd', root).innerHTML = h;
      [].slice.call(root.querySelectorAll('[data-a]')).forEach(function (b) { b.onclick = function () { ok[+this.getAttribute('data-a')] = true; draw(); say('Approved (demo, nothing was posted)'); }; });
      var n = q('#sfn', root); if (n) n.onclick = function () { if (s.gate && !ok.every(Boolean)) { say('Approve the three posts first (demo)'); return; } cur++; draw(); };
      var b = q('#sfb', root); if (b) b.onclick = function () { cur--; draw(); };
      var r = q('#sfr', root); if (r) r.onclick = function () { cur = 0; ok = [false, false, false]; draw(); };
    }
    draw();
  }
  if (window.KPD && KPD.reg) KPD.reg('socialflow', mount);
})();
