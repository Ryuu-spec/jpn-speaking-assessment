/* ─── 공통 데이터 도우미 (인사 표현 고르기 · 말하기 연습 · 수행평가가 함께 씀) ───
   - 원본 표현: data/expressions.js (그대로 둠)
   - 선생님이 고친/추가한/지운 표현: localStorage 'jpn_card_overrides_v1'
   - 선생님이 추가한 상황(분류): localStorage 'jpn_category_overrides_v1'
   - ① 인사 표현 고르기에서 고른 표현: localStorage 'jpn_selected_ids_v1'
   - 그림·소리 파일: IndexedDB (data/idb-images.js) */
var STORE = { OV: 'jpn_card_overrides_v1', CAT: 'jpn_category_overrides_v1', SEL: 'jpn_selected_ids_v1' };

function storeOv() {
  var o = loadJSON(STORE.OV, null) || {};
  o.edits = o.edits || {}; o.deleted = o.deleted || []; o.added = o.added || [];
  return o;
}
function storeSaveOv(o) { return trySetLocalStorage(STORE.OV, JSON.stringify(o)); }

function storeAll() {
  var o = storeOv(), del = {};
  o.deleted.forEach(function (id) { del[id] = 1; });
  return EXPRESSIONS.filter(function (c) { return !del[c.id]; })
    .map(function (c) { var e = o.edits[c.id]; return e ? Object.assign({}, c, e) : c; })
    .concat(o.added);
}
function storeCustomCats() { return loadJSON(STORE.CAT, [], Array.isArray); }
function storeCats() { return CATEGORIES.concat(storeCustomCats()).map(function (c) { return c.name; }); }

/* 처음(아직 고른 적 없음)에는 모든 표현이 골라진 상태 */
function storeSelectedIds() {
  var s = loadJSON(STORE.SEL, null);
  return Array.isArray(s) ? s : storeAll().map(function (c) { return c.id; });
}
function storeSaveSelected(ids) { return trySetLocalStorage(STORE.SEL, JSON.stringify(ids)); }
function storeChosen() {
  var set = {}; storeSelectedIds().forEach(function (i) { set[i] = 1; });
  var cats = storeCats();
  return storeAll().filter(function (c) { return set[c.id]; })
    .sort(function (a, b) { return cats.indexOf(a.category) - cats.indexOf(b.category); });
}

/* 카드 한 장의 일부 필드만 바꾸기 */
function storeSetFields(id, obj) {
  var o = storeOv();
  if (id > 0) o.edits[id] = Object.assign({}, o.edits[id] || {}, obj);
  else { var c = o.added.find(function (x) { return x.id === id; }); if (c) Object.assign(c, obj); }
  return storeSaveOv(o);
}

function jpText(c) {
  var a = c.bubbleLine1 || '', b = c.bubbleLine2 || '';
  return b && !/^[。、！？!?]/.test(b) ? a + ' ' + b : a + b;
}
function shortCat(n) { return String(n).replace(/\s표현$/, ''); }

/* 그림/소리 참조('idb:…' 또는 파일 경로)를 화면에 쓸 수 있는 주소로 */
var __mediaCache = {};
function mediaSrc(ref, cb) {
  if (!ref) { cb(''); return; }
  if (!isIdbImageRef(ref)) { cb(ref); return; }
  if (__mediaCache[ref]) { cb(__mediaCache[ref]); return; }
  resolveImageSrc(ref).then(function (u) { __mediaCache[ref] = u; cb(u); });
}

/* 1280×720 화면을 틀에 맞게 확대/축소 */
function fitStage(el) {
  function fit() {
    var w = innerWidth, h = innerHeight, s = Math.min(w / 1280, h / 720);
    el.style.transform = 'translate(' + ((w - 1280 * s) / 2) + 'px,' + ((h - 720 * s) / 2) + 'px) scale(' + s + ')';
  }
  addEventListener('resize', fit); fit();
}

/* 상황별 표현 순서 (선생님이 ▲▼로 정함): localStorage 'jpn_order_v1' = { 상황이름: [id, id, ...] } */
function storeOrder() { return loadJSON('jpn_order_v1', {}) || {}; }
function storeSortByOrder(list, cat) {
  var ord = storeOrder()[cat] || [];
  return list.map(function (c, i) { var k = ord.indexOf(c.id); return { c: c, k: k < 0 ? 100000 + i : k }; })
    .sort(function (a, b) { return a.k - b.k; }).map(function (x) { return x.c; });
}
function storeSaveOrder(cat, ids) { var o = storeOrder(); o[cat] = ids; return trySetLocalStorage('jpn_order_v1', JSON.stringify(o)); }

/* ─── 백업 저장 / 불러오기 ───
   이 도구가 브라우저에 저장한 모든 것(표현·상황·순서·설정 + 그림·소리 파일)을 파일 하나로 내보내고 다시 넣습니다.
   localStorage는 이 버전의 이름표(개인용 'jpn_', 판매용 'jpns_')로 시작하는 것만 다룹니다. */
function storePrefix() { return STORE.OV.slice(0, STORE.OV.indexOf('card_')); }
function blobToDataURL(b) { return new Promise(function (res, rej) { var r = new FileReader(); r.onload = function () { res(r.result); }; r.onerror = rej; r.readAsDataURL(b); }); }
function storeExport() {
  var pre = storePrefix(), local = {};
  for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k.indexOf(pre) === 0) local[k] = localStorage.getItem(k); }
  return openImageDB().then(function (db) {
    return new Promise(function (res, rej) {
      var tx = db.transaction(IDB_STORE_NAME, 'readonly'), st = tx.objectStore(IDB_STORE_NAME), keys = [], vals = [];
      st.openCursor().onsuccess = function (e) { var c = e.target.result; if (c) { keys.push(c.key); vals.push(c.value); c.continue(); } };
      tx.oncomplete = function () { res({ keys: keys, vals: vals }); }; tx.onerror = function () { rej(tx.error); };
    });
  }).then(function (r) {
    return Promise.all(r.vals.map(blobToDataURL)).then(function (urls) {
      var media = {}; r.keys.forEach(function (k, i) { media[k] = urls[i]; });
      var data = { tool: '기본 인사 표현 말하기', prefix: pre, saved: new Date().toISOString(), local: local, media: media };
      var d = new Date(), name = '인사표현_백업_' + d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0') + '.json';
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' })); a.download = name;
      document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
      return name;
    });
  });
}
function storeImport(file) {
  return file.text().then(function (txt) {
    var data = JSON.parse(txt);
    if (!data || !data.local || data.tool !== '기본 인사 표현 말하기') throw new Error('이 도구의 백업 파일이 아니에요.');
    var pre = storePrefix(), from = data.prefix || pre;
    /* 지금 저장된 것 지우고 백업 내용으로 바꾸기 (개인용↔판매용 백업도 이름표만 바꿔서 넣음) */
    var old = []; for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k.indexOf(pre) === 0) old.push(k); }
    old.forEach(function (k) { localStorage.removeItem(k); });
    Object.keys(data.local).forEach(function (k) { localStorage.setItem(pre + k.slice(from.length), data.local[k]); });
    return openImageDB().then(function (db) {
      var keys = Object.keys(data.media || {});
      return Promise.all(keys.map(function (k) { return fetch(data.media[k]).then(function (r) { return r.blob(); }); })).then(function (blobs) {
        return new Promise(function (res, rej) {
          var tx = db.transaction(IDB_STORE_NAME, 'readwrite'), st = tx.objectStore(IDB_STORE_NAME);
          keys.forEach(function (k, i) { st.put(blobs[i], k); });
          tx.oncomplete = function () { res(keys.length); }; tx.onerror = function () { rej(tx.error); };
        });
      });
    });
  });
}
