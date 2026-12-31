/* 한보금on 활동지원 — PDF 안전 열기 v1.0 (2026-12-31, 보안 점검 D1)
   PDF 보기 도구(pdf.js 3.11.174)에는 「글꼴 정보를 조작한 PDF를 열면 숨긴 프로그램이 실행되는」 알려진 구멍(CVE-2024-4367)이 있다.
   pdf.js가 어디서 불러와지든(포털·AI 연결·약관 분석·보험금 청구서) 문서를 열 때 항상 isEvalSupported:false를 넣어 그 길을 막는다.
   이 파일은 pdf.js보다 먼저 읽혀야 한다(화면 맨 위 <head>에 둔다). pdf.js를 새 판(6.2.108 이상)으로 올린 뒤에도 그대로 두어도 된다. */
(function () {
  if (window.__kifPdfSafe) return;
  window.__kifPdfSafe = 1;
  function safeSrc(src) {
    var o;
    if (typeof src === 'string' || (typeof URL !== 'undefined' && src instanceof URL)) o = { url: String(src) };
    else if (src && (src instanceof ArrayBuffer || ArrayBuffer.isView(src))) o = { data: src };
    else o = Object.assign({}, src || {});
    o.isEvalSupported = false;      /* 핵심: 글꼴을 그릴 때 프로그램 실행(eval) 금지 */
    if (o.enableXfa == null) o.enableXfa = false;
    return o;
  }
  function wrap(lib) {
    if (!lib || typeof lib !== 'object' || lib.__kifSafe || typeof lib.getDocument !== 'function') return lib;
    var orig = lib.getDocument, w;
    try { w = Object.assign({}, lib); } catch (e) { return lib; }
    /* 원래 값(설정 객체 등)은 그대로 쓰고 getDocument만 바꾼다 */
    for (var k in lib) { if (!(k in w)) { try { w[k] = lib[k]; } catch (e) { } } }
    w.getDocument = function (src) { return orig.call(lib, safeSrc(src)); };
    w.__kifSafe = 1;
    return w;
  }
  ['pdfjsLib', 'pdfjs-dist/build/pdf'].forEach(function (name) {
    var cur = wrap(window[name]);
    try {
      Object.defineProperty(window, name, {
        configurable: true, enumerable: true,
        get: function () { return cur; },
        set: function (v) { cur = wrap(v); }
      });
    } catch (e) { }
  });
  window.KIFPDF = { wrap: wrap, safeSrc: safeSrc };
})();
