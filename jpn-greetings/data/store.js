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
