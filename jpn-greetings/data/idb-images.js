/* ─── 커스텀 카드 이미지 저장소 (IndexedDB) ───
   localStorage는 브라우저당 5~10MB로 용량이 작아서, 교사가 업로드한 사진이 많아지면
   저장이 조용히 실패할 수 있다. 이미지 원본(Blob)은 훨씬 큰 용량을 쓸 수 있는 IndexedDB에
   따로 보관하고, overrides/jpn_slot_config 같은 localStorage 데이터에는
   'idb:<key>' 형태의 짧은 참조 문자열만 저장한다.
   setup.html과 student.html이 같은 origin에서 이 파일을 함께 로드해서 저장소를 공유한다. */

const IDB_IMAGE_PREFIX = 'idb:';
const IDB_DB_NAME = 'jpn_expression_tool';
const IDB_STORE_NAME = 'images';

let idbOpenPromise = null;
function openImageDB() {
  if (!idbOpenPromise) {
    idbOpenPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(IDB_DB_NAME, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(IDB_STORE_NAME);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  return idbOpenPromise;
}

function isIdbImageRef(image) {
  return typeof image === 'string' && image.startsWith(IDB_IMAGE_PREFIX);
}

function idbImageKeyFromRef(ref) {
  return ref.slice(IDB_IMAGE_PREFIX.length);
}

async function idbLoadImage(key) {
  const db = await openImageDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE_NAME, 'readonly');
    const req = tx.objectStore(IDB_STORE_NAME).get(key);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error);
  });
}

/* 압축된 이미지 Blob을 저장하고 'idb:<key>' 참조 문자열을 반환 */
async function saveImageToIdb(blob) {
  const db = await openImageDB();
  const key = 'img-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8);
  await new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE_NAME, 'readwrite');
    tx.objectStore(IDB_STORE_NAME).put(blob, key);
    tx.oncomplete = resolve;
    tx.onerror = () => reject(tx.error);
  });
  return IDB_IMAGE_PREFIX + key;
}

/* 더 이상 어디서도 참조하지 않게 된 이미지를 정리. newRef와 같으면(재사용) 지우지 않는다. */
function cleanupOldImage(oldRef, newRef) {
  if (!isIdbImageRef(oldRef) || oldRef === newRef) return;
  openImageDB().then(db => {
    const tx = db.transaction(IDB_STORE_NAME, 'readwrite');
    tx.objectStore(IDB_STORE_NAME).delete(idbImageKeyFromRef(oldRef));
  }).catch(() => {});
}

/* image 필드가 'idb:' 참조면 실제 표시 가능한 blob: URL로 바꿔서 반환, 아니면 그대로 반환 */
async function resolveImageSrc(image) {
  if (!isIdbImageRef(image)) return image;
  const blob = await idbLoadImage(idbImageKeyFromRef(image));
  return blob ? URL.createObjectURL(blob) : '';
}

/* 이미지 파일을 캔버스로 리사이즈·압축해서 JPEG Blob으로 반환.
   가로가 maxWidth보다 크면 그 안으로 축소하고, quality 품질로 인코딩해서 저장 용량을 크게 줄인다. */
async function compressImageFile(file, { maxWidth = 800, quality = 0.8 } = {}) {
  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });

  const img = await new Promise((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('이미지를 읽을 수 없습니다.'));
    el.src = dataUrl;
  });

  const scale = Math.min(1, maxWidth / img.naturalWidth);
  const width = Math.max(1, Math.round(img.naturalWidth * scale));
  const height = Math.max(1, Math.round(img.naturalHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  /* JPEG는 투명도가 없으므로, 투명 배경 PNG를 그대로 그리면 캔버스 기본색(검정)이 비쳐 보인다.
     흰 배경을 먼저 채워서 투명 영역이 검게 나오지 않게 한다. */
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);

  const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', quality));
  if (!blob) throw new Error('이미지를 압축하지 못했습니다.');
  return blob;
}

const STORAGE_FULL_MESSAGE = '저장 공간이 부족합니다. 오래된 커스텀 카드를 삭제하거나 이미지를 더 작은 것으로 교체해주세요.';

/* localStorage.setItem을 용량 초과 에러까지 잡아서 시도. 성공하면 true, 실패하면 안내 후 false */
function trySetLocalStorage(key, value) {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch (err) {
    alert(STORAGE_FULL_MESSAGE);
    return false;
  }
}

/* localStorage에서 JSON을 읽어 파싱. 값이 없거나 파싱에 실패하거나 validate를 통과하지 못하면 fallback을 반환. */
function loadJSON(key, fallback, validate) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key));
    return (!validate || validate(parsed)) ? parsed : fallback;
  } catch (err) {
    return fallback;
  }
}
