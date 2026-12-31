/*
 * 한보금on 활동지원 — 계정 서버 (Cloudflare Worker)
 *
 * 하는 일: 로그인 확인, 계정 신청·승인, 비밀번호 변경, 비밀번호 분실 시 초기화 요청.
 * 보관하는 것: 아이디(=회사 사번), 신청 때 적은 이름, 비밀번호(되돌릴 수 없는 형태로만), 권한(FC/관리자), 상태(승인 대기/사용/정지).
 *   고객 자료는 이 서버에 없습니다. 고객 자료는 각자의 기기·개인 클라우드에 저장합니다.
 *
 * 계정 상태 즉시 반영 v12 (2026-12-31): 로그인 증표가 있어도 계정이 정지·삭제되었거나 회사 명단(위촉 코드)에서 빠졌으면
 *   자료 받기(/d/)·약관 중계(/yk)·모든 기능에서 바로 막는다(예전에는 로그인 때와 '확인'때만 봤음).
 *   증표 시간을 12시간 → 6시간으로 줄이고, 포털을 쓰는 동안은 op 'renew'로 새 증표를 받는다(그때도 상태 확인).
 *   기본 허용 주소에서 시험용 localhost를 뺐다(시험할 때는 ALLOWED_ORIGINS에 직접 넣기).
 * 원격 지원 크롬 원격 데스크톱 (v11, 2026-12-29): rsreq가 크롬 원격 데스크톱 12자리 코드(tl:'crd')도 받는다. 애니데스크 요청은 그대로.
 * 원격 지원 요청 (v10, 2026-12-28): FC가 보낸 애니데스크 주소·문제 종류를 3일 동안 보관(rsreq·rsmine·rscancel, 관리자 rslist·rsset·rsdel).
 *
 * 직원 확인 (v3, 2026-11-24): 회사 명단(비공개 저장소 admin/fc-roster.json — 사번·이름·지사·지점만)과
 *   「사번 + 이름」이 맞아야 관리자 승인·직접 발급·승인 대기 계정의 비밀번호 발급이 됩니다.
 *   명단은 관리자에게만 보입니다(로그인·신청 화면에는 이름을 보여 주지 않음).
 *   FC 계정은 아이디(사번)가 명단에 없으면 로그인도 막습니다(관리자 계정은 예외).
 * 비밀번호 원문은 서버로 오지 않습니다. 포털이 폰·PC에서 먼저 풀 수 없는 값(PBKDF2)으로 바꿔 보내고,
 *   서버는 그 값을 한 번 더 섞어(SHA-256 + 계정마다 다른 소금값) 저장합니다.
 *
 * Cloudflare 설정 (Settings → Bindings / Variables and Secrets)
 *   ACCOUNTS        KV 연결(필수)   계정 목록을 넣어 두는 저장 공간
 *   SECRET          Secret(필수)    아무 긴 글자 40자 이상 — 로그인 증표 서명용, 남에게 알려 주지 않음
 *   ADMIN_ID        Text(필수)      처음 관리자 아이디. 이 아이디로 「계정 신청」하면 바로 관리자가 됨
 *   ALLOWED_ORIGINS Text(선택)      쉼표로 구분. 기본: 포털 주소(https://bluewind1124-ui.github.io)
 *   DATA_REPO       Text(자료 잠금)  자료가 든 비공개 저장소. 예: bluewind1124-ui/kif-data
 *   DATA_TOKEN      Secret(자료 잠금) 그 저장소를 「읽기만」 할 수 있는 GitHub 키
 *
 * 비밀번호 초기화 요청 v6 (2026-12-09): 계정이 아직 없거나(신청 안 함) 승인 대기 중인 사번이 「비밀번호 찾기」를 눌러도
 *   회사 명단에 있는 사번이면 요청을 따로(KV 'reqs') 남겨 관리자 화면에 「계정 없음 · 승인 대기」로 보여 준다.
 *   (예전에는 계정이 있는 사람 요청만 남아, 계정이 없는 FC의 요청은 아무 데도 안 보였음)
 * 어느 기기에서나 같은 로그인 v6 (2026-12-09): 계정은 기기와 묶이지 않는다(아이디·비밀번호만 확인).
 *   휴대폰 자판이 한글로 켜진 채 비밀번호를 치거나 카톡에서 복사한 비밀번호에 빈칸이 붙는 경우를 위해,
 *   포털이 「영문으로 바꾼 값·빈칸 뺀 값」을 함께(phs, 최대 3개) 보내면 그중 하나가 맞아도 로그인되고 실패는 1번으로만 센다.
 *   관리자 목록에 최근 로그인 실패(lf)·실패 횟수(fail)·잠김(lock)을 보여 준다.
 * 약관 공시실 중계 v7 (2026-12-09): 포털 「약관 분석 › 공시실 약관 찾기」에서 고른 약관 PDF를
 *   보험사 공시실에서 대신 받아 포털에 넘겨 준다(브라우저는 다른 사이트 파일을 직접 못 읽음).
 *   로그인한 사람만, 보험사 주소(YK_HOSTS)만, PDF만, 40MB까지. 받은 파일은 저장하지 않는다.
 *
 * AI보장분석 사용 기록 v8 (2026-12-14): 포털이 FC가 보장분석 자료를 읽힐 때마다 「누가·언제·어떤 AI·모델·자료 몇 건 성공/실패·
 *   오류 종류」만 보내면(op 'ailog') 하루 단위로 남기고, 관리자가 「사용 기록」 화면에서 본다(op 'ailogs').
 *   고객 이름·생년월일·계약 내용·파일 이름·API 키는 받지도 남기지도 않는다. 40일 지나면 저절로 지워진다.
 *   저장: KV 키 'al:<한국 날짜>:<시각>:<임의값>'마다 한 건, 내용은 키의 메타데이터(1KB 이하)에 넣어 목록 한 번으로 읽는다.
 * 포털 활용도 v9 (2026-12-16): 포털이 FC마다 「이번 달 화면을 켜 놓고 쓴 시간·접속한 날·메뉴별 사용 시간과 연 횟수」를
 *   기기 안에 모았다가 몇 시간에 한 번만 보내면(op 'use') 'us:<월>:<사번>:<기기>' 키 하나에 덮어쓴다(같은 값을 여러 번 보내도 두 번 세지 않음).
 *   관리자는 「FC 활용도(월별)」 화면에서 월·지사별로 본다(op 'usage'). 고객 정보·입력 내용은 받지 않는다. 400일 지나면 저절로 지워진다.
 *   무료 KV 쓰기 한도(하루 1,000번)를 아끼려고 기기마다 2시간에 한 번 이하로만 쓴다.
 * 자료 내주기 (v2, 2026-11-13): GET /d/<경로>?t=<로그인 증표>
 *   로그인 증표가 맞을 때만 비공개 저장소에서 파일을 꺼내 준다. 로그인 안 한 사람은 401.
 *   내줄 수 있는 경로: content.json, files/, news/, refs/, classic/data/, classic/base/, classic/cmp_, uw/
 */
const DEFAULT_ORIGINS = 'https://bluewind1124-ui.github.io'; /* v12: 시험용 localhost는 기본에서 뺌 */
const TOKEN_HOURS = 6; /* v12: 12시간 → 6시간. 포털을 쓰는 동안은 renew로 이어 감 */
const MAX_FAIL = 10, LOCK_MIN = 10;
const ID_RE = /^[a-z0-9._-]{3,30}$/;
const ROSTER_PATH = 'admin/fc-roster.json';
const NM_RE = /^[가-힣a-zA-Z ]{2,20}$/;
const SABUN_RE = /^\d{6,7}$/; // 회사 사번 형식: 숫자 6~7자리(예전 사번 6자리, 요즘 7자리)
const ORG_RE = /^[가-힣a-zA-Z0-9 ·()&.-]{1,30}$/;
const core = (n) => String(n || '').replace(/[0-9\s]/g, ''); // 동명이인 구분 숫자(이종숙1)·띄어쓰기는 빼고 비교

/* 회사 명단에 있거나, 사번 형식이 맞고 관리자가 예외 승인한 계정만 들어올 수 있다 */
const rosterOk = (R, r) => !!(R.map[r.id] || (r.ex && SABUN_RE.test(r.id)));

/* 회사 명단: 비공개 저장소에서 읽고 1분 동안 기억한다. 읽지 못하면 null */
let ROSTER = null, ROSTER_AT = 0;
async function loadRoster(env) {
  if (ROSTER && Date.now() - ROSTER_AT < 60e3) return ROSTER;
  if (!env.DATA_REPO || !env.DATA_TOKEN) return null;
  try {
    const r = await fetch('https://api.github.com/repos/' + env.DATA_REPO + '/contents/' + ROSTER_PATH + '?ref=' + encodeURIComponent(env.DATA_BRANCH || 'main'),
      { headers: { 'Authorization': 'Bearer ' + env.DATA_TOKEN, 'Accept': 'application/vnd.github.raw', 'User-Agent': 'kif-auth', 'X-GitHub-Api-Version': '2022-11-28' } });
    if (!r.ok) return null;
    const j = await r.json(), map = {};
    (j.list || []).forEach((x) => { if (x && x[0]) map[String(x[0]).trim().toLowerCase()] = { nm: x[1] || '', br: x[2] || '', bo: x[3] || '' }; });
    ROSTER = { map, updated: j.updated || '', count: Object.keys(map).length }; ROSTER_AT = Date.now();
    return ROSTER;
  } catch (e) { return null; }
}
/* 계정 하나를 명단과 맞춰 본다: ok(사번·이름 일치) · diff(사번은 있으나 이름 다름) · none(명단에 없는 사번) · noname(신청 이름 없음) */
function rosterCheck(R, r) {
  const fmt = SABUN_RE.test(r.id);
  if (!R) return { st: 'unknown', fmt };
  const e = R.map[r.id];
  if (!e) return r.ex && fmt ? { st: 'ex', nm: r.nm || '', br: r.ex.org || '', bo: '', fmt } : { st: fmt ? 'none' : 'badfmt', fmt };
  const o = { nm: e.nm, br: e.br, bo: e.bo, fmt };
  if (!r.nm) o.st = 'noname'; else o.st = core(r.nm) === core(e.nm) ? 'ok' : 'diff';
  return o;
}
const WHY = { none: '회사 명단에 없는 사번입니다(본사 직원 등은 「예외 승인」을 쓰세요)', badfmt: '사번 형식(숫자 6~7자리)이 아닌 아이디입니다', diff: '신청한 이름이 회사 명단의 이름과 다릅니다', noname: '신청한 이름이 없습니다(이름을 넣어 다시 신청해야 합니다)', unknown: '회사 명단을 읽지 못했습니다(관리자 화면에서 명단을 올렸는지 확인)' };

const DATA_OK = /^(content\.json$|files\/|news\/|refs\/|classic\/data\/|classic\/base\/|classic\/cmp_[^/]+\.html?$|uw\/[^/]+\.json$)/;
const MIME = { pdf: 'application/pdf', json: 'application/json; charset=utf-8', html: 'text/html; charset=utf-8', htm: 'text/html; charset=utf-8',
  jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', gif: 'image/gif', webp: 'image/webp', svg: 'image/svg+xml', mp4: 'video/mp4', mp3: 'audio/mpeg',
  txt: 'text/plain; charset=utf-8', csv: 'text/csv; charset=utf-8', js: 'text/javascript; charset=utf-8',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', xls: 'application/vnd.ms-excel',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation', ppt: 'application/vnd.ms-powerpoint',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', hwp: 'application/x-hwp', zip: 'application/zip' };

/* 로그인한 사람에게만 비공개 저장소의 파일을 내준다.
   content.json은 늘 새로 받고, 나머지 파일(이름에 임의 글자가 붙어 바뀌지 않음)은 5분 동안 클라우드플레어에 잠시 보관해 GitHub 요청을 줄인다. */
async function serveData(req, env, url, cors) {
  const deny = (st, msg) => new Response(JSON.stringify({ ok: false, error: msg }), { status: st, headers: { ...cors, 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
  if (!env.DATA_REPO || !env.DATA_TOKEN) return deny(500, '자료 저장소 설정(DATA_REPO · DATA_TOKEN)이 끝나지 않았습니다.');
  let path;
  try { path = decodeURIComponent(url.pathname.slice(3)); } catch (e) { return deny(400, '주소 형식이 잘못되었습니다.'); }
  if (!path || path.includes('..') || path.includes('\\') || !DATA_OK.test(path)) return deny(404, '없는 자료입니다.');
  const auth = req.headers.get('Authorization') || '';
  const t = url.searchParams.get('t') || (auth.startsWith('Bearer ') ? auth.slice(7) : '');
  const tk = await readToken(env, t);
  if (!tk) return deny(401, '로그인이 필요합니다. 포털에 다시 로그인하세요.');
  if (env.ACCOUNTS) { const a = await accountOk(env, await usersCached(env), tk); if (!a.ok) return deny(401, a.why); } /* v12: 정지·삭제·명단 제외 계정 막기 */
  const fresh = path === 'content.json' || /\.json$/.test(path);
  const key = new Request('https://kif-data.cache/' + encodeURI(path));
  const cache = caches.default;
  const range = req.headers.get('Range');
  let res = (!fresh && !range) ? await cache.match(key) : null;
  if (!res) {
    const gh = 'https://api.github.com/repos/' + env.DATA_REPO + '/contents/' + path.split('/').map(encodeURIComponent).join('/') + '?ref=' + encodeURIComponent(env.DATA_BRANCH || 'main');
    const h = { 'Authorization': 'Bearer ' + env.DATA_TOKEN, 'Accept': 'application/vnd.github.raw', 'User-Agent': 'kif-auth', 'X-GitHub-Api-Version': '2022-11-28' };
    if (range) h['Range'] = range;
    const r = await fetch(gh, { headers: h });
    if (r.status === 404) return deny(404, '없는 자료입니다.');
    if (!r.ok && r.status !== 206) return deny(502, '자료 저장소에서 파일을 받지 못했습니다(' + r.status + ').');
    const ext = (path.match(/\.([a-z0-9]+)$/i) || ['', ''])[1].toLowerCase();
    const hd = new Headers();
    hd.set('content-type', MIME[ext] || 'application/octet-stream');
    for (const k of ['content-length', 'content-range', 'etag', 'accept-ranges']) { const v = r.headers.get(k); if (v) hd.set(k, v); }
    hd.set('cache-control', fresh ? 'no-store' : 'public, max-age=300');
    res = new Response(r.body, { status: r.status, headers: hd });
    if (!fresh && !range && r.status === 200) await cache.put(key, res.clone());
  }
  const o = new Headers(res.headers);
  for (const k in cors) o.set(k, cors[k]);
  o.set('cache-control', fresh ? 'no-store' : 'private, max-age=300'); /* 브라우저에만 잠시, 중간 서버에는 남기지 않음 */
  o.set('x-content-type-options', 'nosniff');
  if (url.searchParams.get('dl')) o.set('content-disposition', "attachment; filename*=UTF-8''" + encodeURIComponent(path.split('/').pop()));
  return new Response(req.method === 'HEAD' ? null : res.body, { status: res.status, headers: o });
}

/* ---- 약관 공시실 중계 (v7) ---- */
const YK_HOSTS = ['samsunglife.com', 'hanwhalife.com', 'kyobo.com', 'kyobo.co.kr', 'shinhanlife.co.kr', 'nhlife.co.kr', 'kblife.co.kr', 'miraeasset.com',
  'myangel.co.kr', 'heungkuklife.co.kr', 'abllife.co.kr', 'idblife.com', 'metlife.co.kr', 'lina.co.kr', 'aia.co.kr', 'hanalife.co.kr', 'kdblife.co.kr',
  'fubonhyundai.com', 'chubblife.co.kr', 'cardif.co.kr', 'lifeplanet.co.kr', 'ibki.co.kr', 'samsungfire.com', 'hi.co.kr', 'idbins.com', 'kbinsure.co.kr',
  'meritzfire.com', 'hwgeneralins.com', 'lotteins.co.kr', 'heungkukfire.co.kr', 'nhfire.co.kr', 'hanainsure.co.kr', 'axa.co.kr', 'carrotins.com',
  'chubb.com', 'aig.co.kr', 'kumholife.co.kr', 'insure.or.kr', 'knia.or.kr'];
const ykHostOk = (h) => YK_HOSTS.some(d => h === d || h.endsWith('.' + d));
async function serveYakgwan(req, env, url, cors) {
  const deny = (st, msg) => new Response(JSON.stringify({ ok: false, error: msg }), { status: st, headers: { ...cors, 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
  const auth = req.headers.get('Authorization') || '';
  const tk = await readToken(env, url.searchParams.get('t') || (auth.startsWith('Bearer ') ? auth.slice(7) : ''));
  if (!tk) return deny(401, '로그인이 필요합니다. 포털에 다시 로그인하세요.');
  if (env.ACCOUNTS) { const a = await accountOk(env, await usersCached(env), tk); if (!a.ok) return deny(401, a.why); } /* v12 */
  let u;
  try { u = new URL(url.searchParams.get('u') || ''); } catch (e) { return deny(400, '약관 주소가 잘못되었습니다.'); }
  if (!/^https?:$/.test(u.protocol) || !ykHostOk(u.hostname)) return deny(403, '보험사 공시실 주소만 받을 수 있습니다.');
  const h = { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36',
    'Accept': 'application/pdf,application/octet-stream,*/*', 'Accept-Language': 'ko-KR,ko;q=0.9', 'Referer': url.searchParams.get('ref') || (u.origin + '/') };
  let body, method = 'GET';
  const post = url.searchParams.get('post'); /* POST로만 내려받는 공시실: post=폼값(a=1&b=2) */
  if (post != null) { method = 'POST'; body = post; h['Content-Type'] = 'application/x-www-form-urlencoded'; }
  let r;
  try { r = await fetch(u.href, { method, headers: h, body, redirect: 'follow' }); }
  catch (e) { return deny(502, '보험사 공시실에 접속하지 못했습니다.'); }
  try { if (r.url && !ykHostOk(new URL(r.url).hostname)) return deny(403, '보험사 공시실이 다른 사이트로 보냈습니다. 공시실에서 직접 내려받아 올려 주세요.'); } catch (e) { }
  if (!r.ok) return deny(502, '보험사 공시실이 파일을 주지 않았습니다(' + r.status + '). 공시실에서 직접 내려받아 올려 주세요.');
  const len = +(r.headers.get('content-length') || 0);
  if (len > 40 * 1024 * 1024) return deny(413, '파일이 너무 큽니다(40MB 초과). 공시실에서 직접 내려받아 올려 주세요.');
  /* 받는 내용이 PDF인지 앞 글자(%PDF)로 확인한다(회사마다 content-type을 html로 잘못 보내는 곳이 있음) */
  const rd = r.body.getReader();
  let first = new Uint8Array(0);
  while (first.length < 8) { const c = await rd.read(); if (c.done) break; const m = new Uint8Array(first.length + c.value.length); m.set(first); m.set(c.value, first.length); first = m; }
  const head = String.fromCharCode(...first.slice(0, 1024));
  if (head.indexOf('%PDF') < 0) { try { rd.cancel(); } catch (e) { } return deny(502, '보험사 공시실이 PDF 대신 안내 화면을 보냈습니다(자동 접속 차단일 수 있음). 공시실에서 직접 내려받아 올려 주세요.'); }
  const pdf = new ReadableStream({ start(ctl) { ctl.enqueue(first); }, async pull(ctl) { const c = await rd.read(); if (c.done) ctl.close(); else ctl.enqueue(c.value); }, cancel() { try { rd.cancel(); } catch (e) { } } });
  const o = new Headers();
  for (const k in cors) o.set(k, cors[k]);
  o.set('content-type', 'application/pdf');
  if (len) o.set('content-length', String(len));
  o.set('cache-control', 'private, max-age=3600');
  o.set('x-content-type-options', 'nosniff');
  return new Response(pdf, { status: 200, headers: o });
}

const enc = new TextEncoder();
const b64 = (u8) => { let s = ''; u8 = new Uint8Array(u8); for (let i = 0; i < u8.length; i++) s += String.fromCharCode(u8[i]); return btoa(s); };
const unb64 = (s) => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const b64u = (s) => btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = (s) => atob(s.replace(/-/g, '+').replace(/_/g, '/'));
const same = (a, b) => { if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; };

async function mix(salt, ph) { // 저장용: SHA-256(소금값 + 포털이 보낸 값)
  const h = await crypto.subtle.digest('SHA-256', new Uint8Array([...unb64(salt), ...unb64(ph)]));
  return b64(h);
}
async function setPw(rec, ph) { const s = b64(crypto.getRandomValues(new Uint8Array(16))); rec.s = s; rec.h = await mix(s, ph); }
async function checkPw(rec, ph) { return !!rec && !!rec.h && same(await mix(rec.s, ph), rec.h); }

async function hmac(env, msg) {
  const k = await crypto.subtle.importKey('raw', enc.encode(env.SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64u(String.fromCharCode(...new Uint8Array(await crypto.subtle.sign('HMAC', k, enc.encode(msg)))));
}
async function makeToken(env, rec) {
  const p = b64u(JSON.stringify({ id: rec.id, role: rec.role, exp: Date.now() + TOKEN_HOURS * 3600e3 }));
  return p + '.' + await hmac(env, p);
}
async function readToken(env, t) {
  if (typeof t !== 'string' || t.indexOf('.') < 0) return null;
  const [p, sig] = t.split('.');
  if (!same(await hmac(env, p), sig)) return null;
  try { const o = JSON.parse(unb64u(p)); return o.exp > Date.now() ? o : null; } catch (e) { return null; }
}

async function loadUsers(env) { return (await env.ACCOUNTS.get('users', 'json')) || {}; }
async function saveUsers(env, u) { await env.ACCOUNTS.put('users', JSON.stringify(u)); USERS_C = u; USERS_AT = Date.now(); }
/* v12: 자료 받기·약관 중계는 요청이 많아 계정 목록을 30초 동안 기억해 두고 쓴다(정지·명단 삭제는 30초~1분 안에 반영) */
let USERS_C = null, USERS_AT = 0;
async function usersCached(env) { if (USERS_C && Date.now() - USERS_AT < 30e3) return USERS_C; USERS_C = await loadUsers(env); USERS_AT = Date.now(); return USERS_C; }
/* v12: 증표의 주인이 지금도 쓸 수 있는 계정인지 — 있음·사용 중(정지 아님)·FC는 회사 명단(위촉)에 있음(또는 예외 승인).
   명단을 잠시 못 읽으면 막지 않는다(로그인 때와 같은 기준). 돌려주는 값: { ok, rec, why } */
async function accountOk(env, users, tk) {
  const r = tk && users[tk.id];
  if (!r) return { ok: false, why: '계정이 없습니다(삭제됨). 본사에 문의하세요.' };
  if (r.st !== 'on') return { ok: false, why: r.st === 'off' ? '사용이 정지된 계정입니다. 본사에 문의하세요.' : '아직 관리자 승인 전입니다.' };
  if (r.role !== 'admin') { const R = await loadRoster(env); if (R && !rosterOk(R, r)) return { ok: false, why: '회사 명단(위촉)에서 확인되지 않는 아이디(사번)입니다. 본사에 문의하세요.' }; }
  return { ok: true, rec: r };
}
/* 계정이 없는(또는 승인 대기) 사번의 비밀번호 초기화 요청 — v6 */
async function loadReqs(env) { return (await env.ACCOUNTS.get('reqs', 'json')) || {}; }
async function saveReqs(env, q) { await env.ACCOUNTS.put('reqs', JSON.stringify(q)); }
async function dropReq(env, id) { const q = await loadReqs(env); if (q[id]) { delete q[id]; await saveReqs(env, q); } }
/* v8: AI보장분석 사용 기록 — 개인정보 없이 숫자·종류만 */
const kday = (t) => new Date(t + 9 * 3600e3).toISOString().slice(0, 10); // 한국 날짜
const AL_TTL = 40 * 86400;
function cleanEv(e) {
  e = e && typeof e === 'object' ? e : {};
  const str = (v, n) => String(v == null ? '' : v).replace(/[^\w.:/ ()가-힣-]/g, '').slice(0, n);
  const num = (v, mx) => { v = Math.round(Number(v) || 0); return v < 0 ? 0 : v > mx ? mx : v; };
  const o = { k: str(e.k, 12), p: str(e.p, 10), m: str(e.m, 40), f: num(e.f, 999), ok: num(e.ok, 999), bad: num(e.bad, 999), w: num(e.w, 999),
    n: num(e.n, 999), c: num(e.c, 9999), i: num(e.i, 9999), ms: num(e.ms, 36e5), v: str(e.v, 24), dv: str(e.dv, 6) };
  o.e = (Array.isArray(e.e) ? e.e : []).slice(0, 6).map((x) => str(x, 16)).filter(Boolean);
  return o;
}
/* v9: 포털 활용도 — 월별·기기별 한 키. 내용은 메타데이터(1KB 이하)에 넣어 목록 한 번으로 읽는다 */
const US_TTL = 400 * 86400;
/* v10 (2026-12-28): 원격 지원 요청(애니데스크) — FC 한 사람당 한 건만(KV 'rs:<사번>'), 3일 뒤 저절로 지워짐.
   남기는 것: 애니데스크 주소, 연락처(선택), 어떤 문제인지(짧게), 기기 종류, 관리자 답. 고객 정보는 받지 않음 */
const RS_TTL = 3 * 86400, RS_ST = ['wait', 'doing', 'done'];
function rsAd(v, tl) { const t = String(v || '').trim(); const d = t.replace(/[\s-]/g, '');
  if (tl === 'crd') return /^\d{12}$/.test(d) ? d : ''; /* v11: 크롬 원격 데스크톱 코드 */
  if (/^\d{9,10}$/.test(d)) return d; if (/^[a-z0-9._-]{1,30}@[a-z0-9._-]{1,30}$/i.test(t)) return t.toLowerCase(); return ''; }
function rsTxt(v, n) { return String(v || '').replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n); }
const MON_RE = /^\d{4}-(0[1-9]|1[0-2])$/, DEV_RE = /^[a-z0-9]{6,16}$/, MENU_RE = /^[a-z0-9_]{1,16}$/;
const kmon = (t) => kday(t).slice(0, 7);
function cleanUse(b) {
  const num = (v, mx) => { v = Math.round(Number(v) || 0); return v < 0 ? 0 : v > mx ? mx : v; };
  const m = b.m && typeof b.m === 'object' ? b.m : {};
  let L = Object.keys(m).filter((k) => MENU_RE.test(k)).slice(0, 60).map((k) => { const x = Array.isArray(m[k]) ? m[k] : [m[k], 0]; return [k, num(x[0], 2678400), num(x[1], 99999)]; })
    .filter((x) => x[1] || x[2]).sort((a, c) => c[1] - a[1] || c[2] - a[2]);
  const o = { t: num(b.t, 2678400), d: num(b.d, 2147483647), s: num(b.s, 99999), v: String(b.v || '').replace(/[^\w.-]/g, '').slice(0, 20), dv: b.dv === 'phone' ? 'phone' : 'pc', m: '' };
  /* 메타데이터 1KB를 넘지 않게: 작은 메뉴부터 '기타'로 합친다 */
  const pack = (A) => A.map((x) => x.join(':')).join(',');
  for (let n = L.length; n >= 1; n--) {
    const top = L.slice(0, n), rest = L.slice(n);
    if (rest.length) top.push(['etc', rest.reduce((z, x) => z + x[1], 0), rest.reduce((z, x) => z + x[2], 0)]);
    if (JSON.stringify(Object.assign({}, o, { m: pack(top) })).length <= 900 || n === 1) { L = top; break; }
  }
  o.m = pack(L);
  return o;
}
const pub = (r) => ({ id: r.id, nm: r.nm || '', role: r.role, st: r.st, ca: r.ca || 0, la: r.la || 0, rq: r.rq || null, must: !!r.must, ex: r.ex || null, fail: r.fail || 0, lock: r.lock || 0, lf: r.lf || 0 });
const normId = (id) => String(id || '').trim().toLowerCase();
const okPh = (ph) => typeof ph === 'string' && ph.length >= 40 && ph.length <= 100;

export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '';
    const allow = String(env.ALLOWED_ORIGINS || DEFAULT_ORIGINS).split(',').map(s => s.trim()).filter(Boolean);
    const okOrigin = allow.includes('*') || allow.includes(origin);
    const cors = {
      'Access-Control-Allow-Origin': okOrigin ? origin : allow[0],
      'Access-Control-Allow-Methods': 'POST, GET, HEAD, OPTIONS',
      'Access-Control-Allow-Headers': 'content-type',
      'Access-Control-Max-Age': '86400',
      'Vary': 'Origin',
    };
    const out = (status, obj) => new Response(JSON.stringify(obj), { status, headers: { ...cors, 'content-type': 'application/json; charset=utf-8' } });
    const fail = (status, msg) => out(status, { ok: false, error: msg });

    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...cors, 'Access-Control-Allow-Headers': 'content-type, authorization, range' } });
    const url = new URL(req.url);
    if ((req.method === 'GET' || req.method === 'HEAD') && url.pathname.startsWith('/d/')) return serveData(req, env, url, { ...cors, 'Access-Control-Allow-Origin': okOrigin ? origin : '*', 'Access-Control-Expose-Headers': 'content-length, content-range, accept-ranges' });
    if ((req.method === 'GET' || req.method === 'HEAD') && url.pathname === '/yk') return serveYakgwan(req, env, url, { ...cors, 'Access-Control-Allow-Origin': okOrigin ? origin : allow[0], 'Access-Control-Expose-Headers': 'content-length' });
    const ready = !!(env.ACCOUNTS && env.SECRET && String(env.SECRET).length >= 20 && env.ADMIN_ID);
    if (req.method === 'GET') return out(200, { ok: true, service: '한보금on 활동지원 계정 서버', ready, data: !!(env.DATA_REPO && env.DATA_TOKEN), ver: 12, yk: 2, ailog: 1, use: 1, rs: 2, acc: 1, th: TOKEN_HOURS,
      missing: [!env.ACCOUNTS && 'ACCOUNTS(KV 연결)', !(env.SECRET && String(env.SECRET).length >= 20) && 'SECRET(20자 이상)', !env.ADMIN_ID && 'ADMIN_ID'].filter(Boolean) });
    if (req.method !== 'POST') return fail(405, 'POST만 받습니다.');
    if (!okOrigin) return fail(403, '허용되지 않은 사이트에서 온 요청입니다.');
    if (!ready) return fail(500, '계정 서버 설정이 끝나지 않았습니다(ACCOUNTS · SECRET · ADMIN_ID).');

    let b; try { b = await req.json(); } catch (e) { return fail(400, '요청 형식이 잘못되었습니다.'); }
    const op = String(b.op || ''), now = Date.now(), id = normId(b.id);
    const users = await loadUsers(env);

    /* ---- 누구나 ---- */
    if (op === 'signup') {
      if (!ID_RE.test(id)) return fail(400, '아이디는 영문 소문자·숫자 3~30자로 정해 주세요.');
      if (!okPh(b.ph)) return fail(400, '비밀번호 형식이 잘못되었습니다.');
      const nm = String(b.nm || '').trim();
      if (id !== normId(env.ADMIN_ID) && !NM_RE.test(nm)) return fail(400, '이름을 정확히 넣어 주세요(회사에 등록된 이름).');
      if (users[id]) return fail(409, users[id].st === 'pending' ? '이미 신청한 아이디입니다. 관리자 승인을 기다려 주세요.' : '이미 있는 아이디입니다.');
      const isAdmin = id === normId(env.ADMIN_ID);
      const rec = { id, role: isAdmin ? 'admin' : 'fc', st: isAdmin ? 'on' : 'pending', ca: now };
      if (nm) rec.nm = nm;
      await setPw(rec, b.ph); users[id] = rec; await saveUsers(env, users);
      return out(200, { ok: true, st: rec.st });
    }
    if (op === 'login') {
      const r = users[id];
      if (r && r.lock && r.lock > now) return fail(429, '비밀번호를 여러 번 틀려 잠시 잠겼습니다. ' + Math.ceil((r.lock - now) / 60000) + '분 뒤 다시 시도하세요.');
      /* v6: 같은 비밀번호를 다르게 친 경우(한글 자판·앞뒤 빈칸)를 위해 후보 값(phs)도 함께 확인 — 실패는 한 번으로만 센다 */
      const cands = [b.ph].concat(Array.isArray(b.phs) ? b.phs.slice(0, 3) : []).filter(okPh);
      let alt = -1;
      for (let i = 0; i < cands.length; i++) { if (await checkPw(r, cands[i])) { alt = i; break; } }
      if (alt < 0) {
        if (r) { r.fail = (r.fail || 0) + 1; r.lf = now; if (r.fail >= MAX_FAIL) { r.lock = now + LOCK_MIN * 60e3; r.fail = 0; } await saveUsers(env, users); }
        return fail(401, '아이디 또는 비밀번호가 맞지 않습니다.');
      }
      if (r.st === 'pending') return fail(403, '아직 관리자 승인 전입니다. 승인되면 로그인할 수 있습니다.');
      if (r.st === 'off') return fail(403, '사용이 정지된 계정입니다. 본사에 문의하세요.');
      /* FC는 회사 명단에 있는 사번이어야 로그인된다(관리자 계정은 예외). 명단을 잠시 못 읽으면 막지 않음 */
      if (r.role !== 'admin') {
        const R = await loadRoster(env);
        if (R && !rosterOk(R, r)) return fail(403, '회사 명단에서 확인되지 않는 아이디(사번)입니다. 사번으로 다시 신청하거나 본사에 문의하세요.');
      }
      let dirty = false;
      if (r.fail || r.lock || r.lf) { r.fail = 0; r.lock = 0; r.lf = 0; dirty = true; }
      if (!r.la || now - r.la > 20 * 3600e3) { r.la = now; dirty = true; } // 접속 기록은 하루 한 번만 저장(무료 사용량 아끼기)
      if (dirty) await saveUsers(env, users);
      let nm = r.nm || '';
      if (!nm) { const R = await loadRoster(env), e = R && R.map[r.id]; if (e) nm = e.nm; } // 예전 계정은 회사 명단 이름으로 화면에만 표시
      return out(200, { ok: true, token: await makeToken(env, r), id: r.id, nm, role: r.role, must: !!r.must, alt: alt > 0 ? alt : 0, exp: now + TOKEN_HOURS * 3600e3 });
    }
    if (op === 'forgot') {
      const r = users[id];
      if (r && r.st !== 'pending') { if (!(r.rq && now - r.rq.at < 3600e3)) { r.rq = { t: 'reset', at: now }; await saveUsers(env, users); } }
      else if (SABUN_RE.test(id)) { /* v6: 계정이 없거나 승인 대기 — 회사 명단에 있는 사번이면 관리자에게 따로 남긴다 */
        const R = await loadRoster(env);
        if (R && R.map[id]) {
          const q = await loadReqs(env);
          if (!(q[id] && now - q[id].at < 3600e3)) {
            q[id] = { at: now, n: ((q[id] && q[id].n) || 0) + 1 };
            const ks = Object.keys(q); if (ks.length > 300) ks.sort((a, c) => q[a].at - q[c].at).slice(0, ks.length - 300).forEach((k) => delete q[k]);
            await saveReqs(env, q);
          }
        }
      }
      return out(200, { ok: true }); // 아이디가 있는지는 알려 주지 않음
    }

    /* ---- 로그인한 사람 ---- */
    const tk = await readToken(env, b.token);
    if (!tk) return fail(401, '로그인이 끝났습니다. 다시 로그인하세요.');
    /* v12: 모든 기능에서 정지·삭제·회사 명단(위촉) 제외 계정을 막는다(예전에는 'check'만 명단을 봤음) */
    const acc = await accountOk(env, users, tk);
    if (!acc.ok) return fail(401, acc.why);
    const me = acc.rec;
    if (op === 'check') return out(200, { ok: true, id: me.id, nm: me.nm || '', role: me.role, must: !!me.must });
    if (op === 'renew') return out(200, { ok: true, token: await makeToken(env, me), role: me.role, must: !!me.must, exp: now + TOKEN_HOURS * 3600e3 }); /* v12: 쓰는 동안 증표 이어 받기 */
    if (op === 'link') { /* v5: 최근 기사 링크가 실제로 열리는지 확인하고, 기사 쪽의 언론사·제목·날짜를 읽어 준다 (한 번에 8개까지) */
      const L = (Array.isArray(b.urls) ? b.urls : []).slice(0, 8).map(u => String(u || '')).filter(u => /^https?:\/\//i.test(u));
      const meta = (h, re) => { const m = h.match(re); return m ? m[1].replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").trim() : ''; };
      const one = async (u) => {
        try {
          const ac = new AbortController(); const tm = setTimeout(() => ac.abort(), 8000);
          const r = await fetch(u, { redirect: 'follow', signal: ac.signal, headers: { 'user-agent': 'Mozilla/5.0 (compatible; KIF-linkcheck/1.0)', 'accept-language': 'ko-KR,ko;q=0.9' } });
          let h = ''; try { h = (await r.text()).slice(0, 400000); } catch (e) {} clearTimeout(tm);
          const m2 = (k) => meta(h, new RegExp('<meta[^>]+(?:property|name|itemprop)=["\']' + k + '["\'][^>]*content=["\']([^"\']+)', 'i')) || meta(h, new RegExp('<meta[^>]+content=["\']([^"\']+)["\'][^>]*(?:property|name|itemprop)=["\']' + k + '["\']', 'i'));
          const date = m2('article:published_time') || m2('og:article:published_time') || m2('datePublished') || m2('pubdate') || m2('publish-date') || m2('date') || meta(h, /"datePublished"\s*:\s*"([^"]+)"/i);
          return { url: u, st: r.status, ok: r.ok, final: r.url, site: m2('og:site_name'), title: m2('og:title') || meta(h, /<title[^>]*>([^<]{1,300})/i), date };
        } catch (e) { return { url: u, st: 0, ok: false }; }
      };
      return out(200, { ok: true, ver: 6, links: await Promise.all(L.map(one)) });
    }
    if (op === 'change') {
      if (!okPh(b.ph) || !okPh(b.nph)) return fail(400, '비밀번호 형식이 잘못되었습니다.');
      if (!(await checkPw(me, b.ph))) return fail(401, '지금 비밀번호가 맞지 않습니다.');
      await setPw(me, b.nph); me.must = false; me.rq = null; await saveUsers(env, users);
      return out(200, { ok: true });
    }

    if (op === 'ailog') { /* v8: AI보장분석 사용 기록 한 건 남기기(관리자 계정도 남김) */
      const ev = cleanEv(b.ev); ev.id = me.id; ev.at = now;
      const key = 'al:' + kday(now) + ':' + now.toString(36) + ':' + Math.random().toString(36).slice(2, 7);
      try { await env.ACCOUNTS.put(key, '1', { metadata: ev, expirationTtl: AL_TTL }); } catch (e) { return fail(500, '기록을 남기지 못했습니다.'); }
      return out(200, { ok: true });
    }

    if (op === 'use') { /* v9: 이번 달 포털 활용도(이 기기 누적값)를 덮어쓴다 — 지난달 마지막 값도 한 번 받음 */
      const mon = String(b.mon || ''), dev = String(b.dev || '').toLowerCase();
      if (!MON_RE.test(mon) || !DEV_RE.test(dev)) return fail(400, '활용도 형식이 잘못되었습니다.');
      const cm = kmon(now), pm = kmon(Date.parse(cm + '-01T00:00:00+09:00') - 86400e3);
      if (mon !== cm && mon !== pm) return out(200, { ok: true, skip: 1 });
      try { await env.ACCOUNTS.put('us:' + mon + ':' + me.id + ':' + dev, '1', { metadata: Object.assign(cleanUse(b), { at: now }), expirationTtl: US_TTL }); }
      catch (e) { return fail(500, '활용도를 남기지 못했습니다.'); }
      return out(200, { ok: true });
    }

    if (op === 'rsreq') { /* v10: 원격 지원 요청 남기기(같은 사람은 덮어씀, 30초에 한 번) */
      const tl = b.tl === 'crd' ? 'crd' : 'ad', ad = rsAd(b.ad, tl);
      if (!ad) return fail(400, tl === 'crd' ? '크롬 원격 데스크톱 코드는 숫자 12자리로 넣어 주세요.' : '애니데스크 주소는 숫자 9~10자리(또는 이름@ad 형식)로 넣어 주세요.');
      const key = 'rs:' + me.id, old = await env.ACCOUNTS.getWithMetadata(key).catch(() => null), om = old && old.metadata;
      if (om && now - (om.at || 0) < 30e3) return fail(429, '방금 보냈습니다. 30초 뒤 다시 보내 주세요.');
      const ph = String(b.ph || '').replace(/[^\d-]/g, '').slice(0, 14);
      const m = { ad, tl, ph, msg: rsTxt(b.msg, 120), tp: rsTxt(b.tp, 30), dv: b.dv === 'phone' ? 'phone' : 'pc', os: rsTxt(b.os, 12), v: rsTxt(b.v, 20), st: 'wait', at: now, n: ((om && om.n) || 0) + 1 };
      try { await env.ACCOUNTS.put(key, '1', { metadata: m, expirationTtl: RS_TTL }); } catch (e) { return fail(500, '요청을 남기지 못했습니다.'); }
      return out(200, { ok: true, rs: m });
    }
    if (op === 'rsmine') { const r = await env.ACCOUNTS.getWithMetadata('rs:' + me.id).catch(() => null); return out(200, { ok: true, rs: (r && r.value && r.metadata) || null }); }
    if (op === 'rscancel') { await env.ACCOUNTS.delete('rs:' + me.id); return out(200, { ok: true }); }

    /* ---- 관리자 ---- */
    if (me.role !== 'admin') return fail(403, '관리자만 할 수 있습니다.');
    if (op === 'rslist') { /* v10: 원격 지원 요청 목록 */
      const R = await loadRoster(env), list = []; let cur;
      for (let pg = 0; pg < 5; pg++) {
        const r = await env.ACCOUNTS.list({ prefix: 'rs:', cursor: cur, limit: 1000 });
        r.keys.forEach((k) => { if (!k.metadata) return; const id = k.name.slice(3), e = R && R.map[id], u = users[id];
          list.push(Object.assign({ id, nm: (e && e.nm) || (u && u.nm) || '', br: e ? e.br : (u && u.ex ? u.ex.org : ''), bo: e ? e.bo : '' }, k.metadata)); });
        if (r.list_complete) break; cur = r.cursor;
      }
      list.sort((a, c) => (RS_ST.indexOf(a.st) - RS_ST.indexOf(c.st)) || (c.at - a.at));
      return out(200, { ok: true, ver: 12, list });
    }
    if (op === 'rsset' || op === 'rsdel') { /* v10: 상태 바꾸기(대기·접속 중·끝남)와 FC에게 보일 한 줄 답, 지우기 */
      const key = 'rs:' + id;
      if (op === 'rsdel') { await env.ACCOUNTS.delete(key); return out(200, { ok: true }); }
      const r = await env.ACCOUNTS.getWithMetadata(key).catch(() => null);
      if (!r || !r.value || !r.metadata) return fail(404, '요청이 없거나 이미 지워졌습니다.');
      const m = r.metadata; if (RS_ST.indexOf(b.st) >= 0) m.st = b.st; if (b.an !== undefined) m.an = rsTxt(b.an, 80); m.by = me.id; m.ut = now;
      await env.ACCOUNTS.put(key, '1', { metadata: m, expirationTtl: RS_TTL });
      return out(200, { ok: true, rs: m });
    }
    if (op === 'ailogs') { /* v8: 사용 기록 보기 — 최근 days일(1~31) */
      const days = Math.max(1, Math.min(31, parseInt(b.days, 10) || 7)), from = kday(now - (days - 1) * 86400e3);
      const R = await loadRoster(env), logs = []; let cur, more = false;
      for (let pg = 0; pg < 20; pg++) {
        const r = await env.ACCOUNTS.list({ prefix: 'al:', cursor: cur, limit: 1000 });
        r.keys.forEach((k) => { if (k.name.slice(3, 13) >= from && k.metadata) logs.push(k.metadata); });
        if (r.list_complete) break; cur = r.cursor; if (pg === 19) more = true;
      }
      logs.forEach((x) => { const e = R && R.map[x.id]; const u = users[x.id]; x.nm = (e && e.nm) || (u && u.nm) || ''; x.br = e ? e.br : ''; x.bo = e ? e.bo : ''; });
      logs.sort((a, c) => c.at - a.at);
      return out(200, { ok: true, ver: 8, days, from, more, logs });
    }
    if (op === 'usage') { /* v9: 월별 포털 활용도 — 사람마다 기기 값을 더해서 돌려준다 */
      const mon = MON_RE.test(String(b.mon || '')) ? String(b.mon) : kmon(now);
      const R = await loadRoster(env), per = {}; let cur, more = false;
      for (let pg = 0; pg < 20; pg++) {
        const r = await env.ACCOUNTS.list({ prefix: 'us:' + mon + ':', cursor: cur, limit: 1000 });
        r.keys.forEach((k) => {
          const x = k.metadata; if (!x) return; const id = k.name.split(':')[2];
          const p = per[id] || (per[id] = { id, t: 0, d: 0, s: 0, dev: 0, ph: 0, at: 0, m: {} });
          p.t += x.t || 0; p.d |= x.d || 0; p.s += x.s || 0; p.dev++; if (x.dv === 'phone') p.ph++; if ((x.at || 0) > p.at) { p.at = x.at; p.v = x.v || ''; }
          String(x.m || '').split(',').forEach((q) => { const a = q.split(':'); if (!a[0]) return; const e = p.m[a[0]] || (p.m[a[0]] = [0, 0]); e[0] += +a[1] || 0; e[1] += +a[2] || 0; });
        });
        if (r.list_complete) break; cur = r.cursor; if (pg === 19) more = true;
      }
      const who = (id) => { const e = R && R.map[id], u = users[id]; return { nm: (e && e.nm) || (u && u.nm) || '', br: e ? e.br : (u && u.ex ? u.ex.org : ''), bo: e ? e.bo : '' }; };
      const list = Object.values(per).map((p) => Object.assign(p, who(p.id), { role: users[p.id] ? users[p.id].role : '' }));
      const acc = Object.values(users).filter((u) => u.st !== 'pending').map((u) => Object.assign({ id: u.id, st: u.st, role: u.role }, who(u.id)));
      return out(200, { ok: true, ver: 9, mon, more, list, acc });
    }
    if (op === 'list') {
      const R = await loadRoster(env), q = await loadReqs(env);
      /* v6: 계정이 없거나 승인 대기인 사번의 초기화 요청(이미 계정이 켜진 사번은 위 계정의 rq로 보이므로 뺌) */
      const reqs = Object.keys(q).filter((k) => !users[k] || users[k].st === 'pending')
        .map((k) => ({ id: k, at: q[k].at, n: q[k].n || 1, acct: users[k] ? users[k].st : '', rs: R && R.map[k] ? { nm: R.map[k].nm, br: R.map[k].br, bo: R.map[k].bo } : null }))
        .sort((a, c) => c.at - a.at);
      return out(200, { ok: true, ver: 6, reqs, roster: R ? { updated: R.updated, count: R.count } : null,
        users: Object.values(users).map((r) => Object.assign(pub(r), { rs: rosterCheck(R, r) })).sort((a, b) => (a.st === 'pending' ? -1 : 0) - (b.st === 'pending' ? -1 : 0) || a.id.localeCompare(b.id)) });
    }
    if (op === 'create') {
      if (!ID_RE.test(id)) return fail(400, '아이디는 영문 소문자·숫자 3~30자로 정해 주세요.');
      if (users[id]) return fail(409, '이미 있는 아이디입니다.');
      if (!okPh(b.nph)) return fail(400, '비밀번호 형식이 잘못되었습니다.');
      const R = await loadRoster(env), e = R && R.map[id];
      if (!R) return fail(409, '발급할 수 없습니다: ' + WHY.unknown + '.');
      let ex = null, nm0 = e ? e.nm : '';
      if (!e) {
        if (!b.ex) return fail(409, '발급할 수 없습니다: ' + WHY.none + ' (' + id + ').');
        if (!SABUN_RE.test(id)) return fail(400, '예외 승인은 사번 형식(숫자 6~7자리) 아이디만 됩니다.');
        nm0 = String(b.nm || '').trim(); const org = String(b.org || '').trim();
        if (!NM_RE.test(nm0)) return fail(400, '이름을 정확히 넣어 주세요.');
        if (!ORG_RE.test(org)) return fail(400, '소속(예: 본사 영업지원팀)을 30자 이내로 넣어 주세요.');
        ex = { org, at: now, by: me.id };
      }
      const rec = { id, nm: nm0, role: b.role === 'admin' ? 'admin' : 'fc', st: 'on', ca: now, must: true };
      if (ex) rec.ex = ex;
      await setPw(rec, b.nph); users[id] = rec; await saveUsers(env, users);
      await dropReq(env, id);
      return out(200, { ok: true });
    }
    if (op === 'reqdel') { await dropReq(env, id); return out(200, { ok: true }); } // v6: 계정 없는 사번의 초기화 요청 지우기
    const r = users[id];
    if (!r) return fail(404, '그 아이디가 없습니다.');
    if (r.id === me.id && ['stop', 'delete', 'reject', 'role'].includes(op)) return fail(400, '지금 로그인한 본인 계정에는 할 수 없습니다.');
    /* 승인 대기 계정을 켜는 일(승인·임시 비밀번호 발급)은 회사 명단과 사번+이름이 맞을 때만 */
    if (r.st === 'pending' && (op === 'approve' || op === 'reset')) {
      const c = rosterCheck(await loadRoster(env), r);
      if (c.st !== 'ok' && c.st !== 'ex') return fail(409, '승인할 수 없습니다: ' + WHY[c.st] + ' (' + r.id + (r.nm ? ' · ' + r.nm : '') + ').');
    }
    if (op === 'except') { /* 예외 승인: 사번 형식은 맞지만 FC 명단에 없는 사람(본사 직원 등) */
      const R = await loadRoster(env);
      if (!SABUN_RE.test(r.id)) return fail(400, '예외 승인은 사번 형식(숫자 6~7자리) 아이디만 됩니다. 이 아이디는 접속할 수 없습니다.');
      if (R && R.map[r.id]) return fail(400, '회사 명단에 있는 사번입니다. 예외 승인 대신 일반 승인을 쓰세요.');
      const nm = String(b.nm || '').trim(), org = String(b.org || '').trim();
      if (!NM_RE.test(nm)) return fail(400, '이름을 정확히 넣어 주세요.');
      if (!ORG_RE.test(org)) return fail(400, '소속(예: 본사 영업지원팀)을 30자 이내로 넣어 주세요.');
      r.nm = nm; r.ex = { org, at: now, by: me.id }; if (r.st === 'pending') r.st = 'on';
    }
    else if (op === 'unexcept') { if (!r.ex) return fail(400, '예외 승인된 계정이 아닙니다.'); delete r.ex; }
    else if (op === 'approve') r.st = 'on';
    else if (op === 'reject') { if (r.st !== 'pending') return fail(400, '승인 대기 중인 신청만 거절할 수 있습니다.'); delete users[id]; }
    else if (op === 'stop') r.st = 'off';
    else if (op === 'resume') r.st = 'on';
    else if (op === 'delete') delete users[id];
    else if (op === 'role') r.role = b.role === 'admin' ? 'admin' : 'fc';
    else if (op === 'reset') { if (!okPh(b.nph)) return fail(400, '비밀번호 형식이 잘못되었습니다.'); await setPw(r, b.nph); r.must = true; r.rq = null; r.fail = 0; r.lock = 0; if (r.st === 'pending') r.st = 'on'; await dropReq(env, id); }
    else if (op === 'dismiss') r.rq = null;
    else if (op === 'unlock') { r.fail = 0; r.lock = 0; r.lf = 0; } // v6: 로그인 잠김·실패 기록 풀기
    else return fail(400, '알 수 없는 요청입니다.');
    await saveUsers(env, users);
    return out(200, { ok: true });
  },
};
