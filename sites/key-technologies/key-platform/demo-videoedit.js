/* KEY Platform demo: Auto Video Editor (Shane 2026-12-09: "people can log in, upload their video, and then we'll automatically edit for them").
   Skeleton demo: the file you pick NEVER leaves your device (it is only read locally with URL.createObjectURL for a preview). The "editing" steps are a
   timed demo sequence, not real AI processing yet, and the three reframed boxes below are a real preview of your own clip resized for each shape of
   screen. A person still reviews a real version before anything goes out; no results are promised. */
(function () {
  'use strict';
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function q(s, r) { return (r || document).querySelector(s); }
  var STEPS = ['Removing dead air…', 'Adding captions from the sound…', 'Reframing for Instagram & TikTok (9:16)…', 'Reframing for the feed (1:1)…', 'Reframing for YouTube (16:9)…', 'Adding your logo…'];
  function mount(root) {
    var url = null, timers = [];
    root.innerHTML = '<style>' +
      '.vex-drop{border:1.5px dashed var(--line,#304256);border-radius:14px;padding:22px 16px;text-align:center}' +
      '.vex-drop input{display:none}' +
      '.vex-steps{margin:12px 0 0;padding:0;list-style:none;display:grid;gap:6px}' +
      '.vex-steps li{display:flex;align-items:center;gap:8px;font-size:14.5px;color:var(--ink-dim)}' +
      '.vex-steps li.on{color:var(--ink,#fff);font-weight:700}' +
      '.vex-steps li .d{width:8px;height:8px;border-radius:50%;background:var(--line,#304256);flex:none}' +
      '.vex-steps li.on .d{background:#00a8e1;box-shadow:0 0 8px rgba(0,168,225,.7)}' +
      '.vex-frames{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:14px;margin-top:14px}' +
      '.vex-f{position:relative;border-radius:12px;overflow:hidden;background:#000;border:1px solid var(--line,#304256)}' +
      '.vex-f video{width:100%;height:100%;object-fit:cover;display:block}' +
      '.vex-f .r916{aspect-ratio:9/16}.vex-f .r11{aspect-ratio:1/1}.vex-f .r169{aspect-ratio:16/9}' +
      '.vex-f span.cap{position:absolute;left:0;right:0;bottom:0;padding:6px 8px;font:800 12px/1.25 Lato,Arial,sans-serif;background:linear-gradient(transparent,rgba(0,0,0,.75));color:#fff;text-align:center}' +
      '.vex-f span.lbl{position:absolute;top:6px;left:6px;padding:2px 7px;border-radius:7px;background:rgba(0,168,225,.9);color:#04121f;font:800 11px/1.6 Lato,Arial,sans-serif}' +
      '</style>' +
      '<div class="panel"><div class="panel-heading"><h3>Try it with your own clip</h3><span class="tag outline">Fictional sample</span></div>' +
      '<p class="micro">Pick a short video from your device. It stays on your device: this preview runs in your browser only, nothing is uploaded.</p>' +
      '<div id="vexBody"></div></div>';
    var body = q('#vexBody', root);
    function pickScreen() {
      body.innerHTML = '<label class="vex-drop" for="vexFile" style="display:block;cursor:pointer"><b>Choose a video</b><br><span class="micro">MP4 or MOV, a few seconds is plenty</span><input id="vexFile" type="file" accept="video/*"></label>';
      q('#vexFile', body).addEventListener('change', function () { var f = this.files && this.files[0]; if (f) pickedFile(f); });
    }
    function pickedFile(f) {
      if (url) URL.revokeObjectURL(url);
      url = URL.createObjectURL(f);
      body.innerHTML = '<p class="micro" style="font-weight:700">Your clip</p>' +
        '<video src="' + url + '" muted loop autoplay playsinline style="width:100%;max-width:260px;border-radius:12px;border:1px solid var(--line,#304256);display:block;margin:0 auto"></video>' +
        '<div class="action-row" style="margin-top:14px;justify-content:center"><button class="primary" type="button" id="vexGo">Auto-edit this clip (demo)</button><button class="outline" type="button" id="vexOther">Choose a different clip</button></div>';
      q('#vexGo', body).onclick = runSteps;
      q('#vexOther', body).onclick = pickScreen;
    }
    function runSteps() {
      body.innerHTML = '<ul class="vex-steps" id="vexList">' + STEPS.map(function (s) { return '<li><span class="d"></span>' + esc(s) + '</li>'; }).join('') + '</ul>';
      var items = body.querySelectorAll('#vexList li'), i = 0;
      function next() {
        if (i > 0) items[i - 1].classList.remove('on');
        if (i >= items.length) { showResult(); return; }
        items[i].classList.add('on'); i++;
        timers.push(setTimeout(next, 620));
      }
      next();
    }
    function showResult() {
      body.innerHTML = '<p class="micro" style="font-weight:700">Reframed for each platform (a preview of your own clip, in your browser)</p>' +
        '<div class="vex-frames">' +
        '<div class="vex-f"><video class="r916" src="' + url + '" muted loop autoplay playsinline></video><span class="lbl">Reels / TikTok / Shorts</span><span class="cap">Open now in Las Vegas</span></div>' +
        '<div class="vex-f"><video class="r11" src="' + url + '" muted loop autoplay playsinline></video><span class="lbl">Feed post</span><span class="cap">Open now in Las Vegas</span></div>' +
        '<div class="vex-f"><video class="r169" src="' + url + '" muted loop autoplay playsinline></video><span class="lbl">YouTube</span><span class="cap">Open now in Las Vegas</span></div>' +
        '</div>' +
        '<p class="micro" style="margin-top:10px">Sample captions shown here are placeholders. A real version writes captions from your own clip’s audio, and a person checks every edit before it goes anywhere.</p>' +
        '<div class="action-row" style="margin-top:14px"><button class="outline" type="button" id="vexAgain">Start over</button></div>';
      q('#vexAgain', body).onclick = function () { timers.forEach(clearTimeout); timers = []; pickScreen(); };
    }
    pickScreen();
  }
  if (window.KPD && KPD.reg) KPD.reg('videoedit', mount);
})();
