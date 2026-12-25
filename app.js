/* Project Photo Editor - offline photo labelling for field inspections */
'use strict';
var $ = function (s) { return document.querySelector(s); };
var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
function el(tag, attrs, kids) {
  var e = document.createElement(tag);
  if (attrs) for (var k in attrs) {
    if (k === 'text') e.textContent = attrs[k];
    else if (k === 'on') for (var ev in attrs.on) e.addEventListener(ev, attrs.on[ev]);
    else if (k === 'style') e.style.cssText = attrs[k];
    else if (attrs[k] !== undefined && attrs[k] !== null && attrs[k] !== false) e.setAttribute(k, attrs[k] === true ? '' : attrs[k]);
  }
  (kids || []).forEach(function (c) { if (c != null) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
  return e;
}
function toast(m, ms) { var t = $('#toast'); t.textContent = m; t.style.display = 'block'; clearTimeout(toast._t); toast._t = setTimeout(function () { t.style.display = 'none'; }, ms || 2600); }
function uid() { return Math.random().toString(36).slice(2, 9); }
function clone(o) { return JSON.parse(JSON.stringify(o)); }
function pad2(n) { return (n < 10 ? '0' : '') + n; }
var IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

/* ---------------- default setup ---------------- */
var RAMP_TYPES = ['1', '1A', '1B', '1C', '1D', '1E', '1F', '2', '2A', '3', '3A', '3B', '4', '5', '5A', '5B', '6', '7', '7A', '8', '8A', '9', '9A', '9B', '9C', '10', '10A', '10B', '11', '11A', '11B', '12', '12A', '12B', '13', '13A'];
function defaultSetup(plan) {
  return {
    v: 1,
    project: { contract: plan.contract || '', pin: plan.pin || '' },
    locs: [
      { n: 1, name: 'NY 111 Wheeler Rd', LT: 'SB - West side', RT: 'NB - East side' },
      { n: 2, name: 'NY 111 Islip Ave', LT: 'SB - West side', RT: 'NB - East side' },
      { n: 3, name: 'NY 27A Montauk Hwy', LT: 'WB - North side', RT: 'EB - South side' },
      { n: 4, name: 'NY 27A SSR (Buchanan-Wilson)', LT: 'LT', RT: 'RT' },
      { n: 5, name: 'NY 27A NSR (Beachwood-Tappan)', LT: 'LT', RT: 'RT' },
      { n: 6, name: 'NY 27A SSR (W Islip Rd-Deforest)', LT: 'LT', RT: 'RT' }
    ],
    types: [
      { id: 'drain', name: 'Drainage precon', banner: 'PRECON INSPECTION', tag: 'Drainage-Precon', match: ['D'],
        findings: [
          { name: 'No change', code: 'NO-CHANGE', color: '#2E7D32' },
          { name: 'Field change', code: 'FIELD-CHANGE', color: '#C62828' },
          { name: 'Gap - new frame/grate', code: 'GAP', color: '#E07B00' },
          { name: 'Clogged', code: 'CLOGGED', color: '#1F5FD6' },
          { name: 'New structure', code: 'NEW-STRUCTURE', color: '#6A1B9A' },
          { name: 'Check', code: 'CHECK', color: '#5A5A5A' }],
        fields: [
          { key: 'detail', label: 'Banner detail', type: 'text', inBanner: true },
          { key: 'mark', label: 'Field mark', type: 'list', options: ['C', 'FG', 'R', 'G', 'GAP'] },
          { key: 'finding', label: 'Field finding', type: 'text' },
          { key: 'plan', label: 'Plan', type: 'plan', plan: 'summary' },
          { key: 'notes', label: 'Notes', type: 'text' }] },
      { id: 'ramp', name: 'Ramp inspection', banner: 'RAMP INSPECTION', tag: 'Ramp-Inspection', match: ['R'],
        findings: [
          { name: 'Meets spec', code: 'MEETS-SPEC', color: '#2E7D32' },
          { name: 'Type changed (approved)', code: 'TYPE-CHANGE', color: '#6A1B9A' },
          { name: 'Needs correction', code: 'CORRECTION', color: '#C62828' },
          { name: 'Not built yet', code: 'NOT-BUILT', color: '#5A5A5A' },
          { name: 'Existing to remain', code: 'EXISTING', color: '#1F5FD6' }],
        fields: [
          { key: 'spec', label: 'Ramp type (spec)', type: 'plan', plan: 'ramptype' },
          { key: 'ftype', label: 'Ramp type (field)', type: 'list', options: RAMP_TYPES.slice() },
          { key: 'reason', label: 'Reason for change', type: 'text' },
          { key: 'appr', label: 'Approved by', type: 'text' },
          { key: 'adate', label: 'Approval date', type: 'date' },
          { key: 'plan', label: 'Plan', type: 'plan', plan: 'summary' },
          { key: 'notes', label: 'Notes', type: 'text' }] },
      { id: 'util', name: 'MH / UH inspection', banner: 'UTILITY INSPECTION', tag: 'Utility-Inspection', match: ['U'],
        findings: [
          { name: 'No change', code: 'NO-CHANGE', color: '#2E7D32' },
          { name: 'Needs adjustment', code: 'ADJUST', color: '#C62828' },
          { name: 'Damaged', code: 'DAMAGED', color: '#E07B00' },
          { name: 'Check', code: 'CHECK', color: '#5A5A5A' }],
        fields: [
          { key: 'finding', label: 'Field finding', type: 'text' },
          { key: 'plan', label: 'Plan', type: 'plan', plan: 'summary' },
          { key: 'notes', label: 'Notes', type: 'text' }] },
      { id: 'gen', name: 'General photo', banner: 'FIELD PHOTO', tag: 'Field-Photo', match: [],
        findings: [
          { name: 'Info', code: 'INFO', color: '#1F5FD6' },
          { name: 'Issue', code: 'ISSUE', color: '#C62828' }],
        fields: [
          { key: 'subject', label: 'Subject', type: 'text', inBanner: true },
          { key: 'notes', label: 'Notes', type: 'text' }] }
    ]
  };
}

/* ---------------- storage ---------------- */
var DB = null;
function dbOpen() {
  return new Promise(function (res, rej) {
    var r = indexedDB.open('ppe', 2);
    r.onupgradeneeded = function () { var d = r.result; ['recs', 'kv', 'files'].forEach(function (n) { if (!d.objectStoreNames.contains(n)) n === 'recs' ? d.createObjectStore('recs', { keyPath: 'key' }) : d.createObjectStore(n); }); };
    r.onsuccess = function () { DB = r.result; res(); };
    r.onerror = function () { rej(r.error); };
  });
}
function dbAll(store) { return new Promise(function (res, rej) { var q = DB.transaction(store).objectStore(store).getAll(); q.onsuccess = function () { res(q.result); }; q.onerror = function () { rej(q.error); }; }); }
function dbPut(store, val, key) { return new Promise(function (res, rej) { var t = DB.transaction(store, 'readwrite'); key === undefined ? t.objectStore(store).put(val) : t.objectStore(store).put(val, key); t.oncomplete = res; t.onerror = function () { rej(t.error); }; }); }
function dbDel(store, key) { return new Promise(function (res) { var t = DB.transaction(store, 'readwrite'); t.objectStore(store).delete(key); t.oncomplete = res; }); }
function dbGet(store, key) { return new Promise(function (res) { var q = DB.transaction(store).objectStore(store).get(key); q.onsuccess = function () { res(q.result); }; q.onerror = function () { res(undefined); }; }); }
function dbClear(store) { return new Promise(function (res) { var t = DB.transaction(store, 'readwrite'); t.objectStore(store).clear(); t.oncomplete = res; }); }

var LASTCAM = [];
var PLAN = null, SETUP = null, STRUCTS = [], RECS = [], FILES = {}, CUR = null, SEL = {};
function saveSetup() { localStorage.setItem('ppe_setup', JSON.stringify(SETUP)); renderHeader(); }
function saveRec(r) { if (READY) { READY.btn.textContent = READY.label; if (READY.btn.id !== 'exZip') READY.btn.classList.remove('pri'); READY = null; } var c = Object.assign({}, r); return dbPut('recs', c); }
function typeById(id) { return SETUP.types.filter(function (t) { return t.id === id; })[0] || SETUP.types[0]; }
function locInfo(n) { return SETUP.locs.filter(function (l) { return +l.n === +n; })[0]; }

/* ---------------- geometry ---------------- */
function ftDist(a1, o1, a2, o2) { var k = 364567; var dx = (o2 - o1) * Math.cos(a1 * Math.PI / 180) * k, dy = (a2 - a1) * k; return Math.sqrt(dx * dx + dy * dy); }
function fmtSta(s) { var a = Math.floor(s / 100), b = Math.round(s - a * 100); if (b === 100) { a++; b = 0; } return a + '+' + pad2(b); }
function staOff(lat, lon) {
  var best = null, al = PLAN.align || {};
  Object.keys(al).forEach(function (loc) {
    var P = al[loc], k = 364567, c = Math.cos(lat * Math.PI / 180);
    for (var i = 0; i < P.length - 1; i++) {
      var ax = (P[i][2] - lon) * c * k, ay = (P[i][1] - lat) * k, bx = (P[i + 1][2] - lon) * c * k, by = (P[i + 1][1] - lat) * k;
      var dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy; if (!L2) continue;
      var t = Math.max(0, Math.min(1, -(ax * dx + ay * dy) / L2));
      var px = ax + t * dx, py = ay + t * dy, d = Math.sqrt(px * px + py * py);
      if (!best || d < best.d) {
        var cross = dx * (-ay) - dy * (-ax); /* point (0,0) relative to segment start */
        best = { d: d, loc: +loc, sta: P[i][0] + t * (P[i + 1][0] - P[i][0]), side: cross > 0 ? 'LT' : 'RT' };
      }
    }
  });
  if (!best || best.d > 400) return null;
  return { loc: best.loc, sta: fmtSta(best.sta), off: Math.round(best.d) + "' " + best.side, side: best.side };
}
function candidates(lat, lon, kinds) {
  if (lat == null || !kinds || !kinds.length) return [];
  var out = [];
  STRUCTS.forEach(function (s) { if (kinds.indexOf(s.k) >= 0 && s.lat != null) { var d = ftDist(lat, lon, s.lat, s.lon); if (d < 400) out.push({ s: s, d: d }); } });
  out.sort(function (a, b) { return a.d - b.d; });
  return out;
}
function structByLabel(lab) { if (!lab) return null; for (var i = 0; i < STRUCTS.length; i++) if (STRUCTS[i].label === lab) return STRUCTS[i]; return null; }
function normId(x) { return String(x || '').toUpperCase().replace(/\s+/g, '').replace(/^DS|^R(?=\d)|^MH|^UH|^SIGN|^SIG/, ''); }
function findStruct(text, kinds) {
  if (!text) return null; var t = String(text).toUpperCase().replace(/\s+/g, '');
  for (var i = 0; i < STRUCTS.length; i++) if (STRUCTS[i].label.toUpperCase().replace(/\s+/g, '') === t) return STRUCTS[i];
  var n = normId(text);
  var hits = STRUCTS.filter(function (s) { return (!kinds || !kinds.length || kinds.indexOf(s.k) >= 0) && normId(s.id) === n; });
  return hits.length === 1 ? hits[0] : null;
}
function matchRec(r) {
  var t = typeById(r.type);
  if (!t.match.length) { r.cands = []; r.status = r.lat == null ? 'nogps' : 'ok'; return; }
  if (r.lat == null) { r.cands = []; if (!r.struct) r.status = 'nogps'; return; }
  var c = candidates(r.lat, r.lon, t.match);
  r.cands = c.slice(0, 8).map(function (x) { return [x.s.label, Math.round(x.d)]; });
  if (r.manual && r.struct) { r.status = 'ok'; return; }
  if (!c.length || c[0].d > 150) { r.struct = null; r.status = 'nomatch'; return; }
  r.struct = c[0].s.label;
  r.status = (c.length > 1 && c[1].d - c[0].d < 12) ? 'review' : 'ok';
}

/* ---------------- photo reading ---------------- */
function imagesOnly(fl) { return Array.prototype.filter.call(fl, function (f) { return /^image\//.test(f.type) || /\.(heic|heif|jpe?g|png|tiff?|webp)$/i.test(f.name); }); }
function fileKey(f) { return f.name + '|' + f.size; }
function isHeic(f) { return /\.(heic|heif)$/i.test(f.name) || /heic|heif/i.test(f.type); }
function loadHeic2any() {
  if (window.heic2any) return Promise.resolve();
  return new Promise(function (res, rej) { var s = document.createElement('script'); s.src = 'vendor/heic2any.min.js'; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
}
function imgFromBlob(b) {
  return new Promise(function (res, rej) {
    var u = URL.createObjectURL(b), im = new Image();
    im.onload = function () { res(im); };
    im.onerror = function () { URL.revokeObjectURL(u); rej(new Error('decode')); };
    im.src = u;
  });
}
function loadImage(file) {
  return imgFromBlob(file).catch(function () {
    if (!isHeic(file)) throw new Error('This photo could not be opened.');
    return loadHeic2any().then(function () { return window.heic2any({ blob: file, toType: 'image/png' }); })
      .then(function (b) { return imgFromBlob(Array.isArray(b) ? b[0] : b); });
  });
}
function freeImage(im) { try { URL.revokeObjectURL(im.src); } catch (e) {} }
function localStamp(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes()) + ':' + pad2(d.getSeconds()); }
function readMeta(file) {
  return exifr.parse(file, { ifd0: true, exif: true, gps: true }).catch(function () { return null; }).then(function (m) {
    m = m || {};
    var t = m.DateTimeOriginal || m.CreateDate || m.ModifyDate;
    return {
      lat: typeof m.latitude === 'number' ? m.latitude : null, lon: typeof m.longitude === 'number' ? m.longitude : null,
      time: t instanceof Date && !isNaN(t) ? localStamp(t) : null, make: m.Make || '', model: m.Model || ''
    };
  });
}
function makeThumb(im, cropH) {
  var w = im.naturalWidth, h = Math.min(im.naturalHeight, cropH || im.naturalHeight), s = Math.min(1, 360 / Math.max(w, h));
  var c = document.createElement('canvas'); c.width = Math.round(w * s); c.height = Math.round(h * s);
  c.getContext('2d').drawImage(im, 0, 0, w, h, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.72);
}
function getPos() {
  return new Promise(function (res) {
    if (!navigator.geolocation) return res(null);
    navigator.geolocation.getCurrentPosition(function (p) { res({ lat: p.coords.latitude, lon: p.coords.longitude, acc: p.coords.accuracy }); }, function () { res(null); }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 5000 });
  });
}
async function addFiles(files, fromCamera) {
  files = Array.prototype.slice.call(files); if (!files.length) return;
  var type = $('#imType').value, pr = $('#imProg'), bar = pr.firstChild; pr.classList.remove('hide');
  var devPos = fromCamera ? await getPos() : null;
  var added = 0, relinked = 0, relabeled = 0, dup = 0;
  for (var i = 0; i < files.length; i++) {
    var f = files[i];
    if (fromCamera) { var nm = 'Camera_' + localStamp(new Date()).replace(/[-: ]/g, '').replace(/^(\d{8})/, '$1_') + '.jpg'; f = new File([f], nm, { type: f.type || 'image/jpeg', lastModified: Date.now() }); }
    var key = fileKey(f);
    $('#imStat').textContent = 'Reading ' + (i + 1) + ' of ' + files.length + '...';
    bar.style.width = Math.round(i / files.length * 100) + '%';
    var ex = RECS.filter(function (r) { return r.key === key; })[0];
    FILES[key] = f;
    if (ex) { relinked++; continue; }
    var meta = await readMeta(f), thumb = '', pay = await readPayload(f), bandOnly = null;
    try {
      var im = await loadImage(f);
      if (pay && pay.h && pay.w && im.naturalWidth !== pay.w) pay.h = Math.round(pay.h * im.naturalWidth / pay.w);
      if (!pay) {
        var NW = im.naturalWidth, NH = im.naturalHeight;
        for (var si = SENT.length - 1; si >= 0 && !pay; si--) {
          var e = SENT[si]; if (Math.abs(e.T / e.W - NH / NW) > 0.01) continue;
          var ch = Math.round(e.H * NW / e.W);
          if (fpDiff(fingerprint(im, 0, 0, NW, ch, 0), e.fp) < 10) { pay = clone(e.pay); pay.h = ch; }
        }
        if (!pay) bandOnly = findBand(im);
      }
      thumb = makeThumb(im, (pay && pay.h) || bandOnly); freeImage(im);
    } catch (e2) { thumb = ''; }
    var r = { key: key, name: f.name, size: f.size, type: type, time: meta.time, lat: meta.lat, lon: meta.lon, gpsSrc: meta.lat != null ? 'photo' : 'none',
      make: meta.make, model: meta.model, struct: null, manual: false, cands: [], status: 'ok', finding: null, vals: {}, rot: 0, thumb: thumb, exported: false, added: Date.now() };
    if (r.lat == null && devPos) { r.lat = devPos.lat; r.lon = devPos.lon; r.gpsSrc = 'device'; }
    if (!r.time && fromCamera) r.time = localStamp(new Date());
    var t = typeById(type); r.finding = t.findings.length ? t.findings[0].name : null;
    if (pay && pay.o) {
      var same = RECS.filter(function (x) { return (x.oname || x.name) === pay.o.name && x.key !== key; })[0];
      if (same && FILES[same.key]) { dup++; delete FILES[key]; continue; }
      if (same) { await dbDel('recs', same.key); await dbDel('files', same.key); RECS = RECS.filter(function (x) { return x !== same; }); }
    }
    if (pay) { /* a photo labelled by this app: take the label off and restore everything so it can be edited again */
      r.cropH = pay.h; r.relabel = true;
      if (SETUP.types.some(function (x) { return x.id === pay.type; })) r.type = pay.type;
      t = typeById(r.type);
      r.finding = t.findings.some(function (x) { return x.name === pay.finding; }) ? pay.finding : r.finding;
      r.vals = pay.vals || {}; r.oname = pay.o && pay.o.name;
      if (pay.o) { if (pay.o.time) r.time = pay.o.time; if (pay.o.lat != null) { r.lat = pay.o.lat; r.lon = pay.o.lon; r.gpsSrc = pay.o.gpsSrc || 'photo'; } r.make = pay.o.make || r.make; r.model = pay.o.model || r.model; }
      relabeled++;
    }
    if (!pay && bandOnly) { r.cropH = bandOnly; r.relabel = true; relabeled++; }
    matchRec(r);
    if (pay && pay.struct) { r.struct = pay.struct; r.manual = !!pay.manual || r.struct !== (r.cands[0] && r.cands[0][0]); r.status = 'ok'; }
    if (fromCamera) { r.kept = true; r.saved = false; await dbPut('files', f, key); LASTCAM.push(key); }
    RECS.push(r); await saveRec(r); added++;
  }
  bar.style.width = '100%'; setTimeout(function () { pr.classList.add('hide'); }, 600);
  if (fromCamera && LASTCAM.length) showSaveBar();
  $('#imStat').textContent = added + ' added' + (relabeled ? ' (' + relabeled + ' were labelled by this app - their labels are editable again)' : '') + (relinked ? ', ' + relinked + ' re-linked to their saved labels' : '') + (dup ? ', ' + dup + ' skipped because the original photo is already in the app (edit it there)' : '') + '.';
  renderList();
}

/* ---------------- labels ---------------- */
function recLoc(r) {
  var s = structByLabel(r.struct), out = { loc: null, sta: '', off: '', side: '' };
  if (s) { out.loc = s.loc; out.sta = s.sta || ''; out.off = s.off || ''; var m = /(LT|RT)/i.exec(out.off); out.side = m ? m[1].toUpperCase() : ''; }
  else if (r.lat != null) { var so = staOff(r.lat, r.lon); if (so) { out.loc = so.loc; out.sta = so.sta; out.off = so.off + ' (from GPS)'; out.side = so.side; } }
  return out;
}
function locLine(r) {
  var L = recLoc(r); if (!L.loc && !L.sta) return r.lat != null ? 'GPS ' + r.lat.toFixed(6) + ', ' + r.lon.toFixed(6) : 'Location not known';
  var li = locInfo(L.loc), parts = ['Loc ' + pad2(L.loc || 0)];
  if (li && li.name) parts.push(li.name);
  if (L.sta) parts.push('Sta ' + L.sta); if (L.off) parts.push(L.off);
  if (li && L.side && li[L.side]) parts.push(li[L.side]);
  return parts.join(' - ');
}
function planValue(s, src) {
  if (!s) return '';
  var desc = PLAN.itemdesc || {};
  if (src === 'note') return s.note || '';
  if (src === 'sheets') return [s.tsh ? 'Table ' + s.tsh : '', s.psh ? 'plan sheet ' + String(s.psh).split(' (')[0] : ''].filter(Boolean).join(', ');
  if (src === 'ramptype') return s.k === 'R' ? 'Type ' + (s.type || '?') + (s.rt || s.lf ? ' (right ' + (s.rt || '-') + ', left ' + (s.lf || '-') + ')' : '') : (s.type || '');
  if (src === 'description') return s.desc || s.name || s.work || '';
  var cap = function (x) { x = String(x || '').toLowerCase(); return x.charAt(0).toUpperCase() + x.slice(1); };
  var sh = (s.tsh ? 'Table ' + s.tsh : '') + (s.psh ? ', plan sheet ' + String(s.psh).split(' (')[0] : '');
  if (s.k === 'D') {
    var q = s.q ? Object.keys(s.q).map(function (k) { return (desc[k] ? desc[k].replace(/\s*\(.*\)$/, '') : k) + ' x' + s.q[k]; }).join(', ') : cap(s.work);
    return cap(s.cat) + ' - ' + q + (sh ? ' - ' + sh : '') + (s.note ? ' - Plan note: ' + cap(s.note).replace(/\.$/, '') : '');
  }
  if (s.k === 'R') return 'Type ' + (s.type || '?') + ', ' + (s.cor ? s.cor + ' corner, ' : '') + cap(s.fac) + ' - ' + cap(s.cat) + (sh ? ' - ' + sh : '') + (s.note ? ' - Plan note: ' + cap(s.note) : '');
  if (s.k === 'S') return (s.name || '') + ' - ' + (s.work || '') + (s.tsh ? ' - ' + s.tsh : '');
  return (s.desc || s.name || s.work || '').replace(/\s*\|\s*/g, '; ').slice(0, 220);
}
function fieldText(r, f) {
  if (f.type === 'plan') { var v = r.vals[f.key]; return v != null && v !== '' ? v : planValue(structByLabel(r.struct), f.plan); }
  var v2 = r.vals[f.key]; return v2 == null ? '' : String(v2);
}
function groupInfo(r) {
  var g = RECS.filter(function (x) { return x.type === r.type && x.struct && x.struct === r.struct; });
  if (!r.struct || g.length < 2) return { n: 1, m: 1 };
  g.sort(function (a, b) { return (a.time || '').localeCompare(b.time || '') || a.name.localeCompare(b.name); });
  return { n: g.indexOf(r) + 1, m: g.length };
}
function findingOf(r) { var t = typeById(r.type); return t.findings.filter(function (f) { return f.name === r.finding; })[0] || { name: r.finding || '', code: 'PHOTO', color: '#5A5A5A' }; }
function fmtTime(s) { if (!s) return 'time not in file'; var d = s.split(' '), a = d[0].split('-'), h = d[1].split(':'), H = +h[0]; return a[1] + '/' + a[2] + '/' + a[0] + ' ' + ((H % 12) || 12) + ':' + h[1] + ' ' + (H < 12 ? 'AM' : 'PM'); }
function labelData(r) {
  var t = typeById(r.type), f = findingOf(r), g = groupInfo(r);
  var who = r.struct || (t.match.length ? 'NO STRUCTURE PICKED' : '');
  var det = t.fields.filter(function (x) { return x.inBanner; }).map(function (x) { return fieldText(r, x); }).filter(Boolean).join(' - ');
  var banner = [who, (f.name || '').toUpperCase() + (det ? ': ' + det.toUpperCase() : '')].filter(Boolean).join('  -  ');
  var lines = [['Location', locLine(r)]];
  t.fields.forEach(function (x) { if (x.inBanner) return; var v = fieldText(r, x); if (v) lines.push([x.label, v]); });
  var gps = r.lat != null ? (r.gpsSrc === 'photo' ? 'Photo GPS ' : r.gpsSrc === 'device' ? 'Phone GPS ' : 'GPS ') + r.lat.toFixed(6) + ', ' + r.lon.toFixed(6) : 'no GPS';
  var p = SETUP.project;
  lines.push(['', [p.contract + (p.pin ? ' / PIN ' + p.pin : ''), t.name, 'Photo ' + fmtTime(r.time), gps, g.m > 1 ? 'Photo ' + g.n + ' of ' + g.m : ''].filter(Boolean).join(' - ')]);
  return { strip: t.banner || t.name.toUpperCase(), right: p.contract + (p.pin ? ' / PIN ' + p.pin : ''), banner: banner, color: f.color, lines: lines, g: g };
}
var FONT = '-apple-system, "Helvetica Neue", Helvetica, Arial, sans-serif';
function wrapText(ctx, text, width, indent) {
  var words = String(text).split(' '), out = [], cur = '';
  words.forEach(function (w) { var t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > width && cur) { out.push(cur); cur = indent + w; } else cur = t; });
  out.push(cur); return out;
}
function layout(r, W) {
  var d = labelData(r), fs = Math.max(22, Math.round(W / 52)), fsb = Math.round(fs * 1.25), pad = Math.round(fs * 0.8), lh = Math.round(fs * 1.4), blh = Math.round(fsb * 1.35);
  var mc = document.createElement('canvas').getContext('2d');
  mc.font = '600 ' + fsb + 'px ' + FONT; var ban = wrapText(mc, d.banner, W - 2 * pad, '    ');
  mc.font = fs + 'px ' + FONT;
  var body = [];
  d.lines.forEach(function (ln) { wrapText(mc, (ln[0] ? ln[0] + ': ' : '') + ln[1], W - 2 * pad, '    ').forEach(function (t, k) { body.push([t, k === 0 ? ln[0] : '']); }); });
  var ph = blh + pad, bh = ban.length * blh + 2 * pad, th = body.length * lh + 2 * pad;
  return {
    h: ph + bh + th, data: d,
    draw: function (ctx, y0) {
      ctx.textBaseline = 'top';
      ctx.fillStyle = '#141414'; ctx.fillRect(0, y0, W, ph);
      ctx.fillStyle = '#fff'; ctx.font = '600 ' + fsb + 'px ' + FONT; ctx.fillText(d.strip, pad, y0 + pad / 2);
      var rw = ctx.measureText(d.right).width; ctx.fillText(d.right, W - pad - rw, y0 + pad / 2);
      var y = y0 + ph; ctx.fillStyle = d.color; ctx.fillRect(0, y, W, bh); ctx.fillStyle = '#fff';
      ban.forEach(function (t, k) { ctx.fillText(t, pad, y + pad + k * blh); });
      y += bh; ctx.fillStyle = '#1F3864'; ctx.fillRect(0, y, W, th); y += pad;
      body.forEach(function (b) {
        var t = b[0], lab = b[1];
        if (lab && t.indexOf(lab + ':') === 0) {
          ctx.font = '600 ' + fs + 'px ' + FONT; ctx.fillStyle = '#fff'; ctx.fillText(lab + ':', pad, y);
          var x = pad + ctx.measureText(lab + ': ').width; ctx.font = fs + 'px ' + FONT; ctx.fillStyle = '#DBE4F3'; ctx.fillText(t.slice(lab.length + 2), x, y);
        } else { ctx.font = fs + 'px ' + FONT; ctx.fillStyle = '#DBE4F3'; ctx.fillText(t, pad, y); }
        y += lh;
      });
    }
  };
}
function drawRotated(ctx, im, rot, W, H, sw, sh) {
  ctx.save();
  if (rot === 90) { ctx.translate(W, 0); ctx.rotate(Math.PI / 2); }
  else if (rot === 180) { ctx.translate(W, H); ctx.rotate(Math.PI); }
  else if (rot === 270) { ctx.translate(0, H); ctx.rotate(-Math.PI / 2); }
  if (sw && sh) ctx.drawImage(im, 0, 0, sw, sh, 0, 0, sw, sh); else ctx.drawImage(im, 0, 0);
  ctx.restore();
}
function outName(r) {
  var t = typeById(r.type), f = findingOf(r), L = recLoc(r), g = r.__g || groupInfo(r), p = SETUP.project;
  var who = r.struct ? r.struct.replace(/\s+/g, '-') : (L.sta ? 'Sta-' + L.sta : 'Photo');
  var d = r.time ? r.time.slice(5, 7) + '-' + r.time.slice(8, 10) + '-' + r.time.slice(0, 4) : 'no-date';
  var n = [p.contract || 'Project', L.loc ? 'Loc' + pad2(L.loc) : '', who, f.code || '', d, t.tag || t.name].filter(Boolean).join('_');
  if (!r.struct && r.time) n += '_' + r.time.slice(11).replace(/:/g, '');
  if (g.m > 1) n += '_' + g.n + 'of' + g.m;
  return n.replace(/[^A-Za-z0-9._-]+/g, '-') + '.jpg';
}
function asciiOnly(s) { return String(s).replace(/[^\x20-\x7E]/g, '-'); }
function exifBytes(r, desc, pl) {
  var z = {}, ex = {}, gps = {};
  z[piexif.ImageIFD.ImageDescription] = asciiOnly(desc).slice(0, 1800);
  z[piexif.ImageIFD.Artist] = asciiOnly((SETUP.project.contract || '') + ' inspection');
  z[piexif.ImageIFD.Software] = 'Project Photo Editor';
  z[piexif.ImageIFD.Orientation] = 1;
  if (r.make) z[piexif.ImageIFD.Make] = asciiOnly(r.make);
  if (r.model) z[piexif.ImageIFD.Model] = asciiOnly(r.model);
  if (r.time) ex[piexif.ExifIFD.DateTimeOriginal] = r.time.replace(/-/g, ':');
  ex[piexif.ExifIFD.UserComment] = 'ASCII\0\0\0' + asciiOnly(desc).slice(0, 1800) + (pl ? ' ' + pl : '');
  if (r.lat != null) {
    var dms = function (v) { v = Math.abs(v); var d = Math.floor(v), m = Math.floor((v - d) * 60), s = Math.round(((v - d) * 60 - m) * 60 * 100); return [[d, 1], [m, 1], [s, 100]]; };
    gps[piexif.GPSIFD.GPSLatitudeRef] = r.lat >= 0 ? 'N' : 'S'; gps[piexif.GPSIFD.GPSLatitude] = dms(r.lat);
    gps[piexif.GPSIFD.GPSLongitudeRef] = r.lon >= 0 ? 'E' : 'W'; gps[piexif.GPSIFD.GPSLongitude] = dms(r.lon);
  }
  var s = piexif.dump({ '0th': z, 'Exif': ex, 'GPS': gps }), u = new Uint8Array(s.length);
  for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i) & 255;
  return u;
}
function payloadOf(r, H, W) {
  var p = { v: 1, w: W, h: H, type: r.type, struct: r.struct, manual: !!r.manual, finding: r.finding, vals: r.vals,
    o: { name: r.oname || r.name, time: r.time, lat: r.lat, lon: r.lon, gpsSrc: r.gpsSrc, make: r.make, model: r.model } };
  return 'PPE1:' + btoa(unescape(encodeURIComponent(JSON.stringify(p)))) + ':PPE';
}
function seg(marker, bytes) { var a = new Uint8Array(4 + bytes.length); a[0] = 0xFF; a[1] = marker; a[2] = ((bytes.length + 2) >> 8) & 255; a[3] = (bytes.length + 2) & 255; a.set(bytes, 4); return a; }
function strBytes(str) { var u = new Uint8Array(str.length); for (var i = 0; i < str.length; i++) u[i] = str.charCodeAt(i) & 255; return u; }
function xmpBytes(pl) { return strBytes('http://ns.adobe.com/xap/1.0/\0<?xpacket begin="" id="W5M0MpCehiHzreSzNTczkc9d"?><x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description rdf:about="" xmlns:ppe="https://shahzu01.github.io/Project-Photo-Editor/ns/" ppe:data="' + pl + '"/></rdf:RDF></x:xmpmeta><?xpacket end="w"?>'); }
async function addMetadata(blob, ex, pl) {
  /* put our EXIF and XMP right after SOI and drop any APP1 the encoder wrote */
  var head = new Uint8Array(await blob.slice(0, 131072).arrayBuffer()), i = 2;
  while (head[i] === 0xFF && (head[i + 1] === 0xE1)) { i += 2 + ((head[i + 2] << 8) | head[i + 3]); }
  return new Blob([blob.slice(0, 2), seg(0xE1, ex), seg(0xE1, xmpBytes(pl)), blob.slice(i)], { type: 'image/jpeg' });
}
function fingerprint(src, sx, sy, sw, sh, rot) {
  /* 16x16 grey thumbnail of the photo area, used to recognise our labelled photos even if the phone strips their data */
  var c = document.createElement('canvas'); c.width = 16; c.height = 16; var x = c.getContext('2d');
  x.save(); x.translate(8, 8); x.rotate((rot || 0) * Math.PI / 180);
  var w = rot % 180 ? 16 : 16, h = 16; x.drawImage(src, sx, sy, sw, sh, -w / 2, -h / 2, w, h); x.restore();
  var d = x.getImageData(0, 0, 16, 16).data, out = [];
  for (var i = 0; i < d.length; i += 4) out.push(Math.round(d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11));
  return out;
}
function fpDiff(a, b) { var s = 0; for (var i = 0; i < a.length; i++) s += Math.abs(a[i] - b[i]); return s / a.length; }
var SENT = [];
async function rememberSent(r, W, H, T, fp) {
  var e = { fp: fp, W: W, H: H, T: T, pay: JSON.parse(decodeURIComponent(escape(atob(payloadOf(r, H, W).slice(5, -4))))), at: Date.now() };
  SENT = SENT.filter(function (x) { return fpDiff(x.fp, fp) > 2 || x.pay.o.name !== e.pay.o.name; }); SENT.push(e);
  if (SENT.length > 3000) SENT = SENT.slice(-3000);
  await dbPut('kv', SENT, 'sent');
}
function findBand(im) {
  /* look for our label at the bottom: navy body, a colour banner, then the black strip */
  var w = 120, h = Math.round(im.naturalHeight * w / im.naturalWidth), c = document.createElement('canvas'); c.width = w; c.height = h;
  var x = c.getContext('2d'); x.drawImage(im, 0, 0, w, h); var d = x.getImageData(0, 0, w, h).data;
  var near = function (y, col, tol) { var n = 0; for (var i = 0; i < w; i++) { var p = (y * w + i) * 4; if (Math.abs(d[p] - col[0]) < tol && Math.abs(d[p + 1] - col[1]) < tol && Math.abs(d[p + 2] - col[2]) < tol) n++; } return n / w; };
  var y = h - 1; if (near(y, [31, 56, 100], 28) < 0.55) return null;
  while (y > 0 && near(y, [31, 56, 100], 28) >= 0.4) y--;
  var top = y; while (y > 0 && top - y < h * 0.25 && near(y, [20, 20, 20], 22) < 0.5) y--;
  if (near(y, [20, 20, 20], 22) < 0.5) return null;
  while (y > 0 && near(y, [20, 20, 20], 22) >= 0.4) y--;
  var cut = Math.round((y + 1) * im.naturalHeight / h);
  /* refine at full height around the coarse edge */
  var win = Math.ceil(im.naturalHeight / h) * 3, y0 = Math.max(0, cut - win), hh = Math.min(im.naturalHeight - y0, win * 2);
  var c2 = document.createElement('canvas'); c2.width = w; c2.height = hh; var x2 = c2.getContext('2d');
  x2.drawImage(im, 0, y0, im.naturalWidth, hh, 0, 0, w, hh); var d2 = x2.getImageData(0, 0, w, hh).data;
  for (var yy = 0; yy < hh; yy++) { var n = 0; for (var i = 0; i < w; i++) { var p = (yy * w + i) * 4; if (d2[p] < 42 && d2[p + 1] < 42 && d2[p + 2] < 42) n++; } if (n / w >= 0.6) { cut = y0 + yy; break; } }
  return cut > im.naturalHeight * 0.4 ? cut : null;
}
async function readPayload(file) {
  try {
    var b = new Uint8Array(await file.slice(0, 262144).arrayBuffer()), s = '';
    for (var i = 0; i < b.length; i += 8192) s += String.fromCharCode.apply(null, b.subarray(i, i + 8192));
    var m = /PPE1:([A-Za-z0-9+/=]+):PPE/.exec(s); if (!m) return null;
    return JSON.parse(decodeURIComponent(escape(atob(m[1]))));
  } catch (e) { return null; }
}
function descOf(r, L) { return L.data.strip + ' | ' + L.data.banner + ' | ' + L.data.lines.map(function (x) { return (x[0] ? x[0] + ': ' : '') + x[1]; }).join(' | '); }
function canvasLimit() { return IOS ? 16000000 : 60000000; }
async function renderFull(r) {
  var f = FILES[r.key]; if (!f) throw new Error('Photo file not loaded: ' + r.name);
  var im = await loadImage(f), iw = im.naturalWidth, ih = Math.min(im.naturalHeight, r.cropH || im.naturalHeight), rot = r.rot || 0;
  var W = rot % 180 ? ih : iw, H = rot % 180 ? iw : ih, L = layout(r, W), T = H + L.h, pl = payloadOf(r, H, W), ex = exifBytes(r, descOf(r, L), pl), blob;
  if (W * T <= canvasLimit() && !window.PPE_FORCE_STRIP) {
    var c = document.createElement('canvas'); c.width = W; c.height = T; var ctx = c.getContext('2d');
    drawRotated(ctx, im, rot, W, H, iw, ih); L.draw(ctx, H);
    var b = await new Promise(function (res) { c.toBlob(res, 'image/jpeg', 1.0); });
    c.width = 1; c.height = 1;
    blob = await addMetadata(b, ex, pl);
  } else {
    var enc = new window.StripJPEG(100), B = 256; enc.begin(W, T, null);
    var bc = document.createElement('canvas'); bc.width = W; bc.height = B; var bx = bc.getContext('2d');
    for (var y = 0; y < T; y += B) {
      var rows = Math.min(B, T - y);
      bx.setTransform(1, 0, 0, 1, 0, 0); bx.fillStyle = '#fff'; bx.fillRect(0, 0, W, B);
      bx.setTransform(1, 0, 0, 1, 0, -y);
      if (y < H) drawRotated(bx, im, rot, W, H, iw, ih);
      if (y + rows > H) L.draw(bx, H);
      enc.addBand(bx.getImageData(0, 0, W, rows).data, rows);
      await new Promise(function (res) { setTimeout(res, 0); });
    }
    bc.width = 1; bc.height = 1; blob = await addMetadata(enc.finish(), ex, pl);
  }
  try { var fp = fingerprint(im, 0, 0, iw, ih, rot); await rememberSent(r, W, H, T, fp); } catch (e) {}
  freeImage(im);
  return { blob: blob, W: W, H: T };
}
async function renderPreview(r, maxW) {
  var f = FILES[r.key], im = null, iw, ih;
  var thumbOnly = false;
  if (f) { im = await loadImage(f); iw = im.naturalWidth; ih = Math.min(im.naturalHeight, r.cropH || im.naturalHeight); }
  else if (r.thumb) { im = await imgFromBlob(await (await fetch(r.thumb)).blob()); iw = im.naturalWidth; ih = im.naturalHeight; thumbOnly = true; }
  else { iw = 4032; ih = 3024; }
  var rot = r.rot || 0, W0 = rot % 180 ? ih : iw, H0 = rot % 180 ? iw : ih, s = Math.min(1, maxW / W0);
  var W = Math.round(W0 * s), H = Math.round(H0 * s), L = layout(r, W);
  var c = document.createElement('canvas'); c.width = W; c.height = H + L.h; var ctx = c.getContext('2d');
  ctx.fillStyle = '#333'; ctx.fillRect(0, 0, W, H);
  if (im) { ctx.save(); ctx.scale(s, s); drawRotated(ctx, im, rot, W0, H0, iw, ih); ctx.restore(); freeImage(im); }
  L.draw(ctx, H);
  return c;
}

/* ---------------- UI: header / nav ---------------- */
var APPVER = 'v7';
function renderHeader() { var p = SETUP.project; $('#projsub').textContent = (p.contract || 'No contract set') + (p.pin ? ' / PIN ' + p.pin : '') + ' - ' + RECS.length + ' photos - app ' + APPVER; }
function show(s) { $$('nav button').forEach(function (b) { b.classList.toggle('on', b.dataset.s === s); }); $$('main section').forEach(function (x) { x.classList.toggle('on', x.id === 's-' + s); }); if (s === 'edit') renderEdit(); if (s === 'setup') renderSetup(); if (s === 'batch') { fillTypeSelect($('#bType')); camStat(); } window.scrollTo(0, 0); }
function fillTypeSelect(sel, withAll) {
  var v = sel.value; sel.innerHTML = '';
  if (withAll) sel.appendChild(el('option', { value: '', text: 'All types' }));
  SETUP.types.forEach(function (t) { sel.appendChild(el('option', { value: t.id, text: t.name })); });
  if (v && Array.prototype.some.call(sel.options, function (o) { return o.value === v; })) sel.value = v;
}

/* ---------------- UI: photo list ---------------- */
var STLAB = { ok: 'Matched', review: 'Check structure', nogps: 'No GPS - pick structure', nomatch: 'No structure nearby' };
function visibleRecs() {
  var f = $('#flt').value, ty = $('#fltType').value;
  return RECS.filter(function (r) {
    if (ty && r.type !== ty) return false;
    if (f === 'review') return r.status !== 'ok' && !(r.status === 'nomatch' && !typeById(r.type).match.length);
    if (f === 'nofile') return !FILES[r.key];
    return true;
  }).sort(function (a, b) { return a.type.localeCompare(b.type) || (a.time || '').localeCompare(b.time || '') || a.name.localeCompare(b.name); });
}
function renderList() {
  renderHeader();
  var box = $('#plist'); box.innerHTML = '';
  var V = visibleRecs(), need = RECS.filter(function (r) { return r.status !== 'ok'; }).length, nof = RECS.filter(function (r) { return !FILES[r.key]; }).length;
  $('#cnt').textContent = V.length + ' shown' + (need ? ' - ' + need + ' need review' : '') + (nof ? ' - ' + nof + ' need the photo file re-added' : '');
  V.forEach(function (r) {
    var f = findingOf(r), g = groupInfo(r), cb = el('input', { type: 'checkbox', class: 'sel', 'aria-label': 'Select ' + r.name });
    cb.checked = !!SEL[r.key]; cb.addEventListener('click', function (e) { e.stopPropagation(); SEL[r.key] = cb.checked; });
    var img = r.thumb ? el('img', { src: r.thumb, alt: '', style: 'transform:rotate(' + (r.rot || 0) + 'deg)' }) : el('span', { class: 'mut', text: 'no preview' });
    var card = el('div', { class: 'ph', tabindex: '0', role: 'button', 'aria-label': 'Edit ' + (r.struct || r.name) }, [cb, el('div', { class: 'im' }, [img]),
      el('div', { class: 't' }, [el('b', { text: (r.struct || (typeById(r.type).match.length ? '?' : typeById(r.type).name)) + (g.m > 1 ? '  ' + g.n + '/' + g.m : '') }), el('br'),
        el('span', { class: 'chip', style: 'background:' + f.color, text: f.name || '-' }), ' ',
        el('span', { class: 'st-' + r.status, text: (r.status === 'nomatch' && !typeById(r.type).match.length) ? '' : STLAB[r.status] }), el('br'),
        el('span', { class: 'mut', text: fmtTime(r.time) + (FILES[r.key] ? (r.kept ? (r.saved ? ' - taken in app, saved to phone' : ' - taken in app, not saved to phone') : '') : ' - re-add photo') })])]);
    var open = function () { CUR = r.key; show('edit'); };
    card.addEventListener('click', open); card.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
    box.appendChild(card);
  });
}

/* ---------------- UI: edit ---------------- */
var prevTimer = null;
function curRec() { return RECS.filter(function (r) { return r.key === CUR; })[0]; }
function groupOf(r) { return $('#eOnly').checked || !r.struct ? [r] : RECS.filter(function (x) { return x.type === r.type && x.struct === r.struct; }); }
function refreshPreview() {
  clearTimeout(prevTimer);
  prevTimer = setTimeout(async function () { var r = curRec(); if (!r) return; try { var c = await renderPreview(r, 1400); $('#prev').src = c.toDataURL('image/jpeg', 0.85); } catch (e) { toast(e.message); } }, 120);
}
function renderEdit() {
  var r = curRec();
  $('#noEdit').classList.toggle('hide', !!r); $('#editWrap').classList.toggle('hide', !r); if (!r) return;
  var t = typeById(r.type);
  fillTypeSelect($('#eType')); $('#eType').value = r.type;
  var sel = $('#eStruct'); sel.innerHTML = ''; sel.appendChild(el('option', { value: '', text: t.match.length ? '- pick structure -' : '- none (location from GPS) -' }));
  var seen = {};
  (r.cands || []).forEach(function (c) { seen[c[0]] = 1; sel.appendChild(el('option', { value: c[0], text: c[0] + '  (' + c[1] + ' ft)' })); });
  if (r.struct && !seen[r.struct]) { seen[r.struct] = 1; sel.appendChild(el('option', { value: r.struct, text: r.struct })); }
  var q = $('#eSearch').value.trim().toUpperCase();
  if (q) STRUCTS.filter(function (s) { return (!t.match.length || t.match.indexOf(s.k) >= 0) && s.label.toUpperCase().indexOf(q) >= 0 && !seen[s.label]; }).slice(0, 60).forEach(function (s) { sel.appendChild(el('option', { value: s.label, text: s.label + ' - Sta ' + (s.sta || '?') })); });
  sel.value = r.struct || '';
  $('#eLoc').textContent = locLine(r) + (r.status !== 'ok' && t.match.length ? '  -  ' + STLAB[r.status] : '');
  var g = groupInfo(r);
  $('#bOrig').classList.toggle('hide', !r.kept);
  if (!(READY && READY.btn.id === 'bLab')) $('#bLab').textContent = 'Save labelled photo to phone';
  $('#eInfo').textContent = r.name + (g.m > 1 ? ' - photo ' + g.n + ' of ' + g.m : '') + (FILES[r.key] ? '' : ' - re-add this photo to export it');
  var fb = $('#eFind'); fb.innerHTML = '';
  t.findings.forEach(function (f) {
    var on = r.finding === f.name;
    fb.appendChild(el('button', { 'aria-pressed': on ? 'true' : 'false', style: 'border-color:' + f.color + ';' + (on ? 'background:' + f.color + ';color:#fff' : 'color:' + f.color), text: f.name,
      on: { click: function () { groupOf(r).forEach(function (x) { x.finding = f.name; saveRec(x); }); renderEdit(); } } }));
  });
  var box = $('#eFields'); box.innerHTML = '';
  t.fields.forEach(function (f) {
    var id = 'fld_' + f.key, inp, val = r.vals[f.key] == null ? '' : r.vals[f.key];
    if (f.type === 'list') {
      inp = el('select', { id: id, style: 'width:100%' }, [el('option', { value: '', text: '' })].concat((f.options || []).map(function (o) { return el('option', { value: o, text: o }); })));
      if (val && (f.options || []).indexOf(val) < 0) inp.appendChild(el('option', { value: val, text: val }));
      inp.value = val;
    } else if (f.type === 'date') inp = el('input', { id: id, type: 'date', value: val });
    else if (f.type === 'plan') inp = el('textarea', { id: id, placeholder: planValue(structByLabel(r.struct), f.plan) || '(from plans)' }), inp.value = val;
    else inp = el('textarea', { id: id }), inp.value = val;
    var commit = function () { var v = inp.value; groupOf(r).forEach(function (x) { if (v === '') delete x.vals[f.key]; else x.vals[f.key] = v; saveRec(x); }); refreshPreview(); };
    inp.addEventListener(f.type === 'list' || f.type === 'date' ? 'change' : 'input', commit);
    box.appendChild(el('label', { class: 'f', for: id, text: f.label + (f.type === 'plan' ? ' (blank = from plans)' : '') }));
    box.appendChild(inp);
  });
  refreshPreview();
}
function stepEdit(d) { if (READY && READY.btn.id === 'bLab') { READY.btn.textContent = READY.label; READY.btn.classList.remove('pri'); READY = null; } var V = visibleRecs(), i = V.map(function (r) { return r.key; }).indexOf(CUR); if (i < 0) return; i = Math.max(0, Math.min(V.length - 1, i + d)); CUR = V[i].key; renderEdit(); }

/* ---------------- save camera photos to the phone ---------------- */
function showSaveBar() {
  var n = LASTCAM.length; $('#saveTxt').textContent = (n > 1 ? n + ' photos' : 'Photo') + ' taken. Save a copy to your phone (Photos or Files)?';
  $('#saveBar').classList.remove('hide');
}
async function shareFiles(list) {
  /* list: records; must be called straight from a tap */
  var files = list.map(function (r) { return FILES[r.key]; }).filter(Boolean);
  if (!files.length) return false;
  if (navigator.canShare && navigator.canShare({ files: files })) {
    try { await navigator.share({ files: files }); } catch (e) { if (e && e.name === 'AbortError') return false; throw e; }
  } else { files.forEach(function (f) { downloadBlob(f, f.name); }); }
  for (var i = 0; i < list.length; i++) { list[i].saved = true; await saveRec(list[i]); }
  return true;
}
function unsavedCam() { return RECS.filter(function (r) { return r.kept && !r.saved && FILES[r.key]; }).sort(function (a, b) { return (a.time || '').localeCompare(b.time || ''); }); }
function camStat() { var n = unsavedCam().length; $('#camStat').textContent = n ? n + ' photo' + (n > 1 ? 's' : '') + ' taken in the app not saved to the phone yet' : 'All photos taken in the app are saved to the phone.'; }

/* ---------------- save labelled photos to the phone (two taps: prepare, then save) ---------------- */
var READY = null;
async function prepareLabelled(list, btn, statEl) {
  var out = [], old = btn.textContent;
  btn.disabled = true;
  for (var i = 0; i < list.length; i++) {
    btn.textContent = 'Preparing ' + (i + 1) + ' of ' + list.length + '...';
    try { var o = await renderFull(list[i]); out.push({ r: list[i], file: new File([o.blob], outName(list[i]), { type: 'image/jpeg' }) }); }
    catch (e) { toast('Could not label ' + list[i].name + ': ' + e.message, 4000); }
  }
  btn.disabled = false;
  if (!out.length) { btn.textContent = old; return; }
  READY = { items: out, btn: btn, label: old };
  btn.textContent = 'Tap to save ' + out.length + ' labelled photo' + (out.length > 1 ? 's' : '');
  btn.classList.add('pri');
  if (statEl) statEl.textContent = out.length + ' labelled photo' + (out.length > 1 ? 's are' : ' is') + ' ready. Tap the button again, then choose Save Image(s) or Save to Files.';
}
async function saveReady() {
  var R = READY; READY = null;
  var files = R.items.map(function (x) { return x.file; });
  R.btn.textContent = R.label; if (R.btn.id !== 'exZip') R.btn.classList.remove('pri');
  try {
    if (navigator.canShare && navigator.canShare({ files: files })) await navigator.share({ files: files });
    else files.forEach(function (f) { downloadBlob(f, f.name); });
  } catch (e) { if (e && e.name === 'AbortError') return; toast('Could not save: ' + e.message, 4000); return; }
  for (var i = 0; i < R.items.length; i++) { R.items[i].r.labSaved = true; R.items[i].r.exported = true; await saveRec(R.items[i].r); }
  toast(files.length + ' labelled photo' + (files.length > 1 ? 's' : '') + ' sent to the phone.');
  renderList();
}
function labelledToPhone(list, btn, statEl) {
  if (READY && READY.btn === btn) return saveReady();
  READY = null;
  list = list.filter(function (r) { return FILES[r.key]; });
  if (!list.length) return toast('Re-add the photo files first (Photos > Add photos).');
  prepareLabelled(list.slice(0, 10), btn, statEl);
}

/* ---------------- Excel helpers ---------------- */
function sheetRows(file) {
  return file.arrayBuffer().then(function (b) { var wb = XLSX.read(b, { type: 'array', cellDates: false }); var ws = wb.Sheets[wb.SheetNames[0]]; return XLSX.utils.sheet_to_json(ws, { header: 1, defval: '', raw: false }); });
}
function downloadBlob(blob, name) {
  var u = URL.createObjectURL(blob), a = el('a', { href: u, download: name }); document.body.appendChild(a); a.click(); a.remove();
  setTimeout(function () { URL.revokeObjectURL(u); }, 60000);
}
async function shareOrDownload(blob, name) {
  if (IOS && navigator.canShare) { try { var f = new File([blob], name, { type: blob.type }); if (navigator.canShare({ files: [f] })) { await navigator.share({ files: [f] }); return; } } catch (e) { if (e && e.name === 'AbortError') return; } }
  downloadBlob(blob, name);
}
function writeXlsx(aoa, name, widths) {
  var ws = XLSX.utils.aoa_to_sheet(aoa); if (widths) ws['!cols'] = widths.map(function (w) { return { wch: w }; });
  var wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, 'Photos');
  return new Blob([XLSX.write(wb, { type: 'array', bookType: 'xlsx' })], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}

/* ---------------- batch update ---------------- */
var PENDING = null;
function templateFor(typeId) {
  var t = typeById(typeId), fl = t.fields;
  var head = ['Photo file', 'Photo time', 'Structure', 'Finding'].concat(fl.map(function (f) { return f.label; })).concat(['Location (auto)']);
  var rows = [head];
  RECS.filter(function (r) { return r.type === typeId; }).sort(function (a, b) { return (a.time || '').localeCompare(b.time || ''); }).forEach(function (r) {
    rows.push([r.name, fmtTime(r.time), r.struct || '', r.finding || ''].concat(fl.map(function (f) { return r.vals[f.key] || ''; })).concat([locLine(r)]));
  });
  rows.push([]); rows.push(['Findings you can use: ' + t.findings.map(function (f) { return f.name; }).join(' / ')]);
  rows.push(['Leave a cell blank to keep it empty (plan fields blank = taken from the plans). Do not change the Photo file column.']);
  return rows;
}
function guessCol(headers, words) { for (var i = 0; i < headers.length; i++) { var h = String(headers[i]).toLowerCase(); for (var j = 0; j < words.length; j++) if (h.indexOf(words[j]) >= 0) return i; } return -1; }
async function loadBatch(file) {
  $('#diffBox').classList.add('hide'); $('#mapBox').classList.add('hide');
  if (/\.pdf$/i.test(file.name)) {
    var txt = await file.text(), m = /%PPE-DATA ([A-Za-z0-9+/=]+)/.exec(txt);
    if (!m) { toast('This PDF has no label data. Only PDFs made by this app can be loaded back.', 5000); return; }
    var data = JSON.parse(decodeURIComponent(escape(atob(m[1]))));
    var ch = [];
    data.forEach(function (d) { var r = RECS.filter(function (x) { return x.name === d.file; })[0]; if (r) ch.push({ recs: [r], type: d.type, struct: d.struct, finding: d.finding, vals: d.vals, src: d.file }); });
    return showDiff(ch, data.length - ch.length);
  }
  var rows = await sheetRows(file); if (!rows.length) return toast('The sheet is empty.');
  var hi = 0, best = -1;
  for (var i = 0; i < Math.min(rows.length, 40); i++) { var n = rows[i].filter(function (c) { return String(c).trim() && isNaN(+c); }).length; if (n > best) { best = n; hi = i; } }
  mapColumns(file, rows, hi);
}
function mapColumns(file, rows, hi) {
  var head = rows[hi].map(function (c) { return String(c).trim(); }), data2 = rows.slice(hi + 1);
  var t = typeById($('#bType').value), box = $('#mapBox'); box.innerHTML = '';
  var targets = [{ k: '__file', label: 'Photo file (match by file name)', g: ['photo file'] }, { k: '__struct', label: 'Structure', g: ['structure', 'ds no', 'ds #', 'ramp no', 'no.', 'id'] }, { k: '__finding', label: 'Finding', g: ['finding', 'status', 'category'] }]
    .concat(t.fields.map(function (f) { return { k: f.key, label: f.label, g: f.type === 'plan' ? ['\u0000'] : [f.label.toLowerCase()] }; }));
  box.appendChild(el('p', { class: 'mut', text: 'Columns found in "' + file.name + '". Check which column goes to each label item, then press Preview. Type used: ' + t.name + '.' }));
  var hr = el('input', { type: 'number', min: 1, max: rows.length, value: hi + 1, style: 'width:80px', id: 'hdrRow' });
  hr.addEventListener('change', function () { var v = Math.max(1, Math.min(rows.length, +hr.value || 1)) - 1; mapColumns(file, rows, v); });
  box.appendChild(el('div', { class: 'row' }, [el('label', { for: 'hdrRow', class: 'mut', text: 'Heading row' }), hr]));
  var tbl = el('table', { class: 'tbl' });
  targets.forEach(function (tg) {
    var s = el('select', { id: 'map_' + tg.k }, [el('option', { value: '-1', text: '- not used -' })].concat(head.map(function (h, j) { return el('option', { value: j, text: (h || 'Column ' + (j + 1)) }); })));
    var gi = tg.k === '__file' ? head.indexOf('Photo file') : guessCol(head, tg.g); s.value = String(gi);
    tbl.appendChild(el('tr', {}, [el('td', { text: tg.label }), el('td', {}, [s])]));
  });
  box.appendChild(tbl);
  box.appendChild(el('div', { class: 'row', style: 'margin-top:8px' }, [el('button', { class: 'pri', text: 'Preview changes', on: { click: function () {
    var col = {}; targets.forEach(function (tg) { col[tg.k] = +$('#map_' + tg.k).value; });
    if (col.__file < 0 && col.__struct < 0) return toast('Pick the Photo file or Structure column.');
    var ch = [], miss = 0;
    data2.forEach(function (row) {
      if (!row.some(function (c) { return String(c).trim(); })) return;
      if (/^(Findings you can use|Leave a cell blank)/.test(String(row[0]))) return;
      var recs = [], st = col.__struct >= 0 ? String(row[col.__struct]).trim() : '';
      if (col.__file >= 0 && String(row[col.__file]).trim()) recs = RECS.filter(function (x) { return x.name === String(row[col.__file]).trim(); });
      else if (st) { var s = findStruct(st, t.match); if (s) recs = RECS.filter(function (x) { return x.type === t.id && x.struct === s.label; }); }
      if (!recs.length) { miss++; return; }
      var vals = {}; t.fields.forEach(function (f) { if (col[f.key] >= 0) vals[f.key] = String(row[col[f.key]]).trim(); });
      var sObj = st ? findStruct(st, t.match) : null;
      ch.push({ recs: recs, type: t.id, struct: col.__file >= 0 && sObj ? sObj.label : undefined, finding: col.__finding >= 0 ? String(row[col.__finding]).trim() : undefined, vals: vals, src: String(row[col.__file >= 0 ? col.__file : col.__struct]) });
    });
    showDiff(ch, miss);
  } } })]));
  box.classList.remove('hide');
}
function showDiff(ch, miss) {
  var lines = [], n = 0, box = $('#diffBox'); box.innerHTML = '';
  ch.forEach(function (c) {
    var t = typeById(c.type);
    c.recs.forEach(function (r) {
      var d = [];
      if (c.struct !== undefined && c.struct && c.struct !== r.struct) d.push('structure ' + (r.struct || '-') + ' -> ' + c.struct);
      if (c.finding !== undefined && c.finding) {
        var ok = t.findings.some(function (f) { return f.name.toLowerCase() === c.finding.toLowerCase(); });
        if (!ok) d.push('finding "' + c.finding + '" is not in the list for ' + t.name + ' (skipped)');
        else if (c.finding.toLowerCase() !== String(r.finding || '').toLowerCase()) d.push('finding ' + (r.finding || '-') + ' -> ' + c.finding);
      }
      Object.keys(c.vals || {}).forEach(function (k) { var o = r.vals[k] || '', v = c.vals[k] || ''; if (o !== v) { var f = t.fields.filter(function (x) { return x.key === k; })[0]; d.push((f ? f.label : k) + ': "' + o + '" -> "' + v + '"'); } });
      if (d.length) { n++; lines.push((r.struct || r.name) + ' (' + r.name + '): ' + d.join('; ')); }
    });
  });
  PENDING = ch;
  box.appendChild(el('p', {}, [el('b', { text: n + ' photos will change' }), miss ? ' - ' + miss + ' rows did not match any photo' : '']));
  var dv = el('div', { class: 'diff' }); lines.slice(0, 400).forEach(function (l) { dv.appendChild(el('div', { text: l })); }); if (!lines.length) dv.appendChild(el('div', { class: 'mut', text: 'Nothing to change.' }));
  box.appendChild(dv);
  box.appendChild(el('div', { class: 'row', style: 'margin-top:8px' }, [el('button', { class: 'pri', text: 'Apply changes', on: { click: applyPending } }), el('button', { text: 'Cancel', on: { click: function () { PENDING = null; box.classList.add('hide'); } } })]));
  box.classList.remove('hide');
}
async function applyPending() {
  if (!PENDING) return; var n = 0;
  for (var i = 0; i < PENDING.length; i++) {
    var c = PENDING[i], t = typeById(c.type);
    for (var j = 0; j < c.recs.length; j++) {
      var r = c.recs[j];
      if (c.struct) { r.struct = c.struct; r.manual = true; r.status = 'ok'; }
      if (c.finding) { var f = t.findings.filter(function (x) { return x.name.toLowerCase() === c.finding.toLowerCase(); })[0]; if (f) r.finding = f.name; }
      Object.keys(c.vals || {}).forEach(function (k) { if (c.vals[k] === '') delete r.vals[k]; else r.vals[k] = c.vals[k]; });
      await saveRec(r); n++;
    }
  }
  PENDING = null; $('#diffBox').classList.add('hide'); $('#mapBox').classList.add('hide'); renderList(); toast(n + ' photos updated.');
}

/* ---------------- export ---------------- */
function exportSet() {
  var w = $('#exWhich').value;
  return RECS.filter(function (r) { return w === 'sel' ? SEL[r.key] : w === 'new' ? !r.exported : true; })
    .sort(function (a, b) { return a.type.localeCompare(b.type) || (a.struct || '').localeCompare(b.struct || '', undefined, { numeric: true }) || (a.time || '').localeCompare(b.time || ''); });
}
function setProg(id, f) { var p = $(id); p.classList.remove('hide'); p.firstChild.style.width = Math.round(f * 100) + '%'; if (f >= 1) setTimeout(function () { p.classList.add('hide'); }, 800); }
async function exportZip() {
  var set = exportSet(), miss = set.filter(function (r) { return !FILES[r.key]; });
  set = set.filter(function (r) { return FILES[r.key]; });
  if (!set.length) return toast(miss.length ? 'Re-add the photo files first (Photos > Add photos).' : 'No photos to export.');
  var chunk = Math.max(1, +$('#exChunk').value || (IOS ? 10 : 200)), done = 0, part = 1, nparts = Math.ceil(set.length / chunk), p = SETUP.project;
  for (var s = 0; s < set.length; s += chunk) {
    var zip = new JSZip(), names = {};
    for (var i = s; i < Math.min(set.length, s + chunk); i++) {
      var r = set[i]; $('#exStat').textContent = 'Labelling ' + (done + 1) + ' of ' + set.length + ' (' + r.name + ')...';
      try {
        var out = await renderFull(r), nm = outName(r); if (names[nm]) nm = nm.replace(/\.jpg$/, '_' + uid() + '.jpg'); names[nm] = 1;
        var tf = typeById(r.type), L = recLoc(r), folder = (p.contract || 'Project') + '_' + (L.loc ? 'Loc ' + pad2(L.loc) + ' ' : '') + tf.name + ' - Labeled';
        zip.file(folder.replace(/[\\/:*?"<>|]/g, '-') + '/' + nm, out.blob, { binary: true, compression: 'STORE' });
        r.exported = true; await saveRec(r);
      } catch (e) { toast('Could not label ' + r.name + ': ' + e.message, 5000); }
      done++; setProg('#exProg', done / set.length);
    }
    $('#exStat').textContent = 'Building zip ' + part + ' of ' + nparts + '...';
    var blob = await zip.generateAsync({ type: 'blob', compression: 'STORE' });
    await shareOrDownload(blob, (p.contract || 'Photos') + '_Labeled_Photos' + (nparts > 1 ? '_part' + part + 'of' + nparts : '') + '.zip');
    part++;
  }
  $('#exStat').textContent = done + ' photos exported at full resolution' + (miss.length ? '. ' + miss.length + ' skipped because the photo file is not loaded.' : '.');
  renderList();
}
async function exportPdf() {
  var set = exportSet(); if (!set.length) return toast('No photos to export.');
  var J = window.jspdf.jsPDF, doc = new J({ unit: 'pt', format: 'letter' }), PW = 612, PH = 792, M = 30, slot = (PH - 2 * M - 20) / 2, data = [];
  for (var i = 0; i < set.length; i++) {
    var r = set[i]; $('#exStat').textContent = 'PDF page ' + (Math.floor(i / 2) + 1) + ' - photo ' + (i + 1) + ' of ' + set.length + '...';
    if (i % 2 === 0) { if (i) doc.addPage(); doc.setFontSize(9); doc.text((SETUP.project.contract || '') + ' - Photo report - page ' + (i / 2 + 1), M, M - 8); }
    try {
      var c = await renderPreview(r, 1300), w = PW - 2 * M, h = w * c.height / c.width; if (h > slot - 8) { h = slot - 8; w = h * c.width / c.height; }
      doc.addImage(c.toDataURL('image/jpeg', 0.82), 'JPEG', M + (PW - 2 * M - w) / 2, M + (i % 2) * slot, w, h);
    } catch (e) { doc.text('Could not draw ' + r.name, M, M + (i % 2) * slot + 20); }
    data.push({ file: r.name, type: r.type, struct: r.struct, finding: r.finding, vals: r.vals });
    setProg('#exProg', (i + 1) / set.length);
  }
  var ab = doc.output('arraybuffer'), tag = '\n%PPE-DATA ' + btoa(unescape(encodeURIComponent(JSON.stringify(data)))) + '\n';
  await shareOrDownload(new Blob([ab, tag], { type: 'application/pdf' }), (SETUP.project.contract || 'Photos') + '_Photo_Report.pdf');
  $('#exStat').textContent = 'PDF report made (' + set.length + ' photos). It can be loaded back to update labels.';
}
function exportXls() {
  var set = exportSet(); if (!set.length) return toast('No photos to export.');
  var keys = [], labs = [];
  SETUP.types.forEach(function (t) { t.fields.forEach(function (f) { if (labs.indexOf(f.label) < 0) { labs.push(f.label); keys.push(f.label); } }); });
  var rows = [['Labelled file', 'Original file', 'Inspection type', 'Location', 'Structure', 'Station', 'Offset', 'Side', 'Finding'].concat(labs).concat(['Photo time', 'Latitude', 'Longitude', 'GPS from', 'Photo # in group'])];
  set.forEach(function (r) {
    var t = typeById(r.type), L = recLoc(r), li = locInfo(L.loc), g = groupInfo(r);
    rows.push([outName(r), r.name, t.name, L.loc ? 'Loc ' + pad2(L.loc) + (li ? ' - ' + li.name : '') : '', r.struct || '', L.sta, L.off, li && L.side ? li[L.side] : L.side, r.finding || '']
      .concat(labs.map(function (lb) { var f = t.fields.filter(function (x) { return x.label === lb; })[0]; return f ? fieldText(r, f) : ''; }))
      .concat([fmtTime(r.time), r.lat != null ? +r.lat.toFixed(7) : '', r.lon != null ? +r.lon.toFixed(7) : '', r.gpsSrc, g.m > 1 ? g.n + ' of ' + g.m : '']));
  });
  shareOrDownload(writeXlsx(rows, '', [44, 28, 18, 30, 14, 10, 14, 16, 20].concat(labs.map(function () { return 30; })).concat([18, 12, 12, 9, 10])), (SETUP.project.contract || 'Photos') + '_Photo_List.xlsx');
}

/* ---------------- setup editor ---------------- */
var SETTYPE = null;
var PLANSRC = [['summary', 'Plan summary'], ['note', 'Plan note'], ['sheets', 'Plan sheets'], ['ramptype', 'Ramp type (spec)'], ['description', 'Description']];
var KINDS = [['D', 'Drainage (DS)'], ['R', 'Ramps (R)'], ['U', 'MH / UH / signs'], ['S', 'Signals']];
function renderSetup() {
  var tl = $('#tList'); tl.innerHTML = '';
  if (!SETTYPE || !SETUP.types.some(function (t) { return t.id === SETTYPE; })) SETTYPE = SETUP.types[0] && SETUP.types[0].id;
  SETUP.types.forEach(function (t) { tl.appendChild(el('button', { class: t.id === SETTYPE ? 'on' : '', text: t.name, on: { click: function () { SETTYPE = t.id; renderSetup(); } } })); });
  tl.appendChild(el('button', { text: '+ Add type', on: { click: function () { var id = uid(); SETUP.types.push({ id: id, name: 'New inspection', banner: 'INSPECTION', tag: 'Inspection', match: [], findings: [{ name: 'Info', code: 'INFO', color: '#1F5FD6' }], fields: [{ key: 'notes', label: 'Notes', type: 'text' }] }); SETTYPE = id; saveSetup(); renderSetup(); } } }));
  var t = typeById(SETTYPE), box = $('#tEdit'); box.innerHTML = '';
  if (t) {
    var inp = function (lab, k, w) { var i = el('input', { value: t[k] || '', style: 'width:' + (w || 220) + 'px', 'aria-label': lab }); i.addEventListener('change', function () { t[k] = i.value; saveSetup(); if (k === 'name') renderSetup(); }); return el('div', {}, [el('label', { class: 'f', text: lab }), i]); };
    box.appendChild(el('div', { class: 'row' }, [inp('Name', 'name'), inp('Banner text on photo', 'banner'), inp('File name tag', 'tag', 170)]));
    var kb = el('div', { class: 'row' });
    KINDS.forEach(function (k) { var c = el('input', { type: 'checkbox', id: 'k_' + k[0] }); c.checked = t.match.indexOf(k[0]) >= 0; c.addEventListener('change', function () { t.match = KINDS.map(function (x) { return x[0]; }).filter(function (x) { return $('#k_' + x).checked; }); saveSetup(); }); kb.appendChild(el('label', { style: 'font-size:14px' }, [c, ' ' + k[1]])); });
    box.appendChild(el('label', { class: 'f', text: 'Match photos by GPS to (none ticked = station / offset from GPS only)' })); box.appendChild(kb);
    /* findings */
    box.appendChild(el('label', { class: 'f', text: 'Findings (name, file-name code, colour)' }));
    var ft = el('table', { class: 'tbl' });
    t.findings.forEach(function (f, i) {
      var n = el('input', { value: f.name, style: 'width:170px', 'aria-label': 'Finding name' }), c = el('input', { value: f.code, style: 'width:120px', 'aria-label': 'Code' }), col = el('input', { type: 'color', value: f.color, 'aria-label': 'Colour' });
      n.addEventListener('change', function () { var old = f.name; f.name = n.value; RECS.forEach(function (r) { if (r.type === t.id && r.finding === old) { r.finding = f.name; saveRec(r); } }); saveSetup(); });
      c.addEventListener('change', function () { f.code = c.value.replace(/[^A-Za-z0-9-]/g, '-'); saveSetup(); });
      col.addEventListener('change', function () { f.color = col.value; saveSetup(); });
      ft.appendChild(el('tr', {}, [el('td', {}, [n]), el('td', {}, [c]), el('td', {}, [col]), el('td', {}, [
        el('button', { class: 'sm', 'aria-label': 'Move up', text: '\u2191', on: { click: function () { if (i) { t.findings.splice(i - 1, 0, t.findings.splice(i, 1)[0]); saveSetup(); renderSetup(); } } } }),
        el('button', { class: 'sm danger', text: 'Delete', on: { click: function () { if (confirm('Delete the finding "' + f.name + '"? Photos that already have it keep it until you change them.')) { t.findings.splice(i, 1); saveSetup(); renderSetup(); } } } })])]));
    });
    box.appendChild(el('div', { class: 'tw' }, [ft]));
    box.appendChild(el('button', { class: 'sm', text: '+ Add finding', style: 'margin-top:6px', on: { click: function () { t.findings.push({ name: 'New finding', code: 'NEW', color: '#5A5A5A' }); saveSetup(); renderSetup(); } } }));
    /* fields */
    box.appendChild(el('label', { class: 'f', text: 'Label fields (shown on the photo in this order)' }));
    var tb = el('table', { class: 'tbl' });
    tb.appendChild(el('tr', {}, ['Label', 'Kind', 'Choices / source', 'In banner', ''].map(function (h) { return el('th', { text: h }); })));
    t.fields.forEach(function (f, i) {
      var lab = el('input', { value: f.label, style: 'width:150px', 'aria-label': 'Field label' }); lab.addEventListener('change', function () { f.label = lab.value; saveSetup(); });
      var kind = el('select', { 'aria-label': 'Field kind' }, [['text', 'Text'], ['list', 'Pick list'], ['date', 'Date'], ['plan', 'From plans']].map(function (o) { return el('option', { value: o[0], text: o[1] }); }));
      kind.value = f.type; kind.addEventListener('change', function () { f.type = kind.value; if (f.type === 'list' && !f.options) f.options = []; if (f.type === 'plan' && !f.plan) f.plan = 'summary'; saveSetup(); renderSetup(); });
      var extra;
      if (f.type === 'list') { extra = el('input', { value: (f.options || []).join(', '), placeholder: 'choices, comma separated', 'aria-label': 'Choices' }); extra.addEventListener('change', function () { f.options = extra.value.split(',').map(function (x) { return x.trim(); }).filter(Boolean); saveSetup(); }); }
      else if (f.type === 'plan') { extra = el('select', { 'aria-label': 'Plan source' }, PLANSRC.map(function (o) { return el('option', { value: o[0], text: o[1] }); })); extra.value = f.plan || 'summary'; extra.addEventListener('change', function () { f.plan = extra.value; saveSetup(); }); }
      else extra = el('span', { class: 'mut', text: '-' });
      var ib = el('input', { type: 'checkbox', 'aria-label': 'Show in banner' }); ib.checked = !!f.inBanner; ib.addEventListener('change', function () { f.inBanner = ib.checked; saveSetup(); });
      tb.appendChild(el('tr', {}, [el('td', {}, [lab]), el('td', {}, [kind]), el('td', {}, [extra]), el('td', {}, [ib]), el('td', {}, [
        el('button', { class: 'sm', 'aria-label': 'Move up', text: '\u2191', on: { click: function () { if (i) { t.fields.splice(i - 1, 0, t.fields.splice(i, 1)[0]); saveSetup(); renderSetup(); } } } }),
        el('button', { class: 'sm danger', text: 'Delete', on: { click: function () { if (confirm('Delete the field "' + f.label + '"? It stops showing on new labels; values already typed are kept in case you add it back.')) { t.fields.splice(i, 1); saveSetup(); renderSetup(); } } } })])]));
    });
    box.appendChild(el('div', { class: 'tw' }, [tb]));
    box.appendChild(el('div', { class: 'row', style: 'margin-top:8px' }, [
      el('button', { class: 'sm', text: '+ Add field', on: { click: function () { t.fields.push({ key: 'f' + uid(), label: 'New field', type: 'text' }); saveSetup(); renderSetup(); } } }),
      el('button', { class: 'sm', text: 'Duplicate this type', on: { click: function () { var c = clone(t); c.id = uid(); c.name += ' (copy)'; SETUP.types.push(c); SETTYPE = c.id; saveSetup(); renderSetup(); } } }),
      el('button', { class: 'sm danger', text: 'Delete this type', on: { click: function () {
        var n = RECS.filter(function (r) { return r.type === t.id; }).length;
        if (n) return toast(n + ' photos use this type. Move them to another type first.', 4000);
        if (SETUP.types.length < 2) return toast('Keep at least one type.');
        if (confirm('Delete the inspection type "' + t.name + '"?')) { SETUP.types = SETUP.types.filter(function (x) { return x !== t; }); saveSetup(); renderSetup(); }
      } } })]));
  }
  /* project + locations */
  $('#pContract').value = SETUP.project.contract || ''; $('#pPin').value = SETUP.project.pin || '';
  var lt = $('#locTbl'); lt.innerHTML = '';
  lt.appendChild(el('tr', {}, ['#', 'Name', 'LT side', 'RT side', ''].map(function (h) { return el('th', { text: h }); })));
  SETUP.locs.forEach(function (l, i) {
    var mk = function (k, w) { var x = el('input', { value: l[k] == null ? '' : l[k], style: 'width:' + w + 'px', 'aria-label': k }); x.addEventListener('change', function () { l[k] = k === 'n' ? +x.value : x.value; saveSetup(); }); return el('td', {}, [x]); };
    lt.appendChild(el('tr', {}, [mk('n', 44), mk('name', 220), mk('LT', 130), mk('RT', 130), el('td', {}, [el('button', { class: 'sm danger', text: 'Delete', on: { click: function () { SETUP.locs.splice(i, 1); saveSetup(); renderSetup(); } } })])]));
  });
  $('#sInfo').textContent = STRUCTS.length + ' structures loaded (' + KINDS.map(function (k) { return k[1] + ' ' + STRUCTS.filter(function (s) { return s.k === k[0]; }).length; }).join(', ') + ').';
}

/* ---------------- structure list import/export ---------------- */
var SCOLS = ['Label', 'Kind (D/R/U/S)', 'ID', 'Location', 'Station', 'Offset', 'Latitude', 'Longitude', 'Category', 'Work / description', 'Plan note', 'Table sheet', 'Plan sheets', 'Ramp type'];
function structsToRows() { return [SCOLS].concat(STRUCTS.map(function (s) { return [s.label, s.k, s.id, s.loc, s.sta || '', s.off || '', s.lat, s.lon, s.cat || s.kind || '', s.work || s.desc || s.name || '', s.note || '', s.tsh || '', s.psh || '', s.type || '']; })); }
async function loadStructs(file) {
  var rows = await sheetRows(file), h = rows[0].map(function (x) { return String(x).toLowerCase(); }), ix = function (w) { return guessCol(h, w); };
  var c = { label: ix(['label']), k: ix(['kind']), id: ix(['id', 'no']), loc: ix(['location', 'loc']), sta: ix(['station', 'sta']), off: ix(['offset']), lat: ix(['lat']), lon: ix(['lon', 'lng']), cat: ix(['category']), work: ix(['work', 'description']), note: ix(['note']), tsh: ix(['table']), psh: ix(['plan sheet', 'sheets']), type: ix(['ramp type', 'type']) };
  if (c.lat < 0 || c.lon < 0 || (c.label < 0 && c.id < 0)) return toast('The list needs Label (or ID), Latitude and Longitude columns.', 5000);
  var out = [];
  rows.slice(1).forEach(function (r) {
    var lat = parseFloat(r[c.lat]), lon = parseFloat(r[c.lon]); if (isNaN(lat) || isNaN(lon)) return;
    var g = function (k) { return c[k] >= 0 ? String(r[c[k]]).trim() : ''; };
    var k = (g('k') || 'D').charAt(0).toUpperCase(), id = g('id') || g('label');
    out.push({ k: 'DRUS'.indexOf(k) >= 0 ? k : 'D', id: id, label: g('label') || id, loc: +g('loc') || 0, sta: g('sta'), off: g('off'), lat: lat, lon: lon, cat: g('cat'), work: g('work'), desc: g('work'), note: g('note'), tsh: g('tsh'), psh: g('psh'), type: g('type') });
  });
  if (!out.length) return toast('No rows with coordinates were found.');
  if (!confirm('Replace the structure list with ' + out.length + ' structures from "' + file.name + '"? Photos are re-matched; structures you picked by hand are kept.')) return;
  STRUCTS = out; await dbPut('kv', out, 'structs');
  RECS.forEach(function (r) { matchRec(r); saveRec(r); }); renderSetup(); renderList(); toast(out.length + ' structures loaded.');
}

/* ---------------- start ---------------- */
async function start() {
  await dbOpen();
  PLAN = await fetch('plan.json').then(function (r) { return r.json(); });
  try { SETUP = JSON.parse(localStorage.getItem('ppe_setup')); } catch (e) { SETUP = null; }
  if (!SETUP || !SETUP.types) SETUP = defaultSetup(PLAN);
  var saved = await dbGet('kv', 'structs');
  STRUCTS = saved && saved.length ? saved : PLAN.structures;
  SENT = (await dbGet('kv', 'sent')) || [];
  RECS = await dbAll('recs');
  for (var ri = 0; ri < RECS.length; ri++) if (RECS[ri].kept) { var kf = await dbGet('files', RECS[ri].key); if (kf) FILES[RECS[ri].key] = kf instanceof File ? kf : new File([kf], RECS[ri].name, { type: 'image/jpeg' }); }
  fillTypeSelect($('#imType')); fillTypeSelect($('#fltType'), true); fillTypeSelect($('#bType'));
  $('#exChunk').value = IOS ? 10 : 200;
  $$('nav button').forEach(function (b) { b.addEventListener('click', function () { show(b.dataset.s); }); });
  $('#fileIn').addEventListener('change', function (e) { addFiles(imagesOnly(e.target.files), false); e.target.value = ''; });
  $('#bAdd').addEventListener('click', function () { $('#fileIn').click(); });
  $('#bCam').addEventListener('click', function () {
    /* fresh input each time with the camera attribute set before the tap reaches iOS */
    var old = $('#camIn'); if (old) old.remove();
    var inp = document.createElement('input'); inp.type = 'file'; inp.id = 'camIn'; inp.className = 'vh';
    inp.setAttribute('accept', 'image/*'); inp.setAttribute('capture', 'environment');
    inp.addEventListener('change', function () { addFiles(inp.files, true); });
    document.body.appendChild(inp); inp.click();
  });
  $('#flt').addEventListener('change', renderList); $('#fltType').addEventListener('change', renderList);
  $('#selAll').addEventListener('click', function () { var V = visibleRecs(), all = V.every(function (r) { return SEL[r.key]; }); V.forEach(function (r) { SEL[r.key] = !all; }); renderList(); });
  $('#delSel').addEventListener('click', async function () {
    var ks = Object.keys(SEL).filter(function (k) { return SEL[k]; }); if (!ks.length) return toast('Select photos first.');
    if (!confirm('Remove ' + ks.length + ' photos and their labels from this app? Your original photo files are not touched.')) return;
    for (var i = 0; i < ks.length; i++) { await dbDel('recs', ks[i]); await dbDel('files', ks[i]); delete FILES[ks[i]]; }
    RECS = RECS.filter(function (r) { return !SEL[r.key]; }); SEL = {}; renderList();
  });
  $('#eType').addEventListener('change', function () { var r = curRec(), t = typeById($('#eType').value); groupOf(r).forEach(function (x) { x.type = t.id; x.manual = false; if (!t.findings.some(function (f) { return f.name === x.finding; })) x.finding = t.findings[0] && t.findings[0].name; matchRec(x); saveRec(x); }); renderEdit(); });
  $('#eStruct').addEventListener('change', function () { var r = curRec(), v = $('#eStruct').value; r.struct = v || null; r.manual = !!v; r.status = v ? 'ok' : (r.lat == null ? 'nogps' : 'nomatch'); saveRec(r); renderEdit(); });
  $('#eSearch').addEventListener('input', function () { clearTimeout(renderEdit._t); renderEdit._t = setTimeout(renderEdit, 250); });
  $('#rotL').addEventListener('click', function () { var r = curRec(); r.rot = ((r.rot || 0) + 270) % 360; saveRec(r); refreshPreview(); });
  $('#rotR').addEventListener('click', function () { var r = curRec(); r.rot = ((r.rot || 0) + 90) % 360; saveRec(r); refreshPreview(); });
  $('#bDel').addEventListener('click', async function () {
    var r = curRec(); if (!r) return;
    if (!confirm('Remove this photo and its label from the app?' + (r.kept && !r.saved ? ' This photo was taken in the app and is NOT saved to your phone - it will be gone.' : ' Your original photo file is not touched.'))) return;
    var V = visibleRecs(), i = V.indexOf(r); await dbDel('recs', r.key); await dbDel('files', r.key); delete FILES[r.key];
    RECS = RECS.filter(function (x) { return x !== r; }); var nx = visibleRecs()[Math.min(i, visibleRecs().length - 1)]; CUR = nx ? nx.key : null; renderEdit(); renderHeader();
  });
  $('#bLab').addEventListener('click', function () { var r = curRec(); if (r) labelledToPhone([r], $('#bLab'), null); });
  $('#exPhone').addEventListener('click', function () {
    var set = exportSet(); if ($('#exWhich').value !== 'sel') set = set.filter(function (r) { return !r.labSaved; }).concat(set.filter(function (r) { return r.labSaved; }));
    labelledToPhone(set, $('#exPhone'), $('#exStat'));
  });
  $('#bOrig').addEventListener('click', function () { var r = curRec(); if (r && FILES[r.key]) shareOrDownload(FILES[r.key], r.name); else toast('Photo file not loaded.'); });
  $('#bPrev').addEventListener('click', function () { stepEdit(-1); }); $('#bNext').addEventListener('click', function () { stepEdit(1); });
  $('#dlTpl').addEventListener('click', function () { var t = typeById($('#bType').value); shareOrDownload(writeXlsx(templateFor(t.id), '', [40, 18, 14, 22].concat(t.fields.map(function () { return 30; })).concat([50])), (SETUP.project.contract || 'Photos') + '_' + t.tag + '_Template.xlsx'); });
  $('#batchIn').addEventListener('change', function (e) { var f = e.target.files[0]; e.target.value = ''; if (f) loadBatch(f).catch(function (er) { toast('Could not read the file: ' + er.message, 5000); }); });
  $('#exZip').addEventListener('click', function () { exportZip().catch(function (e) { toast(e.message, 5000); }); });
  $('#exPdf').addEventListener('click', function () { exportPdf().catch(function (e) { toast(e.message, 5000); }); });
  $('#exXls').addEventListener('click', exportXls);
  $('#pContract').addEventListener('change', function () { SETUP.project.contract = $('#pContract').value.trim(); saveSetup(); });
  $('#pPin').addEventListener('change', function () { SETUP.project.pin = $('#pPin').value.trim(); saveSetup(); });
  $('#addLoc').addEventListener('click', function () { SETUP.locs.push({ n: SETUP.locs.length + 1, name: '', LT: 'LT', RT: 'RT' }); saveSetup(); renderSetup(); });
  $('#sDl').addEventListener('click', function () { shareOrDownload(writeXlsx(structsToRows(), '', [14, 8, 10, 8, 10, 10, 12, 12, 18, 40, 30, 10, 30, 8]), (SETUP.project.contract || 'Project') + '_Structure_List.xlsx'); });
  $('#sIn').addEventListener('change', function (e) { var f = e.target.files[0]; e.target.value = ''; if (f) loadStructs(f); });
  $('#sReset').addEventListener('click', async function () { if (!confirm('Go back to the structure list from the contract plans?')) return; STRUCTS = PLAN.structures; await dbDel('kv', 'structs'); RECS.forEach(function (r) { matchRec(r); saveRec(r); }); renderSetup(); renderList(); });
  $('#cfgSave').addEventListener('click', function () { shareOrDownload(new Blob([JSON.stringify(SETUP, null, 1)], { type: 'application/json' }), (SETUP.project.contract || 'Project') + '_Photo_Editor_Setup.json'); });
  $('#cfgIn').addEventListener('change', async function (e) { var f = e.target.files[0]; e.target.value = ''; if (!f) return; try { var s = JSON.parse(await f.text()); if (!s.types) throw 0; SETUP = s; saveSetup(); fillTypeSelect($('#imType')); renderSetup(); toast('Setup loaded.'); } catch (er) { toast('That is not a setup file from this app.'); } });
  $('#cfgReset').addEventListener('click', function () { if (!confirm('Reset all inspection types, findings and fields to the defaults? Photos keep their labels.')) return; SETUP = defaultSetup(PLAN); saveSetup(); renderSetup(); });
  $('#wipe').addEventListener('click', async function () { if (!confirm('Remove ALL photos and labels from this app? Your original photo files are not touched. This cannot be undone.')) return; await dbClear('recs'); await dbClear('files'); RECS = []; FILES = {}; renderList(); toast('All photos removed from the app.'); });
  $('#saveNow').addEventListener('click', function () {
    var list = RECS.filter(function (r) { return LASTCAM.indexOf(r.key) >= 0; });
    shareFiles(list).then(function (ok) { if (ok) { LASTCAM = []; $('#saveBar').classList.add('hide'); toast('Saved.'); renderList(); } }).catch(function (e) { toast('Could not save: ' + e.message, 4000); });
  });
  $('#saveLater').addEventListener('click', function () { LASTCAM = []; $('#saveBar').classList.add('hide'); });
  $('#exCam').addEventListener('click', function () {
    var list = unsavedCam(); if (!list.length) { camStat(); return toast('Nothing to save.'); }
    var grp = list.slice(0, 10);
    shareFiles(grp).then(function (ok) { camStat(); renderList(); if (ok) toast(grp.length + ' saved' + (list.length > grp.length ? ' - tap again for the next ' + Math.min(10, list.length - grp.length) : '') + '.', 4000); }).catch(function (e) { toast('Could not save: ' + e.message, 4000); });
  });
  renderList();
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(function () {});
}
start().catch(function (e) { document.body.insertAdjacentHTML('afterbegin', '<p style="padding:12px;color:#c62828">Could not start: ' + String(e && e.message || e).replace(/</g, '&lt;') + '</p>'); });
