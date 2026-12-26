// Music choice for the draw. Each file has the spin first, then the winner tune at 4 seconds.
(function () {
  var FILES = { original: '0-original.mp3', brighter: '5-original-brighter.mp3', party: '6-original-party.mp3' };
  var WIN_AT = 4, KEY = 'lucky-draw-music', FIRST = 'original';
  var Ctx = window.AudioContext || window.webkitAudioContext;
  var ctx = Ctx ? new Ctx() : null, tracks = {}, now = null, previewing = '';
  var radios = [].slice.call(document.querySelectorAll('input[name="music"]'));
  var plays = [].slice.call(document.querySelectorAll('.music-play'));
  var chosen = FIRST;
  try { chosen = FILES[localStorage.getItem(KEY)] ? localStorage.getItem(KEY) : FIRST; } catch (e) {}

  if (ctx) Object.keys(FILES).forEach(function (id) {
    fetch('assets/audio/' + FILES[id])
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
      .then(function (b) { return new Promise(function (ok, no) { ctx.decodeAudioData(b, ok, no); }); })
      .then(function (a) { tracks[id] = a; })
      .catch(function () { /* the built-in beeps play instead */ });
  });

  function showPicked() { radios.forEach(function (r) { r.checked = r.value === chosen; }); }
  function label() {
    plays.forEach(function (b) {
      var on = b.dataset.music === previewing;
      b.textContent = on ? 'Stop' : 'Listen';
      b.setAttribute('aria-label', (on ? 'Stop ' : 'Listen to ') + b.dataset.music);
    });
  }
  function stop() {
    if (now) {
      now.source.onended = null;
      now.gain.gain.setTargetAtTime(0, ctx.currentTime, 0.015);
      try { now.source.stop(ctx.currentTime + 0.1); } catch (e) {}
      now = null;
    }
    previewing = ''; label();
  }
  function start(id, from, length) {
    if (!ctx || !tracks[id]) return false;
    stop();
    if (ctx.state === 'suspended') ctx.resume();
    var source = ctx.createBufferSource(), gain = ctx.createGain();
    source.buffer = tracks[id]; source.connect(gain); gain.connect(ctx.destination);
    if (length) source.start(0, from, length); else source.start(0, from);
    now = { source: source, gain: gain };
    return true;
  }

  // The draw calls these. When they return false, it plays its own beeps.
  window.luckyMusic = {
    spin: function () { return start(chosen, 0, WIN_AT); },
    win: function () { return start(chosen, WIN_AT); }
  };

  plays.forEach(function (b) {
    b.addEventListener('click', function () {
      var id = b.dataset.music;
      if (previewing === id) { stop(); return; }
      if (!start(id, 0)) return;
      previewing = id; label();
      now.source.onended = stop;
    });
  });
  document.getElementById('settings-save').addEventListener('click', function () {
    stop();
    radios.forEach(function (r) { if (r.checked) chosen = r.value; });
    try { localStorage.setItem(KEY, chosen); } catch (e) {}
  });
  document.getElementById('settings-close').addEventListener('click', function () { stop(); showPicked(); });
  showPicked(); label();
})();
