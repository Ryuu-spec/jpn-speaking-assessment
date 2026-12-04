/* ─── 버전 설정 ───
   개인용: sale:false  (기본 표현 24개 + 그림)
   판매용: sale:true   (예시 표현만)
   분류 옆 '6장' 같은 카드 수는 처음 쓰는 선생님이 헷갈려 해서 두 버전 모두 숨깁니다. */
window.EDITION = { sale: false };
(function () {
  var st = document.createElement('style');
  st.textContent = '.chip .n, .pill .n, .zone .cnt{display:none!important}';   /* 수행평가 설정(.q .cnt, .pop .n)은 개수를 보여 줌 */
  document.head.appendChild(st);
  function mark() { if (window.EDITION.sale) document.body.classList.add('sale'); }
  if (document.body) mark(); else document.addEventListener('DOMContentLoaded', mark);
})();
