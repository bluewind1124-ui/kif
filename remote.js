/* 한보금on 활동지원 — 원격 지원 요청 (애니데스크) v1.2 · 2026-12-31 (사칭 주의 안내·관리자 접속 전 확인, 새로 보기 1분)
 * v1.1 · 2026-12-29 (PC 받기 버튼 = AnyDesk.exe 바로 받기, 더블클릭·설치 안 함 안내)
 *
 * FC: 「원격 지원 요청」 화면에서 애니데스크(AnyDesk) 공식 프로그램을 받아 실행하고,
 *     화면에 보이는 9~10자리 주소를 넣어 관리자에게 보낸다. 관리자가 접속하면 「수락」만 누르면 된다.
 * 관리자: 관리자 페이지 「원격 지원」 탭에서 요청 목록을 보고, 주소를 눌러 애니데스크로 바로 연결한다.
 * 계정 서버 v10(op rsreq · rsmine · rscancel · rslist · rsset · rsdel)이 필요하다.
 *   서버가 예전 버전이면 「카톡으로 보낼 글 복사」로 관리자에게 직접 알리게 안내한다.
 * 고객 정보는 받지 않는다(애니데스크 주소 · 연락처(선택) · 문제 종류 · 짧은 메모 · 기기 종류만). 요청은 3일 뒤 저절로 지워진다.
 */
(function () {
  'use strict';
  var VER = 'v1.2 · 2026-12-31';
  var DL = {
    win: { t: 'Windows PC', main: ['⬇ AnyDesk.exe 바로 받기', 'https://download.anydesk.com/AnyDesk.exe'], page: 'https://anydesk.com/ko/downloads/windows' },
    mac: { t: 'Mac', main: ['애니데스크 받기 (공식 사이트)', 'https://anydesk.com/ko/downloads/mac-os'], page: 'https://anydesk.com/ko/downloads/mac-os' },
    and: { t: '안드로이드 휴대폰', main: ['Play 스토어에서 받기', 'https://play.google.com/store/apps/details?id=com.anydesk.anydeskandroid'], page: 'https://anydesk.com/ko/downloads/android' },
    ios: { t: '아이폰 · 아이패드', main: ['App Store에서 받기', 'https://apps.apple.com/kr/app/anydesk-remote-desktop/id1176131273'], page: 'https://anydesk.com/ko/downloads/ios' }
  };
  var TOPICS = ['로그인 · 계정', 'AI보장분석', '자료 올리기 · 출력', '앱 설치 · 아이콘', 'AI 연결(API 키)', '기타'];
  var ST = { wait: ['기다리는 중', 'warn'], doing: ['관리자가 접속 중', 'new'], done: ['끝남', 'ok'] };
  var S = { os: '', rs: null, err: '', busy: false, tp: '', loaded: false, old: false, timer: 0 };
  var A = { list: null, err: '', busy: false, timer: 0, at: 0 };
  var C = {}; // 포털이 넘겨 주는 도구: api, tok, esc, toast, me, ver

  function esc(s) { return C.esc ? C.esc(s) : String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function toast(m) { if (C.toast) C.toast(m); }
  function guessOs() {
    var u = navigator.userAgent || '', p = navigator.platform || '';
    if (/android/i.test(u)) return 'and';
    if (/iphone|ipad|ipod/i.test(u) || (p === 'MacIntel' && navigator.maxTouchPoints > 1)) return 'ios';
    if (/mac/i.test(p) || /mac os/i.test(u)) return 'mac';
    return 'win';
  }
  function fmtAd(a) { a = String(a || ''); return /^\d{9,10}$/.test(a) ? a.replace(/\B(?=(\d{3})+$)/g, ' ') : a; }
  function normAd(v) { var t = String(v || '').trim(), d = t.replace(/[\s-]/g, ''); if (/^\d{9,10}$/.test(d)) return d; if (/^[a-z0-9._-]{1,30}@[a-z0-9._-]{1,30}$/i.test(t)) return t.toLowerCase(); return ''; }
  function when(t) { var d = new Date(t), n = new Date(); var hm = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); return (d.toDateString() === n.toDateString() ? '오늘 ' : (d.getMonth() + 1) + '/' + d.getDate() + ' ') + hm; }
  function oldSrv(e) { return /알 수 없는 요청|unknown/i.test(String(e || '')); }
  function copy(text, ok) {
    var done = function () { toast(ok || '복사했습니다.'); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fall); else fall();
    function fall() { var t = document.createElement('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); done(); } catch (e) { prompt('아래 글을 길게 눌러 복사하세요', text); } t.remove(); }
  }

  /* ---------- 그림 안내(번호 말풍선 + 점선 화살표) ---------- */
  var CSS = '<style id="rsCss">' + '.rs-warn{border-left:4px solid #a3221a;background:#fff6f5;color:#1d2433}.rs-warn ul{margin:6px 0 0;padding-left:20px}.rs-warn li{margin:3px 0}:root[data-theme="dark"] .rs-warn{background:#2a1618;color:#f3e6e6}' +
    '.rs-wrap{display:grid;gap:14px}#rsRoot a.btn,#rsAdm a.btn{text-decoration:none;display:inline-block}.rs-os .tg{text-decoration:none}.rs-os .tg.on{background:var(--ink);border-color:var(--ink);color:#fff}.rs-os{display:flex;gap:6px;flex-wrap:wrap}.rs-step{display:grid;grid-template-columns:34px 1fr;gap:12px;align-items:start}' +
    '.rs-no{width:34px;height:34px;border-radius:50%;background:var(--btn);color:var(--btn-ink);display:flex;align-items:center;justify-content:center;font-weight:800}' +
    '.rs-step h3{margin:4px 0 6px}.rs-step p{margin:4px 0}.rs-acts{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}' +
    '.rs-fig{position:relative;border:1px solid var(--line-strong);border-radius:8px;background:var(--surface);padding:14px;margin:10px 0;max-width:460px}' +
    '.rs-fig .bar{display:flex;gap:5px;margin:-6px 0 10px}.rs-fig .bar i{width:9px;height:9px;border-radius:50%;background:var(--line-strong)}' +
    '.rs-fig .lab{font-size:.8rem;color:var(--muted,#667)}.rs-fig .big{font-size:1.5rem;font-weight:800;letter-spacing:.06em;padding:6px 10px;border:2px dashed #c0392b;border-radius:6px;display:inline-block;margin-top:4px}' +
    '.rs-fig .bub{position:absolute;right:12px;top:-12px;background:#c0392b;color:#fff;border-radius:14px;padding:3px 10px;font-size:.8rem;font-weight:700}' +
    '.rs-fig .bub:after{content:"";position:absolute;left:18px;bottom:-14px;height:14px;border-left:2px dashed #c0392b}' +
    '.rs-fig .dlg{display:flex;gap:8px;margin-top:10px}.rs-fig .dlg span{flex:1;text-align:center;padding:8px;border-radius:5px;border:1px solid var(--line-strong);font-weight:700}' +
    '.rs-fig .dlg .acc{background:#1e8e3e;color:#fff;border:2px dashed #c0392b}' +
    '.rs-in{font-size:1.3rem;letter-spacing:.08em;font-weight:700;max-width:280px}' +
    '.rs-st{border-left:4px solid var(--btn)}.rs-st.wait{border-left-color:#c77700}.rs-st.done{border-left-color:#1e8e3e}' +
    '.rs-tbl td{vertical-align:top}.rs-ad{font-size:1.15rem;font-weight:800;letter-spacing:.05em;white-space:nowrap}' +
    '.rs-tip li{margin:4px 0}.rs-ver{font-size:.75rem;color:var(--muted,#889);text-align:right}' +
    '</style>';

  /* ---------- FC 화면 ---------- */
  function fcHtml(ctx) {
    C = ctx || C; if (!S.os) S.os = guessOs();
    var d = DL[S.os], h = CSS + '<div class="ph"><div class="kicker">도움 받기</div><h1>원격 지원 요청 <span class="pill new">애니데스크</span></h1>' +
      '<p>포털을 쓰다 막히면 관리자가 <b>내 화면을 같이 보면서</b> 도와드립니다. 아래 순서대로 4단계만 하면 됩니다.</p></div>' +
      /* 보안 v1.2(포털 v11.17, 보안 점검 N1): 원격 지원 사칭 주의 */
      '<div class="panel rs-warn" role="note"><b>꼭 지켜 주세요 · 원격 지원 사칭 주의</b><ul>' +
      '<li>본사는 <b>FC가 이 화면에서 먼저 요청한 경우에만</b> 접속합니다. 전화·카톡·문자로 먼저 「애니데스크 주소를 알려 달라」고 하는 사람에게는 <b>절대 알려 주지 마세요.</b></li>' +
      '<li>접속 전에 관리자가 등록된 번호로 전화해 확인합니다. 모르는 번호·이름이면 「수락」을 누르지 말고 본사에 먼저 확인하세요.</li>' +
      '<li>「수락」 전에 <b>고객 자료·카톡·은행 앱 화면을 닫아 주세요.</b> 비밀번호·인증번호는 관리자에게도 알려 주지 않습니다.</li>' +
      '<li>도움이 끝나면 애니데스크를 닫고, 자주 쓰지 않으면 지워 주세요. 「무인 접속」·「접속 비밀번호」는 설정하지 마세요.</li></ul></div>';
    h += '<div class="rs-wrap" id="rsRoot">' + stHtml();
    h += '<div class="panel"><b>지금 쓰는 기기</b> <span class="note">(저절로 골랐습니다. 다르면 바꿔 주세요)</span><div class="rs-os nchips" style="margin-top:8px">' +
      Object.keys(DL).map(function (k) { return '<button type="button" class="tg' + (k === S.os ? ' on' : '') + '" data-rsos="' + k + '">' + DL[k].t + '</button>'; }).join('') + '</div></div>';
    // ① 받기
    h += '<div class="panel rs-step"><div class="rs-no">1</div><div><h3>애니데스크 받기</h3>' +
      '<div class="rs-acts"><a class="btn" ' + (S.os === 'win' ? 'download' : 'target="_blank"') + ' rel="noopener" href="' + d.main[1] + '">' + esc(d.main[0]) + '</a>' +
      '<a class="btn ghost" target="_blank" rel="noopener" href="' + d.page + '">애니데스크 공식 다운로드 페이지</a></div>' + osTip(S.os) + '</div></div>';
    // ② 주소
    h += '<div class="panel rs-step"><div class="rs-no">2</div><div><h3>내 애니데스크 주소 확인</h3>' +
      '<p>애니데스크를 열면 <b>「이 작업 공간」(This Desk)</b> 또는 <b>「내 주소」</b> 아래에 숫자 9~10자리가 보입니다.</p>' +
      '<div class="rs-fig"><div class="bar"><i></i><i></i><i></i></div><span class="bub">① 이 숫자를 아래 칸에</span>' +
      '<div class="lab">이 작업 공간 · This Desk</div><div class="big">123 456 789</div><div class="lab" style="margin-top:6px">(그림은 예시입니다. 내 화면의 숫자를 넣어 주세요)</div></div>' +
      '<label class="note" for="rsAd">애니데스크 주소</label><br><input class="in rs-in" id="rsAd" inputmode="numeric" autocomplete="off" placeholder="123 456 789" value="' + esc(S.rs ? fmtAd(S.rs.ad) : '') + '"></div></div>';
    // ③ 보내기
    h += '<div class="panel rs-step"><div class="rs-no">3</div><div><h3>관리자에게 보내기</h3>' +
      '<p class="note">어떤 일로 도움이 필요한지 골라 주세요(여러 개 골라도 됩니다).</p><div class="rs-os nchips" id="rsTp">' +
      TOPICS.map(function (t) { var on = (S.tp || '').split(',').indexOf(t) >= 0; return '<button type="button" class="tg' + (on ? ' on' : '') + '" data-rstp="' + esc(t) + '">' + esc(t) + '</button>'; }).join('') + '</div>' +
      '<div style="display:grid;gap:8px;margin-top:10px;max-width:520px"><input class="in" id="rsMsg" maxlength="120" placeholder="짧은 설명 (예: 보장분석 출력 버튼을 눌러도 아무것도 안 나와요)">' +
      '<input class="in" id="rsPh" inputmode="tel" maxlength="14" placeholder="연락받을 휴대폰 번호 (선택)"></div>' +
      '<p class="note">고객 이름·주민번호 같은 고객 정보는 적지 마세요.</p>' +
      '<div class="rs-acts"><button class="btn" type="button" id="rsSend"' + (S.busy ? ' disabled' : '') + '>' + (S.busy ? '보내는 중…' : (S.rs ? '다시 보내기(주소 바꿈)' : '관리자에게 보내기')) + '</button>' +
      '<button class="btn ghost" type="button" id="rsCopy">카톡으로 보낼 글 복사</button></div>' +
      (S.err ? '<p class="note" style="color:var(--warn)">' + esc(S.err) + '</p>' : '') +
      (S.old ? '<p class="note"><span class="pill warn">직접 알려 주세요</span> 지금은 포털에서 바로 보낼 수 없습니다. 「카톡으로 보낼 글 복사」를 눌러 관리자에게 카톡·문자로 보내 주세요.</p>' : '') + '</div></div>';
    // ④ 수락
    h += '<div class="panel rs-step"><div class="rs-no">4</div><div><h3>관리자가 접속하면 「수락」 누르기</h3>' +
      (S.os === 'ios' ? '<p>아이폰·아이패드는 <b>화면 보기만</b> 됩니다(관리자가 대신 눌러 줄 수 없음). 연결 요청이 오면 「수락」 → <b>「방송 시작」</b>을 누르고, 관리자 말에 따라 직접 눌러 주세요.</p>'
        : '<p>애니데스크 창에 연결 요청이 뜹니다. <b>「수락」(Accept)</b>을 누르면 관리자가 내 화면을 보고 마우스를 움직여 도와드립니다.</p>') +
      '<div class="rs-fig"><span class="bub">② 이 버튼</span><b>관리자 PC에서 연결을 요청합니다</b><div class="lab">원격 지원 요청 · Incoming session</div>' +
      '<div class="dlg"><span class="acc">수락 · Accept</span><span>거절 · Dismiss</span></div></div>' +
      '<p class="note">끝나면 애니데스크 창의 <b>「연결 끊기」</b>를 누르거나 창을 닫으세요. 창을 닫으면 관리자는 다시 들어올 수 없습니다.</p></div></div>';
    // 안 될 때 · 안전
    h += '<div class="panel"><h3>이럴 땐 이렇게</h3><ul class="rs-tip">' +
      '<li><b>회사 PC에서 파일이 안 받아지거나 실행이 막힐 때</b> — 회사 보안 프로그램이 막는 경우입니다. 집 PC나 휴대폰으로 해 보거나, 관리자에게 전화로 도움을 요청하세요(전산 담당 허락 없이 보안 프로그램을 끄지 마세요).</li>' +
      '<li><b>「연결 중…」에서 멈출 때</b> — 회사 와이파이·방화벽이 막는 경우가 있습니다. 휴대폰 핫스팟으로 바꿔 연결해 보세요.</li>' +
      '<li><b>휴대폰 문제</b> — 휴대폰에 애니데스크를 받아 같은 방법으로 주소를 보내면 됩니다. 안드로이드는 처음 한 번 「AnyDesk 플러그인 설치」와 「접근성 허용」을 해야 관리자가 대신 눌러 줄 수 있습니다.</li>' +
      '<li><b>안전</b> — 애니데스크 주소는 <b>우리 관리자에게만</b> 알려 주세요. 모르는 사람이 「보험사·은행·수사기관」이라며 애니데스크 설치를 요구하면 사기입니다. 연결 전에 고객 자료 화면은 닫아 두세요.</li>' +
      '</ul><div class="rs-ver">원격 지원 ' + VER + '</div></div>';
    return h + '</div>';
  }
  function osTip(os) {
    if (os === 'win') return '<div class="rs-fig" style="max-width:560px;margin-top:4px"><span class="bub">설치 안 해도 됩니다</span>' +
      '<ol style="margin:4px 0 0 18px;padding:0"><li>위 <b>「AnyDesk.exe 바로 받기」</b>를 누르면 파일이 바로 받아집니다(공식 주소 download.anydesk.com).</li>' +
      '<li>받은 <b>AnyDesk.exe를 더블클릭</b>합니다. 브라우저 아래(또는 오른쪽 위) 받은 파일 목록이나 「다운로드」 폴더에 있습니다.</li>' +
      '<li><b>설치하지 않아도 바로 열립니다.</b> 「설치」 버튼은 누르지 않아도 됩니다. 「이 앱이 디바이스를 변경하도록 허용하시겠어요?」가 나오면 「예」.</li></ol></div>' +
      '<p class="note">받기가 안 되면 「애니데스크 공식 다운로드 페이지」에서 받으세요. 회사 PC 보안 프로그램이 막으면 아래 「이럴 땐 이렇게」를 보세요.</p>';
    if (os === 'mac') return '<p class="note">받은 파일을 열어 AnyDesk를 「응용 프로그램」으로 끌어 넣고 실행합니다. 처음에 <b>시스템 설정 › 개인정보 보호 및 보안</b>에서 「화면 기록」과 「손쉬운 사용」을 AnyDesk에 허용해야 관리자가 화면을 볼 수 있습니다.</p>';
    if (os === 'and') return '<p class="note">설치 뒤 처음 열면 <b>「AnyDesk 플러그인을 설치하라」</b>는 안내가 나옵니다. 설치하고 「접근성」에서 AnyDesk를 켜 주세요. 그래야 관리자가 대신 눌러 줄 수 있습니다.</p>';
    return '<p class="note">설치 뒤 처음 열 때 알림·화면 녹화 허용을 물으면 「허용」을 누르세요. 아이폰은 관리자가 화면을 <b>보기만</b> 할 수 있습니다.</p>';
  }
  function stHtml() {
    var r = S.rs; if (!r) return '<div id="rsSt"></div>';
    var st = ST[r.st] || ST.wait;
    return '<div id="rsSt" class="panel rs-st ' + esc(r.st) + '"><b>내 요청</b> <span class="pill ' + st[1] + '">' + st[0] + '</span> <span class="note">' + when(r.at) + ' 보냄 · 주소 ' + esc(fmtAd(r.ad)) + '</span>' +
      (r.an ? '<p style="margin:8px 0 0"><b>관리자:</b> ' + esc(r.an) + '</p>' : (r.st === 'wait' ? '<p class="note" style="margin:6px 0 0">관리자가 확인하면 여기 표시됩니다. 애니데스크 창은 켜 둔 채로 기다려 주세요.</p>' : '')) +
      '<div class="rs-acts"><button class="btn sm ghost" type="button" id="rsRe">새로 보기</button><button class="btn sm ghost" type="button" id="rsCancel">' + (r.st === 'done' ? '기록 지우기' : '요청 취소') + '</button></div></div>';
  }
  function fcRefreshSt() { var o = document.getElementById('rsSt'); if (!o) return; var d = document.createElement('div'); d.innerHTML = stHtml(); o.parentNode.replaceChild(d.firstChild, o); bindSt(); }
  function fcRender() { var r = document.getElementById('rsRoot'); if (!r) return; var host = r.parentNode; var keep = { ad: val('rsAd'), msg: val('rsMsg'), ph: val('rsPh') }; host.innerHTML = fcHtml(C); setv('rsAd', keep.ad); setv('rsMsg', keep.msg); setv('rsPh', keep.ph); bindFc(host, C); }
  function val(id) { var e = document.getElementById(id); return e ? e.value : ''; }
  function setv(id, v) { var e = document.getElementById(id); if (e && v) e.value = v; }
  async function fcLoad() {
    if (!C.api || !C.tok || !C.tok()) return;
    try { var j = await C.api({ op: 'rsmine', token: C.tok() }); S.rs = j.rs || null; S.old = false; } catch (e) { if (oldSrv(e)) S.old = true; }
    S.loaded = true; fcRefreshSt();
  }
  function msgText() {
    var me = (C.me && C.me()) || {}, ad = normAd(val('rsAd')) || val('rsAd').trim();
    return '[한보금on 원격 지원 요청]\n사번: ' + (me.id || '') + (me.name ? ' ' + me.name : '') + '\n애니데스크 주소: ' + (fmtAd(ad) || '(아직 안 넣음)') + '\n기기: ' + DL[S.os].t +
      (S.tp ? '\n도움 필요: ' + S.tp : '') + (val('rsMsg').trim() ? '\n내용: ' + val('rsMsg').trim() : '') + (val('rsPh').trim() ? '\n연락처: ' + val('rsPh').trim() : '');
  }
  async function fcSend() {
    var ad = normAd(val('rsAd'));
    if (!ad) { S.err = '애니데스크 주소(숫자 9~10자리)를 넣어 주세요.'; fcRender(); var e = document.getElementById('rsAd'); if (e) e.focus(); return; }
    if (!C.tok || !C.tok()) { S.err = '로그인 뒤에 보낼 수 있습니다. 「카톡으로 보낼 글 복사」를 써 주세요.'; fcRender(); return; }
    S.busy = true; S.err = ''; fcRender();
    try {
      var j = await C.api({ op: 'rsreq', token: C.tok(), ad: ad, tp: S.tp, msg: val('rsMsg'), ph: val('rsPh'), dv: /and|ios/.test(S.os) ? 'phone' : 'pc', os: S.os, v: C.ver || '' });
      S.rs = j.rs; S.old = false; toast('관리자에게 보냈습니다. 애니데스크 창을 켜 두세요.');
    } catch (e) { if (oldSrv(e)) { S.old = true; S.err = ''; } else S.err = String(e); }
    S.busy = false; fcRender(); poll();
  }
  function poll() {
    clearTimeout(S.timer);
    S.timer = setTimeout(function () { if (!document.getElementById('rsRoot')) return; if (S.rs && S.rs.st !== 'done' && !document.hidden) fcLoad().then(poll); else poll(); }, 20000);
  }
  function bindSt() {
    var re = document.getElementById('rsRe'), cc = document.getElementById('rsCancel');
    if (re) re.onclick = fcLoad;
    if (cc) cc.onclick = async function () { cc.disabled = true; try { await C.api({ op: 'rscancel', token: C.tok() }); S.rs = null; toast('요청을 지웠습니다.'); } catch (e) { toast(String(e)); } fcRefreshSt(); };
  }
  function bindFc(root, ctx) {
    C = ctx || C; root = root || document;
    root.querySelectorAll('[data-rsos]').forEach(function (b) { b.onclick = function () { S.os = b.getAttribute('data-rsos'); fcRender(); }; });
    root.querySelectorAll('[data-rstp]').forEach(function (b) { b.onclick = function () { var t = b.getAttribute('data-rstp'), a = S.tp ? S.tp.split(',') : [], i = a.indexOf(t); if (i >= 0) a.splice(i, 1); else a.push(t); S.tp = a.join(','); b.classList.toggle('on', i < 0); }; });
    var ad = document.getElementById('rsAd'); if (ad) ad.onblur = function () { var n = normAd(ad.value); if (n) ad.value = fmtAd(n); };
    var sd = document.getElementById('rsSend'); if (sd) sd.onclick = fcSend;
    var cp = document.getElementById('rsCopy'); if (cp) cp.onclick = function () { copy(msgText(), '복사했습니다. 카톡·문자에 붙여 넣어 관리자에게 보내 주세요.'); };
    bindSt();
    if (!S.loaded) fcLoad(); poll();
  }

  /* ---------- 관리자 ---------- */
  function adminHtml(ctx) {
    C = ctx || C;
    var h = CSS + '<div class="panel form" id="rsAdm"><h3>원격 지원 요청 <span class="pill new">애니데스크</span></h3>' +
      '<p class="note">FC가 포털 「원격 지원 요청」에서 보낸 애니데스크 주소가 여기 모입니다. 요청은 3일 뒤 저절로 지워집니다. 이 화면을 열어 두면 1분마다 새로 봅니다.</p>' +
      '<p class="note rs-warn" style="padding:8px 12px"><b>접속 전 확인(사칭 방지)</b> ① 요청한 FC에게 먼저 전화해 본인 확인 ② FC 화면의 「수락」은 FC가 직접 누르게 하기(무인 접속 쓰지 않기) ③ 고객 화면을 닫아 달라고 안내 ④ 끝나면 「끝남」으로 바꾸기</p>' +
      '<div class="rs-acts"><button class="btn" type="button" id="rsaLoad"' + (A.busy ? ' disabled' : '') + '>' + (A.busy ? '불러오는 중…' : '새로 불러오기') + '</button>' +
      '<a class="btn ghost" target="_blank" rel="noopener" href="https://anydesk.com/ko/downloads/windows">관리자 PC용 애니데스크 받기</a>' +
      (A.at ? '<span class="note" style="align-self:center">' + when(A.at) + ' 기준</span>' : '') + '</div>';
    if (A.err) h += '<p class="note">' + (oldSrv(A.err) ? '<span class="pill warn">계정 서버 v10 필요</span> 지금 계정 서버는 원격 지원 요청을 받지 못합니다. 클라우드플레어 kif-auth 코드를 새 worker.js(v10)로 바꾸면 그때부터 요청이 모입니다. 그 전에는 FC가 카톡으로 보내는 글을 받게 됩니다.' : esc(A.err)) + '</p>';
    var L = A.list || [];
    if (A.list) {
      var w = L.filter(function (x) { return x.st === 'wait'; }).length;
      h += '<p class="note">기다리는 요청 <b>' + w + '</b>건 · 전체 ' + L.length + '건</p>';
      h += L.length ? '<div class="tbl rs-tbl"><table><thead><tr><th>상태</th><th>보낸 시각</th><th>사번 · 이름 · 소속</th><th>애니데스크 주소</th><th>기기</th><th>도움 필요 · 내용</th><th>연락처</th><th>FC에게 보일 답 · 처리</th></tr></thead><tbody>' +
        L.map(function (x) {
          var st = ST[x.st] || ST.wait, os = DL[x.os] ? DL[x.os].t : (x.dv === 'phone' ? '휴대폰' : 'PC'), num = /^\d+$/.test(x.ad);
          return '<tr' + (x.st === 'wait' ? ' style="background:var(--warn-soft)"' : '') + '><td><span class="pill ' + st[1] + '">' + st[0] + '</span>' + (x.n > 1 ? '<br><span class="note">' + x.n + '번째</span>' : '') + '</td>' +
            '<td>' + when(x.at) + '</td><td>' + esc(x.id) + (x.nm ? ' <b>' + esc(x.nm) + '</b>' : '') + '<br><span class="note">' + esc([x.br, x.bo].filter(Boolean).join(' ')) + '</span></td>' +
            '<td><span class="rs-ad">' + esc(fmtAd(x.ad)) + '</span><div class="rs-acts">' + (num ? '<a class="btn sm" href="anydesk:' + esc(x.ad) + '" data-rsgo="' + esc(x.id) + '">애니데스크로 연결</a>' : '') +
            '<button class="btn sm ghost" type="button" data-rscp="' + esc(x.ad) + '">주소 복사</button></div></td>' +
            '<td>' + esc(os) + (x.os === 'ios' ? '<br><span class="note">보기만 가능</span>' : '') + (x.v ? '<br><span class="note">' + esc(x.v) + '</span>' : '') + '</td>' +
            '<td>' + esc(x.tp || '') + (x.msg ? '<br>' + esc(x.msg) : '') + '</td><td>' + (x.ph ? '<a href="tel:' + esc(x.ph) + '">' + esc(x.ph) + '</a>' : '-') + '</td>' +
            '<td><input class="in" style="min-width:160px;padding:6px 8px" maxlength="80" data-rsan="' + esc(x.id) + '" placeholder="예: 5분 뒤 접속합니다" value="' + esc(x.an || '') + '">' +
            '<div class="rs-acts"><button class="btn sm ghost" type="button" data-rsset="' + esc(x.id) + ':doing">접속 중</button><button class="btn sm ghost" type="button" data-rsset="' + esc(x.id) + ':done">끝남</button>' +
            '<button class="btn sm ghost" type="button" data-rsset="' + esc(x.id) + ':">답 보내기</button><button class="btn sm ghost" type="button" data-rsdel="' + esc(x.id) + '">지우기</button></div></td></tr>';
        }).join('') + '</tbody></table></div>' : '<p class="note">지금 들어온 요청이 없습니다.</p>';
    }
    h += '<details style="margin-top:12px"><summary><b>관리자 접속 순서</b> (처음 한 번 읽어 보세요)</summary><ol class="rs-tip">' +
      '<li>관리자 PC에 애니데스크를 설치해 둡니다(위 「관리자 PC용 애니데스크 받기」).</li>' +
      '<li>요청이 오면 「애니데스크로 연결」을 누릅니다. 애니데스크가 열리며 FC 주소로 연결을 요청합니다. 안 열리면 「주소 복사」 → 애니데스크 맨 위 「원격 주소」 칸에 붙여 넣고 「연결」.</li>' +
      '<li>「접속 중」을 눌러 두면 FC 화면에 「관리자가 접속 중」으로 보입니다. 답 칸에 한 줄을 적어 「답 보내기」를 누르면 FC 화면에 보입니다.</li>' +
      '<li>FC가 「수락」을 누르면 FC 화면이 보입니다. 아이폰은 보기만 되고, 안드로이드는 FC가 플러그인·접근성을 허용해야 대신 누를 수 있습니다.</li>' +
      '<li>끝나면 애니데스크에서 연결을 끊고 「끝남」을 누릅니다. 필요 없으면 「지우기」.</li></ol>' +
      '<p class="note"><b>라이선스 주의:</b> 애니데스크 무료판은 개인용입니다. 회사 업무로 원격 지원을 계속하면 「상업적 사용 감지」로 연결이 제한될 수 있으니, 관리자(접속하는 쪽) PC에 유료 라이선스를 두는 것을 권합니다. FC 쪽은 무료 프로그램으로 받기만 하면 됩니다.</p></details>' +
      '<div class="rs-ver">원격 지원 ' + VER + '</div></div>';
    return h;
  }
  function admRender() { var o = document.getElementById('rsAdm'); if (!o) return; var d = document.createElement('div'); d.innerHTML = adminHtml(C); o.parentNode.replaceChild(d.querySelector('#rsAdm'), o); bindAdmin(null, C); }
  async function admLoad() {
    if (!C.api) return; A.busy = true; A.err = ''; admRender();
    try { var j = await C.api({ op: 'rslist', token: C.tok() }); A.list = j.list || []; A.at = Date.now(); } catch (e) { A.err = String(e); }
    A.busy = false; admRender(); strip();
  }
  async function admSet(id, st, an) {
    try { var b = { op: 'rsset', token: C.tok(), id: id }; if (st) b.st = st; if (an !== null) b.an = an; await C.api(b); toast(st === 'done' ? '끝남으로 바꿨습니다.' : st === 'doing' ? '「관리자가 접속 중」으로 FC 화면에 보입니다.' : 'FC 화면에 답을 보였습니다.'); }
    catch (e) { toast(String(e)); }
    admLoad();
  }
  function admPoll() { clearTimeout(A.timer); A.timer = setTimeout(function () { if (!document.getElementById('rsAdm')) return; var s = document.getElementById('rsAdm').closest('[hidden]'); if (!document.hidden && !s && !A.busy && !(document.activeElement && document.activeElement.hasAttribute && document.activeElement.hasAttribute('data-rsan'))) admLoad(); admPoll(); }, 60000); } /* v1.2: 30초 → 1분(계정 서버 무료 사용량 아끼기) */
  function bindAdmin(root, ctx) {
    C = ctx || C; var box = document.getElementById('rsAdm'); if (!box) return;
    var l = document.getElementById('rsaLoad'); if (l) l.onclick = admLoad;
    box.querySelectorAll('[data-rscp]').forEach(function (b) { b.onclick = function () { copy(b.getAttribute('data-rscp').replace(/\s/g, ''), '주소를 복사했습니다. 애니데스크 「원격 주소」 칸에 붙여 넣으세요.'); }; });
    box.querySelectorAll('[data-rsgo]').forEach(function (b) { b.addEventListener('click', function () { var id = b.getAttribute('data-rsgo'), x = (A.list || []).filter(function (y) { return y.id === id; })[0]; if (x && x.st === 'wait') setTimeout(function () { admSet(id, 'doing', null); }, 400); }); });
    box.querySelectorAll('[data-rsset]').forEach(function (b) { b.onclick = function () { var p = b.getAttribute('data-rsset').split(':'), inp = box.querySelector('[data-rsan="' + p[0] + '"]'); b.disabled = true; admSet(p[0], p[1] || '', inp ? inp.value : null); }; });
    box.querySelectorAll('[data-rsdel]').forEach(function (b) { b.onclick = async function () { b.disabled = true; try { await C.api({ op: 'rsdel', token: C.tok(), id: b.getAttribute('data-rsdel') }); } catch (e) { toast(String(e)); } admLoad(); }; });
    if (!A.list && !A.busy && !A.err) admLoad();
    admPoll();
  }
  /* 관리자 홈: 기다리는 요청이 있으면 띠를 보여 준다(1분에 한 번만 서버에 묻기) */
  var lastPing = 0;
  function strip() {
    var el = document.getElementById('rsStrip'); if (!el) return;
    var w = (A.list || []).filter(function (x) { return x.st === 'wait'; });
    el.innerHTML = w.length ? '<button class="hm-strip" type="button" data-admgo="admin:remote"><b>원격 지원 요청</b><span>기다리는 FC ' + w.length + '명 · ' + esc(w.map(function (x) { return x.nm || x.id; }).slice(0, 3).join(', ')) + '</span><em>열기 ›</em></button>' : '';
  }
  async function homeStrip(ctx) {
    C = ctx || C; if (!document.getElementById('rsStrip')) return;
    if (Date.now() - lastPing > 60000) { lastPing = Date.now(); try { var j = await C.api({ op: 'rslist', token: C.tok() }); A.list = j.list || []; A.at = Date.now(); } catch (e) { return; } }
    strip();
  }

  window.KIFRS = { ver: VER, fcHtml: fcHtml, bindFc: bindFc, adminHtml: adminHtml, bindAdmin: bindAdmin, homeStrip: homeStrip };
})();
