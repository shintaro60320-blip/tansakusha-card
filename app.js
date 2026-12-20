(function () {
  'use strict';
  var cv = document.getElementById('cv');
  var ctx = cv.getContext('2d');
  var img = null;
  var state = { stamp: '生還', paper: 'kinari', ratio: 'v' };
  var THEMES = {
    kinari: { bg: '#efe6d2', bg2: '#e2d5b8', ink: '#2a2420', sub: '#6b5d4a', line: '#b9a98a', red: '#a3261d', photoBg: '#d8ccb2' },
    aozumi: { bg: '#e3e6e3', bg2: '#ccd3d2', ink: '#1f2a30', sub: '#55636a', line: '#a3afb1', red: '#9b2a22', photoBg: '#c9d0cf' },
    yoru: { bg: '#24211e', bg2: '#181614', ink: '#eadfc8', sub: '#a7997f', line: '#5a5045', red: '#e5584b', photoBg: '#35302a' }
  };
  var MIN = '"Shippori Mincho", serif';
  var TYPE = '"Special Elite", "Courier New", monospace';

  function $(id) { return document.getElementById(id); }
  function val(id) { return $(id).value.trim(); }

  // 紙の地（毎回同じ模様にするため簡単な乱数の種を固定）
  function rng(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }

  function drawPaper(W, H, t) {
    var g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.2, W / 2, H / 2, Math.max(W, H) * 0.75);
    g.addColorStop(0, t.bg); g.addColorStop(1, t.bg2);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    var r = rng(7);
    ctx.save();
    for (var i = 0; i < 2600; i++) {
      ctx.globalAlpha = 0.035 + r() * 0.05;
      ctx.fillStyle = r() > 0.5 ? t.ink : '#ffffff';
      ctx.fillRect(r() * W, r() * H, 1 + r() * 2, 1 + r() * 2);
    }
    // 紙の繊維（短い細線）
    for (var j = 0; j < 900; j++) {
      ctx.globalAlpha = 0.04 + r() * 0.05;
      ctx.strokeStyle = r() > 0.5 ? t.sub : t.bg2; ctx.lineWidth = 1;
      var fx = r() * W, fy = r() * H, fa = r() * Math.PI, fl = 6 + r() * 18;
      ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + Math.cos(fa) * fl, fy + Math.sin(fa) * fl); ctx.stroke();
    }
    // 四辺のヤケ
    ctx.globalAlpha = 1;
    var e = Math.min(W, H) * 0.16;
    [[0, 0, W, e, 0, 0, 0, e], [0, H - e, W, e, 0, H, 0, H - e], [0, 0, e, H, 0, 0, e, 0], [W - e, 0, e, H, W, 0, W - e, 0]].forEach(function (q) {
      var lg = ctx.createLinearGradient(q[4], q[5], q[6], q[7]);
      lg.addColorStop(0, state.paper === 'yoru' ? 'rgba(0,0,0,.35)' : 'rgba(120,85,40,.16)'); lg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = lg; ctx.fillRect(q[0], q[1], q[2], q[3]);
    });
    ctx.restore();
    // 外枠
    ctx.strokeStyle = t.line; ctx.lineWidth = 3;
    ctx.strokeRect(34, 34, W - 68, H - 68);
    ctx.lineWidth = 1;
    ctx.strokeRect(46, 46, W - 92, H - 92);
  }

  function fitText(text, font, maxW, size, minSize) {
    var s = size;
    while (s > minSize) { ctx.font = font.replace('{s}', s); if (ctx.measureText(text).width <= maxW) break; s -= 2; }
    ctx.font = font.replace('{s}', s);
    return s;
  }

  function wrap(text, x, y, maxW, lh, maxLines) {
    var lines = [], cur = '';
    for (var i = 0; i < text.length; i++) {
      var ch = text[i], test = cur + ch;
      if (ctx.measureText(test).width > maxW && cur) { lines.push(cur); cur = ch; } else cur = test;
    }
    if (cur) lines.push(cur);
    lines = lines.slice(0, maxLines);
    lines.forEach(function (l, k) { ctx.fillText(l, x, y + k * lh); });
    return lines.length;
  }

  function countLines(text, maxW) {
    var n = 1, cur = '';
    for (var i = 0; i < text.length; i++) { var t2 = cur + text[i]; if (ctx.measureText(t2).width > maxW && cur) { n++; cur = text[i]; } else cur = t2; }
    return n;
  }

  function label(jp, en, x, y, t) {
    ctx.fillStyle = t.sub;
    ctx.font = '500 24px ' + MIN; ctx.fillText(jp, x, y);
    var w = ctx.measureText(jp).width;
    ctx.font = '20px ' + TYPE; ctx.fillText(en, x + w + 12, y);
  }

  function drawPhoto(x, y, w, h, t, rot) {
    ctx.save();
    ctx.translate(x + w / 2, y + h / 2); ctx.rotate(rot); ctx.translate(-w / 2, -h / 2);
    ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8;
    ctx.fillStyle = state.paper === 'yoru' ? '#d9d0bd' : '#fbf8f0';
    ctx.fillRect(-16, -16, w + 32, h + 52);
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = t.photoBg; ctx.fillRect(0, 0, w, h);
    if (img) {
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.clip();
      var z = +$('zoom').value / 100;
      var base = Math.max(w / img.width, h / img.height) * z;
      var iw = img.width * base, ih = img.height * base;
      var ox = (w - iw) / 2 + (+$('px').value / 100) * (iw - w) / 2 * -1;
      var oy = (h - ih) / 2 + (+$('py').value / 100) * (ih - h) / 2 * -1;
      ctx.filter = 'sepia(0.35) contrast(1.05)';
      ctx.drawImage(img, ox, oy, iw, ih);
      ctx.filter = 'none';
      ctx.restore();
    } else {
      ctx.fillStyle = t.sub; ctx.globalAlpha = 0.5;
      ctx.beginPath(); ctx.arc(w / 2, h * 0.38, w * 0.17, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(w / 2, h * 0.86, w * 0.33, h * 0.26, 0, Math.PI, 0); ctx.fill();
      ctx.globalAlpha = 1;
      ctx.font = '22px ' + TYPE; ctx.textAlign = 'center'; ctx.fillStyle = t.ink;
      ctx.fillText('PHOTO', w / 2, h - 18); ctx.textAlign = 'left';
    }
    ctx.restore();
  }

  function clipPath(c) {
    c.beginPath();
    c.moveTo(0, 90); c.lineTo(0, 10); c.arc(18, 10, 18, Math.PI, 0); c.lineTo(36, 110); c.arc(22, 110, 14, 0, Math.PI); c.lineTo(8, 40);
  }
  function drawClip(x, y, part) {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(-0.08);
    ctx.lineCap = 'round';
    if (part === 'front') {
      // 写真の手前に出る内側の脚だけ
      ctx.beginPath(); ctx.rect(-20, 60, 70, 100); ctx.clip();
    }
    ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 6; ctx.shadowOffsetX = 3; ctx.shadowOffsetY = 4;
    ctx.strokeStyle = '#7d8387'; ctx.lineWidth = 7; clipPath(ctx); ctx.stroke();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 2; ctx.translate(-1.5, -1.5); clipPath(ctx); ctx.stroke();
    ctx.restore();
  }

  function stampText(text, cx, cy, size, rot, color, box) {
    // 判子は別の画用紙で作り、かすれを抜いてから重ねる（紙まで抜けないように）
    var oc = document.createElement('canvas');
    var o = oc.getContext('2d');
    o.font = '800 ' + size + 'px ' + MIN;
    var tw = o.measureText(text).width;
    var pw = tw + size * 0.7, ph = size * 1.45;
    oc.width = Math.ceil(pw + size * 0.3); oc.height = Math.ceil(ph + size * 0.3);
    o.translate(oc.width / 2, oc.height / 2);
    o.strokeStyle = color; o.fillStyle = color;
    if (box) {
      o.lineWidth = size * 0.09; o.strokeRect(-pw / 2, -ph / 2, pw, ph);
      o.lineWidth = size * 0.035; o.strokeRect(-pw / 2 + size * 0.14, -ph / 2 + size * 0.14, pw - size * 0.28, ph - size * 0.28);
    }
    o.font = '800 ' + size + 'px ' + MIN;
    o.textAlign = 'center'; o.textBaseline = 'middle';
    o.fillText(text, 0, size * 0.04);
    var r = rng(text.length * 97 + size);
    o.globalCompositeOperation = 'destination-out';
    var nsp = Math.round(pw * ph / 260); for (var i = 0; i < nsp; i++) { o.globalAlpha = 0.5 + r() * 0.5; o.fillRect((r() - 0.5) * pw, (r() - 0.5) * ph, 2 + r() * 4, 1 + r() * 3); }
    ctx.save();
    ctx.translate(cx, cy); ctx.rotate(rot);
    ctx.globalAlpha = 0.86;
    ctx.drawImage(oc, -oc.width / 2, -oc.height / 2);
    ctx.restore();
  }

  function draw() {
    var V = state.ratio === 'v';
    var W = V ? 1080 : 1920, H = V ? 1350 : 1080;
    if (cv.width !== W) { cv.width = W; cv.height = H; }
    var t = THEMES[state.paper];
    ctx.clearRect(0, 0, W, H);
    drawPaper(W, H, t);

    // 見出し
    ctx.fillStyle = t.ink; ctx.textBaseline = 'alphabetic';
    ctx.font = '800 40px ' + MIN; ctx.fillText('探 索 者 調 査 書', 90, 128);
    ctx.font = '24px ' + TYPE; ctx.fillStyle = t.sub;
    ctx.fillText('INVESTIGATOR DOSSIER', 92, 162);
    var no = val('file_no');
    var noW = 0;
    if (no) { ctx.textAlign = 'right'; ctx.fillText(no, W - 92, 162); noW = ctx.measureText(no).width; ctx.textAlign = 'left'; }
    ctx.strokeStyle = t.ink; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(90, 184); ctx.lineTo(W - 90, 184); ctx.stroke();
    stampText('極秘', W - 92 - noW - 110, 118, 46, 0.1, t.red, true);

    var px, py, pw, ph, cx, cw;
    if (V) { px = 100; py = 250; pw = 420; ph = 540; cx = 580; cw = W - cx - 90; }
    else { px = 110; py = 250; pw = 520; ph = 660; cx = 720; cw = W - cx - 110; }
    drawClip(px + 34, py - 34, 'back');
    drawPhoto(px, py, pw, ph, t, -0.025);
    drawClip(px + 34, py - 34, 'front');

    // 右の欄
    var y = py + 24;
    label('氏名', 'NAME', cx, y, t);
    ctx.fillStyle = t.ink;
    var nm = val('name');
    var ns = fitText(nm || '　', '800 {s}px ' + MIN, cw, V ? 92 : 100, 56);
    if (ctx.measureText(nm).width <= cw) {
      ctx.fillText(nm, cx, y + ns + 8);
      y += ns + 28;
    } else {
      // 長い名前は2行に（「・」や空白で切れるなら、そこで切る）
      var cut = Math.max(nm.lastIndexOf('・', Math.ceil(nm.length / 2) + 2), nm.lastIndexOf(' ', Math.ceil(nm.length / 2) + 2));
      var l1, l2;
      if (cut > 1) { l1 = nm.slice(0, nm[cut] === '・' ? cut + 1 : cut); l2 = nm.slice(cut + 1); }
      else { l1 = nm.slice(0, Math.ceil(nm.length / 2)); l2 = nm.slice(Math.ceil(nm.length / 2)); }
      var longer = ctx.measureText(l1).width > ctx.measureText(l2).width ? l1 : l2;
      ns = fitText(longer, '800 {s}px ' + MIN, cw, 64, 30);
      ctx.fillText(l1, cx, y + ns + 8);
      ctx.fillText(l2, cx, y + ns * 2 + 16);
      y += ns * 2 + 36;
    }
    ctx.fillStyle = t.sub; fitText(val('roman'), '{s}px ' + TYPE, cw, 30, 18); ctx.fillText(val('roman'), cx, y + 26);
    y += 52;
    ctx.strokeStyle = t.line; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(cx, y); ctx.lineTo(cx + cw, y); ctx.stroke();
    y += 52;
    if (V) {
      label('職業', 'OCCUPATION', cx, y, t);
      ctx.fillStyle = t.ink; fitText(val('job'), '800 {s}px ' + MIN, cw, 54, 30); ctx.fillText(val('job'), cx, y + 64);
      y += 124;
      label('年齢', 'AGE', cx, y, t);
      ctx.fillStyle = t.ink; fitText(val('age'), '800 {s}px ' + MIN, cw, 54, 30); ctx.fillText(val('age'), cx, y + 64);
      y += 124;
    } else {
      var c2 = cx + Math.round(cw * 0.5);
      label('職業', 'OCCUPATION', cx, y, t);
      label('年齢', 'AGE', c2, y, t);
      ctx.fillStyle = t.ink;
      fitText(val('job'), '800 {s}px ' + MIN, c2 - cx - 30, 60, 30); ctx.fillText(val('job'), cx, y + 72);
      fitText(val('age'), '800 {s}px ' + MIN, cx + cw - c2, 60, 30); ctx.fillText(val('age'), c2, y + 72);
      y += 136;
    }

    // 一言
    var qx, qy, qw;
    if (V) { qx = 100; qy = py + ph + 110; qw = W - 200; }
    else { qx = cx; qy = y + 10; qw = cw; }
    label('所見', 'REMARKS', qx, qy, t);
    ctx.fillStyle = t.ink;
    var q = val('quote').replace(/[。．.]$/, '');
    var qs = 46, lh, n = 0;
    if (q) {
      var qt = '「' + q + '」';
      for (; qs >= 30; qs -= 2) { ctx.font = '800 ' + qs + 'px ' + MIN; if (countLines(qt, qw) <= 2) break; }
      lh = Math.round(qs * 1.36);
      n = wrap(qt, qx, qy + 66, qw, lh, 3);
    } else { lh = 62; }
    var sy = qy + 66 + Math.max(n, 1) * lh + 40;

    // 特技
    var skills = [val('s1'), val('s2'), val('s3')].filter(Boolean);
    if (skills.length) {
      label('特技', 'SKILLS', qx, sy, t);
      var sx = qx, ty = sy + 24;
      ctx.font = '800 38px ' + MIN;
      skills.forEach(function (s) {
        var w = ctx.measureText(s).width + 44;
        ctx.strokeStyle = t.ink; ctx.lineWidth = 2.5; ctx.strokeRect(sx, ty, w, 62);
        ctx.fillStyle = t.ink; ctx.fillText(s, sx + 22, ty + 45);
        sx += w + 18;
      });
    }

    // 判子
    if (state.stamp) {
      var size = state.stamp.length >= 3 ? (V ? 96 : 104) : (V ? 118 : 128);
      var bx = V ? W - 240 : W - 330, by = V ? H - 165 : H - 200;
      stampText(state.stamp, bx, by, size, -0.2, t.red, true);
    }

    ctx.fillStyle = t.sub; ctx.font = '18px ' + TYPE;
    ctx.fillText('THIS DOCUMENT IS A WORK OF FICTION.', 90, H - 62);
  }

  // ボタンの組
  function seg(id, key) {
    var box = $(id);
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      box.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      state[key] = b.getAttribute('data-v');
      draw();
    });
  }
  seg('stamp', 'stamp'); seg('paper', 'paper'); seg('ratio', 'ratio');
  document.querySelectorAll('input[type=text],textarea,input[type=range]').forEach(function (el) { el.addEventListener('input', draw); });

  $('photo').addEventListener('change', function (e) {
    var f = e.target.files && e.target.files[0]; if (!f) return;
    var url = URL.createObjectURL(f);
    var im = new Image();
    im.onload = function () { img = im; draw(); };
    im.src = url;
  });

  function doSave() {
    draw();
    var data = cv.toDataURL('image/png');
    $('outimg').src = data; $('out').style.display = 'block';
    var a = document.createElement('a');
    a.href = data; a.download = 'tansakusha_' + (val('name') || 'card').replace(/\s+/g, '') + '.png';
    document.body.appendChild(a); a.click(); a.remove();
    $('out').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
  $('save').addEventListener('click', doSave);
  $('save2').addEventListener('click', doSave);

  var ready = document.fonts && document.fonts.load ? Promise.all([
    document.fonts.load('800 40px "Shippori Mincho"'), document.fonts.load('500 24px "Shippori Mincho"'), document.fonts.load('24px "Special Elite"')
  ]) : Promise.resolve();
  draw();
  ready.then(draw, draw);
})();
