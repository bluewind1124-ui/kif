/* Hallmark · component: chat helper (launcher + panel) · genre: editorial · theme: 한보금on 기존 토큰 (by request) · states: 8 · contrast: pass · v2.0.0 */
/* critique: 엠블럼은 원본 그대로, 바탕만 꾸밈 · 남색·금색 · Gothic A1/IBM Plex Sans KR · 이모지·보라 그라데이션·영문 머리글 없음 */
/* 한보금on 도우미 (kif-helper.js, 2026-12)
   화면 오른쪽 아래 챗봇. 포털(index.html)·비교 도구(classic/)·금융계산기(calc/)·고급형(advanced/)·설치 안내(app.html)에 같은 파일을 넣는다.
   - 말뜻 해석·문제 해결은 AI 없이 규칙표로 한다. 그래서 FC가 등록한 AI가 무엇이든 같은 답이 나온다.
   - 고객 자료와 파일 내용은 서버나 외부 AI로 보내지 않는다. 대화는 이 탭의 sessionStorage(kif_helper)에만 이어 둔다.
   - 관리자는 content.json의 helper.rules(같은 id면 문구를 덮어씀)·helper.reportTo(알림 메일)·helper.icon('A'|'B'|'C')로 고칠 수 있다.
   - iframe 안에서는 그리지 않는다(위 창의 도우미가 그 안의 화면까지 읽는다). */
(function(){
'use strict';
if(window.top!==window||window.KIFHELPER)return;
var ME=document.currentScript||document.querySelector('script[src*="kif-helper.js"]');
var BASE=new URL('.',(ME&&ME.src)||location.href).href;
var PATH=location.pathname,FILE=PATH.split('/').pop()||'index.html';
var KIND=/\/classic\//.test(PATH)?'tool':/\/calc\//.test(PATH)?'calc':/\/advanced\//.test(PATH)?'adv':FILE==='app.html'?'app':'portal';

/* ---------- 저장(이 탭 안에서만) ---------- */
var SK='kif_helper',HK='kif_helper_hand';
function loadS(){var s=null;try{s=JSON.parse(sessionStorage.getItem(SK)||'null');}catch(e){}
  if(!s){try{var h=JSON.parse(localStorage.getItem(HK)||'null');if(h&&Date.now()-h.t<120000)s=h.s;}catch(e){}}
  try{localStorage.removeItem(HK);}catch(e){}
  if(!s||!Array.isArray(s.msgs))s={open:false,msgs:[],arrive:null};return s;}
var S=loadS();
function save(){S.msgs=S.msgs.slice(-40);try{sessionStorage.setItem(SK,JSON.stringify(S));}catch(e){}}
function handoff(){save();try{localStorage.setItem(HK,JSON.stringify({t:Date.now(),s:S}));}catch(e){}}

/* ---------- 작은 도구 ---------- */
function eul(w){var c=String(w).charCodeAt(String(w).length-1);return (c>=44032&&c<=55203&&(c-44032)%28)?'을':'를';}
function esc(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function norm(t){return String(t||'').toLowerCase().replace(/[\s·.,!?~]+/g,'');}
var CHO='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
function cho(t){return String(t).replace(/[가-힣]/g,function(c){return CHO[Math.floor((c.charCodeAt(0)-44032)/588)];});}
function score(q,kws){var n=norm(q),c=/^[ㄱ-ㅎ]{2,}$/.test(n),sc=0;
  kws.forEach(function(k){k=norm(k);if(!k)return;if(c){if(cho(k).indexOf(n)===0||(cho(k).length>=2&&n.indexOf(cho(k))>=0))sc+=k.length;}else if(n.indexOf(k)>=0)sc+=k.length;});return sc;}
function won(v){return v==null?'—':Math.round(v).toLocaleString('ko-KR')+'원';}
function ls(k){try{return JSON.parse(localStorage.getItem(k)||'null');}catch(e){return null;}}
function wait(fn,ms){return new Promise(function(res,rej){var t0=Date.now();(function tick(){var v;try{v=fn();}catch(e){v=null;}if(v)return res(v);if(Date.now()-t0>(ms||6000))return rej(new Error('timeout'));setTimeout(tick,150);})();});}
function vis(el){if(!el||!el.isConnected)return false;var r=el.getClientRects();if(!r.length)return false;var w=el.ownerDocument.defaultView,s=w.getComputedStyle(el);return s.visibility!=='hidden'&&s.display!=='none';}
function portal(){return KIND==='portal'&&window.KIFNAV;}
function frames(){var L=[{d:document,f:null}];document.querySelectorAll('iframe').forEach(function(f){try{if(f.contentDocument&&f.contentDocument.body)L.push({d:f.contentDocument,f:f});}catch(e){}});return L;}
function findAll(sel){var out=[];frames().forEach(function(D){try{D.d.querySelectorAll(sel).forEach(function(e){out.push(e);});}catch(x){}});return out;}
function find1(sel){var L=findAll(sel).filter(vis);return L[0]||findAll(sel)[0]||null;}
var REG={},RN=0;function reg(el){var k='e'+(++RN);REG[k]=el;return k;}
var CFG={rules:[],reportTo:'',icon:'A'};

/* ---------- 메뉴·화면 (말뜻 해석 규칙표) ---------- */
var R=[
 {id:'wholelife',t:'단기납 종신보험 비교',tool:'wholelife',kw:['종신','단기납','종신보험','사망보험금']},
 {id:'critical3',t:'3대질병진단비 비교',tool:'critical3',kw:['3대질병','삼대질병','3대','암뇌심','뇌심','진단비','뇌혈관','허혈성','심장']},
 {id:'ceoterm',t:'경영인 정기보험 비교',tool:'ceoterm',kw:['경영인','ceo','법인보험','대표님','경영인정기','키맨보험']},
 {id:'nonlife',t:'담보별 비교견적',tool:'nonlife',kw:['담보별','담보','손해보험','손보','비교견적','수술비','입원비','상해']},
 {id:'life',t:'생명보험 가이드북 비교',tool:'life',kw:['생명보험','가이드북','생보','연금보험','변액','정기보험']},
 {id:'onepick',t:'이번 달의 원픽',tool:'onepick',kw:['원픽','추천상품','이번달상품','이달상품']},
 {id:'ai',t:'AI보장분석 기본형',page:'ai',kw:['보장분석','기본형','증권','가입설계서','기계약','보장점검','리모델링','분석']},
 {id:'ai2',t:'AI보장분석 고급형',page:'ai2',kw:['고급형','제안서','연금설계','자산설계','시뮬레이션','상담설계','은퇴설계']},
 {id:'arcbox',t:'내 자료함',page:'arcbox',kw:['자료함','보관본','지난분석','출력물','리포트']},
 {id:'policy',t:'약관 분석',page:'policy',kw:['약관','지급사유','면책','특약조항']},
 {id:'calc',t:'금융계산기',page:'calc',kw:['계산기','계산']},
 {id:'sched',t:'상품 개정 일정',page:'sched',kw:['개정','판매종료','절판','출시','인상','인하','개정일정']},
 {id:'car',t:'자동차 비교견적',page:'car',kw:['자동차','차보험','자동차보험']},
 {id:'sangjo',t:'상조 서비스',page:'sangjo',kw:['상조','장례']},
 {id:'news',t:'보험사 소식지',page:'news',kw:['소식지','보험사소식']},
 {id:'award',t:'시상 공지',page:'award',kw:['시상','캠페인','포상']},
 {id:'edu',t:'온라인 교육센터',page:'edu',kw:['교육센터','강의','동영상교육']},
 {id:'hypo',t:'대표 상품 가설',page:'hypo',kw:['가설','첫화법','고객유형']},
 {id:'concept',t:'이달의 컨셉',page:'concept',kw:['컨셉','이달의컨셉']},
 {id:'compare',t:'상품 비교',page:'compare',kw:['상품비교','비교도구']},
 {id:'me',t:'내 정보 · 자료 보관',page:'me',kw:['내정보','비밀번호','백업','자료보관']},
 {id:'home',t:'홈',page:'home',kw:['홈화면','처음화면','메인화면']}
];
var DESC={
 home:'오늘 할 일·공지·시상 마감과 자주 쓰는 메뉴를 한눈에 봅니다.',
 compare:'비교 도구 6종(원픽·생명보험 가이드북·담보별·단기납 종신·3대질병·경영인 정기)을 포털 안에서 엽니다.',
 ai:'고객정보 → 기계약 자료 → 1단계 기계약 분석 → 2단계 조정·신계약 → Before/After 리포트 순서로 보장분석을 만듭니다.',
 ai2:'상담 설계(보장·연금·자산) → 제안서(시뮬레이션·발표 노트) → 고객 리포트까지. 기본형보다 깊은 분석입니다.',
 arcbox:'기본형·고급형에서 만든 리포트·제안서를 고객별·날짜별로 다시 보고 인쇄합니다. 이 기기에만 보관됩니다.',
 hypo:'고객 유형별로 「이 고객에게는 이 상품부터」라는 가설과 첫 화법을 봅니다.',
 concept:'한 달 동안 전 FC가 같은 메시지로 상담하도록 컨셉·대상·자료를 모아 둡니다.',
 news:'올라온 보험사 소식지를 최신순으로 봅니다.',sched:'소식지·공지에서 찾은 개정·출시·판매종료 일정입니다.',award:'진행 중인 시상과 결과 발표를 확인합니다.',
 edu:'한국보험금융 온라인 교육센터로 연결합니다.',policy:'약관 PDF를 올리고 질문하면 관련 조항을 찾아 답합니다. 글자 없는 쪽은 문자 인식으로 읽습니다.',
 calc:'보장·노후·저축·세금·법인 상담 계산기입니다. 상황·키워드·초성으로 찾습니다.',car:'자동차보험 비교견적으로 연결합니다.',sangjo:'제휴 상조 서비스 안내입니다.',
 me:'비밀번호를 바꾸고, 고객 자료를 내 PC·내 클라우드에 파일로 보관합니다.'
};
var NEXT={
 compare:'비교 도구를 고르면 이 화면 안에서 열립니다. 「보험료 낮은 종신보험」처럼 말씀하시면 조건까지 맞춰 열어 드립니다.',
 ai:'왼쪽 목록에서 고객을 고르거나 「새 고객」으로 시작하세요. 막히면 「지금 화면 문제 찾기」를 눌러 주세요.',
 ai2:'고객을 고르고 상담 설계부터 채우세요. 증권 판독이 안 되면 「지금 화면 문제 찾기」를 눌러 주세요.',
 arcbox:'고객 이름으로 찾아 「보기·인쇄」를 누르면 다시 인쇄할 수 있습니다.',
 policy:'1번에서 AI를 연결하고, 2번에 약관 PDF를 올린 뒤 질문을 적어 「약관에서 찾기」를 누르세요.',
 calc:'계산기를 고르고 값을 넣으면 결과가 바로 나옵니다. 결과는 복사하거나 인쇄할 수 있습니다.',
 sched:'다가오는 판매종료·개정 일정을 먼저 확인하세요.',me:'「고객 자료 보관」으로 이 기기의 고객 자료를 파일로 남겨 두세요.',
 home:'하고 싶은 일을 말씀해 주세요. 그 화면으로 옮겨 드립니다.'
};
var ORDER='보통 이렇게 씁니다: 상품 비교로 후보 상품 확인 → AI보장분석 기본형으로 기존 보장 점검 → 필요하면 고급형으로 제안서 → 내 자료함에서 다시 보고 인쇄.';
var CALCS=[['death','사망보장 필요액','사망보장 가장 종신 필요액'],['ci','중대질병 필요자금','암 뇌 심장 중대질병 치료비'],['ltc','간병·장기요양 필요액','간병 요양 치매'],['kid','자녀보험 필요액','어린이 태아 자녀'],
 ['fit','적정 보험료 진단','적정보험료 소득대비'],['termwl','정기 vs 종신 비교','정기보험 종신보험 차이'],['med','의료비 부담','실손 의료비'],['refund','환급률·연환산 수익률','환급률 수익률 단기납'],
 ['renew','갱신형 보험료 증가','갱신형 갱신'],['retire','은퇴자금','은퇴 노후자금'],['annuity','연금 수령액','연금 월수령'],['draw','노후자금 인출 기간','인출'],['irp','연금저축·IRP 세액공제','세액공제 irp 연금저축'],
 ['nps','국민연금 수령 시기 비교','국민연금 조기 연기'],['crevasse','은퇴 크레바스','크레바스'],['pillar','3층 연금 점검','3층연금'],['sev','퇴직금','퇴직금'],['sevtax','퇴직소득세','퇴직소득세 일시금'],
 ['fv','미래가치','미래가치 목돈 적립'],['pv','현재가치','현재가치 할인'],['comp','복리 vs 단리','복리 단리 72법칙'],['goal','목표자금 월 저축액','목표자금 저축'],['loan','대출 상환','대출 원리금 상환'],
 ['cagr','연평균 수익률','cagr 연평균'],['real','물가 반영 실질가치','물가 실질가치 인플레이션'],['emer','비상자금 진단','비상금 비상자금'],['opp','기회비용','기회비용'],
 ['inh','상속세','상속세 상속'],['gift','증여세','증여세 증여'],['inc','종합소득세 세율','종합소득세 종소세'],['fin','금융소득 종합과세','금융소득'],['four','4대보험','4대보험 건강보험료'],
 ['corp','법인세','법인세'],['loanint','가지급금 인정이자','가지급금'],['exec','임원 퇴직금 한도','임원퇴직금'],['keyman','키맨 리스크','키맨 경영인 유고'],['stock','비상장주식 가치','비상장주식 주식가치']];

/* ---------- 문제 해결 규칙표 (AI 없음) ----------
   re: 화면 문구에서 찾는 말 · q: 질문에서 찾는 말 · sel: 문구 없이 모양으로 찾는 곳 · fix: 바로 실행할 수 있는 버튼 */
var KEYHELP={
 gemini:{n:'Gemini',steps:['Google AI Studio(aistudio.google.com/apikey)에 같은 구글 계정으로 들어갑니다.','「API 키 만들기」로 새 키를 받고, 키 옆 복사 버튼으로 복사합니다.','포털 「내 AI 등록」 → Gemini → 「키가 이미 있어요」 → 붙여넣고 「확인」을 누릅니다.','무료 키는 하루 사용량 한도가 있습니다. 한도에 걸리면 다음 날 다시 되고, 그동안은 복사·붙여넣기로 대신할 수 있습니다.']},
 claude:{n:'Claude',steps:['Anthropic 콘솔(console.anthropic.com)의 API Keys에서 새 키를 만들고 복사합니다.','같은 콘솔의 결제(Billing)에 잔액이 있는지 확인합니다. 잔액이 없으면 키가 맞아도 막힙니다.','포털 「내 AI 등록」 → Claude → 「키가 이미 있어요」 → 붙여넣고 「확인」을 누릅니다.']},
 openai:{n:'ChatGPT',steps:['OpenAI 플랫폼(platform.openai.com)의 API keys에서 새 키를 만들고 복사합니다.','같은 곳의 결제(Billing)에 잔액이 있는지 확인합니다. ChatGPT 유료 구독과 API 결제는 따로입니다.','포털 「내 AI 등록」 → ChatGPT → 「키가 이미 있어요」 → 붙여넣고 「확인」을 누릅니다.']}
};
function prov(){var c=null;try{c=window.KIFAI&&KIFAI.cfg();}catch(e){}if(!c)c=ls('fc_ai_cfg')||{};return c.prov||'';}
function provName(p){return ({claude:'Claude',openai:'ChatGPT',gemini:'Gemini',paste:'복사·붙여넣기',company:'회사 AI',claudeapp:'Claude 화면'})[p]||'아직 정하지 않음';}
function keySteps(){var p=prov(),k=KEYHELP[p];if(!k)return ['「내 AI 등록」에서 쓰실 AI를 고르고 키를 넣어 주세요. 키 없이 쓰려면 「복사·붙여넣기」를 고르면 됩니다.'];return k.steps;}
function liOf(el){return el&&el.closest&&el.closest('li');}
function btnIn(el,sel){var li=liOf(el);return li?li.querySelector(sel):null;}
var FIX=[
 {id:'scan',t:'스캔본이라 글자를 못 읽었습니다',re:/그림\(스캔 PDF·사진\)을 보낼 수 없|사진·스캔 PDF를 AI에 보낼 수 없|글자가 깨져|글자를 거의 읽지 못/,q:['스캔','글자없','사진pdf','못읽','안읽','인식이안','인식못','글자가깨'],
  why:'사진으로 찍거나 스캔한 PDF는 안에 글자 정보가 없어 쪽 그림을 AI에게 보여 줘야 읽습니다. 지금 AI 연결 방식은 그림을 보낼 수 없습니다.',
  steps:['「내 AI 등록하기」에서 내 AI 키(Claude·ChatGPT·Gemini)를 등록하거나 「복사·붙여넣기」를 고릅니다. 둘 다 그림을 읽습니다.','자료 옆 「다시 읽기」를 누릅니다.','가능하면 보험사 앱·공시실에서 받은 원본 PDF를 올리면 글자로 바로 읽힙니다.'],
  fix:function(f){var L=[],k=find1('[data-kai-open]'),b=f&&btnIn(f.el,'[data-a="reFile"]')||find1('#aiApp [data-a="reFile"]');if(k)L.push({l:'내 AI 등록하기',k:'elclick',v:reg(k),main:1});if(b)L.push({l:'다시 읽기',k:'elclick',v:reg(b)});return L;}},
 {id:'ai_off',t:'「AI 없이 쓰기」로 되어 있습니다',re:/AI 없이 쓰기.{0,2}로 되어 있/,q:['ai없이'],
  why:'지금은 AI를 쓰지 않는 방식이라 올린 자료를 자동으로 읽지 않습니다.',steps:['위쪽 「보장분석 방식」에서 「AI 연결해서 분석」을 누릅니다. 키가 없으면 「복사·붙여넣기」로도 됩니다.','그다음 자료 옆 「다시 읽기」(스캔본은 「문자 인식으로 다시 읽기」)를 누릅니다.'],
  fix:function(){var b=findAll('#aiApp [data-a="aimode"]').filter(function(x){return x.dataset.v==='ai';})[0];return b?[{l:'AI 연결해서 분석으로 바꾸기',k:'elclick',v:reg(b),main:1}]:[];}},
 {id:'pdf_password',t:'비밀번호가 걸린 PDF입니다',re:/비밀번호가 걸린/,q:['비밀번호pdf','암호','잠긴pdf','암호걸린'],
  why:'보험사가 보낸 PDF에 비밀번호가 걸려 있으면 화면에서 열 수 없습니다.',
  steps:['PC에서 그 PDF를 비밀번호(보통 생년월일 6자리)로 엽니다.','「인쇄 → PDF로 저장(Microsoft Print to PDF)」으로 비밀번호 없는 새 PDF를 만듭니다.','새 PDF를 다시 첨부합니다.']},
 {id:'lib',t:'읽기 도구를 불러오지 못했습니다',re:/도구를 불러오지 못했/,q:['도구를불러오지'],
  why:'PDF·엑셀·문자 인식 도구는 인터넷에서 불러옵니다. 연결이 잠깐 끊기면 이 문구가 나옵니다.',
  steps:['인터넷 연결을 확인합니다.','새로고침(Ctrl+F5) 뒤 같은 버튼을 다시 누릅니다. 올려 둔 원본은 새로고침하면 사라지니 다시 첨부해야 합니다.'],
  fix:function(){return [{l:'새로고침',k:'reload',v:''}];}},
 {id:'no_contracts',t:'자료에서 계약·담보를 찾지 못했습니다',re:/계약·담보를 찾지 못했|계약을 찾지 못했습니다|채울 값을 찾지 못|상품을 찾지 못했/,q:['계약을못찾','담보를못찾','계약이안나'],
  why:'담보 표가 없는 자료(안내장·청약서 앞장)이거나, 스캔본이라 글자가 없을 때 생깁니다.',
  steps:['담보 표가 있는 가입설계서·증권·보장분석표인지 확인합니다.','스캔본이면 자료 옆 「다시 읽기」를 한 번 더 누릅니다(그림으로 다시 읽습니다).','여러 번 안 되면 엑셀 양식에 직접 적어 올리는 방법도 있습니다.'],
  fix:function(f){var b=f&&btnIn(f.el,'[data-a="reFile"]')||find1('#aiApp [data-a="reFile"]'),t=find1('[data-a="tpl"]'),L=[];if(b)L.push({l:'다시 읽기',k:'elclick',v:reg(b),main:1});if(t)L.push({l:'엑셀 양식 받기',k:'elclick',v:reg(t)});return L;}},
 {id:'bad_key',t:'AI 키가 맞지 않거나 만료됐습니다',re:/키가 맞지 않거나|사용 권한이 없|아직 사용할 수 없는 키/,q:['키만료','키가만료','키오류','api키','키가안','키가틀'],
  why:function(){return '등록한 '+provName(prov())+' 키가 지워졌거나, 만료됐거나, 결제 잔액이 없을 때 이 문구가 나옵니다(AI 회사는 세 경우를 구분해 알려 주지 않습니다).';},
  steps:function(){return keySteps().concat(['급하면 키 없이 「복사·붙여넣기로 대신하기」로 지금 작업을 계속할 수 있습니다.']);},
  fix:function(){return [{l:'내 AI 키 다시 등록',k:'kai',v:'',main:1},{l:'복사·붙여넣기로 대신하기',k:'paste',v:''}];}},
 {id:'no_key',t:'AI 키가 없습니다',re:/키가 없습니다|아직 내 AI를 정하지|내 AI를 정해 주세요/,q:['키가없','ai연결','내ai','ai등록'],
  why:'「내 AI」를 아직 정하지 않았거나, 정한 AI의 키가 비어 있습니다.',steps:function(){return keySteps();},
  fix:function(){return [{l:'내 AI 등록 열기',k:'kai',v:'',main:1},{l:'복사·붙여넣기로 대신하기',k:'paste',v:''}];}},
 {id:'rate',t:'AI 사용량 한도에 걸렸습니다',re:/사용량 한도/,q:['사용량한도','ai한도','사용량'],
  why:function(){return prov()==='gemini'?'Gemini 무료 키는 하루·분당 사용량 한도가 있습니다. 한도를 넘으면 잠시 막힙니다.':'짧은 시간에 많이 보내 AI 회사가 잠시 막았습니다.';},
  steps:['1~2분 뒤 같은 버튼을 다시 누릅니다.','오늘 계속 막히면 「복사·붙여넣기로 대신하기」로 AI 사이트에 직접 물어 답을 가져옵니다.'],
  fix:function(){return [{l:'복사·붙여넣기로 대신하기',k:'paste',v:'',main:1}];}},
 {id:'network',t:'AI에 연결하지 못했습니다',re:/AI 회사에 연결하지 못|회사 AI 서버에 연결하지|일시적인 연결 오류/,q:['연결이안','연결실패','인터넷'],
  why:'인터넷이 잠깐 끊겼거나 회사·AI 서버가 잠시 응답하지 않았습니다.',steps:['인터넷 연결을 확인하고 다시 누릅니다.','계속되면 복사·붙여넣기로 대신합니다.'],
  fix:function(){return [{l:'복사·붙여넣기로 대신하기',k:'paste',v:''}];}},
 {id:'login',t:'로그인이 만료됐습니다',re:/로그인한 사람만|로그인이 만료|로그인 확인이 만료/,q:['로그인만료','다시로그인'],
  why:'포털 로그인 확인 기간(12시간)이 지났습니다.',steps:['오른쪽 위 「로그아웃」 후 다시 로그인합니다. 고객 자료는 이 기기에 그대로 남습니다.'],
  fix:function(){var b=find1('#logout');return b?[{l:'로그아웃하고 다시 로그인',k:'elclick',v:reg(b)}]:[];}},
 {id:'company_off',t:'회사 AI를 지금 쓸 수 없습니다',re:/관리자 전용|회사 AI를 켜지 않|회사 AI가 꺼져/,q:['회사ai'],
  why:'회사 AI(중계 서버)는 지금 꺼져 있거나 관리자 전용입니다.',steps:['「내 AI 등록」에서 내 AI 키를 넣거나 「복사·붙여넣기」를 고릅니다.'],
  fix:function(){return [{l:'복사·붙여넣기로 대신하기',k:'paste',v:'',main:1},{l:'내 AI 등록 열기',k:'kai',v:''}];}},
 {id:'paste_answer',t:'붙여넣은 답을 가져오지 못했습니다',re:/AI 답이 아닙니다|답으로 읽지 못했|JSON 형식의 답을 찾지|보낸 질문입니다|아직 AI 답이 복사되지|자동으로 가져오지 못|AI 답을 찾지 못했/,q:['붙여넣기','답을못가져','답가져오기','답이안들어'],
  why:'AI 창에서 답 전체가 아니라 일부만 복사했거나, 보낸 질문이 그대로 복사돼 있을 때 생깁니다.',
  steps:['AI 창에서 답이 다 나올 때까지 기다립니다.','답 맨 아래의 복사 아이콘을 누릅니다(글자를 끌어서 고르지 마세요).','포털로 돌아와 「복사한 답 가져오기」를 누릅니다. 안 되면 「직접 붙여넣기」 칸에 Ctrl+V 후 「가져오기」.'],
  fix:function(){var b=find1('[data-q="grab"]')||find1('[data-p="grab"]');return b?[{l:'복사한 답 가져오기',k:'elclick',v:reg(b),main:1}]:[];}},
 {id:'clip',t:'브라우저가 자동 복사·붙여넣기를 막았습니다',re:/자동 가져오기를 막|붙여넣기 허용이 필요|자동 복사가 막혔|자동 붙여넣기를 막/,q:['클립보드','허용'],
  why:'브라우저 보안 설정 때문에 포털이 클립보드를 직접 읽지 못했습니다.',steps:['브라우저가 「허용」을 물으면 허용을 누릅니다.','아니면 「질문 내용 보기」를 열어 직접 복사하고, 답은 「직접 붙여넣기」 칸에 Ctrl+V 합니다.']},
 {id:'paste_cancel',t:'AI 답을 받기 전에 창이 닫혔습니다',re:/창이 닫혔습니다|창을 닫았습니다|중간에 멈췄습니다/,q:['창이닫','멈췄'],
  why:'복사·붙여넣기 창을 답을 가져오기 전에 닫았습니다.',steps:['「다시 읽기」(또는 같은 버튼)를 다시 누르면 처음부터, 약관 분석은 멈춘 곳부터 이어서 합니다.'],
  fix:function(f){var b=f&&btnIn(f.el,'[data-a="reFile"]')||find1('[data-a="reFile"]')||find1('[data-a="aiReadAll"]')||find1('[data-pol="ask"]');return b?[{l:'다시 읽기',k:'elclick',v:reg(b),main:1}]:[];}},
 {id:'pending',t:'AI 읽기를 기다리는 자료가 있습니다',re:/AI 읽기 대기/,q:['대기'],
  why:'복사·붙여넣기 방식에서는 자료를 다 올린 뒤 한 번에 AI에게 보냅니다.',steps:['잘못 올린 자료는 먼저 삭제합니다.','「AI에게 읽히기」를 누르고 열린 AI 창에 Ctrl+V → 보내기 → 답 복사 → 돌아와 가져오기.'],
  fix:function(){var b=find1('[data-a="aiReadAll"]:not([disabled])');return b?[{l:'AI에게 읽히기',k:'elclick',v:reg(b),main:1}]:[];}},
 {id:'lost',t:'원본 파일을 다시 첨부해야 합니다',re:/원본이 사라져|원본 파일은 저장하지 않/,q:['원본이사라','다시첨부'],
  why:'고객 파일 원본은 보안상 이 화면에만 잠시 두고 저장하지 않습니다. 새로고침하면 사라집니다.',steps:['같은 파일을 다시 첨부합니다.'],
  fix:function(){var i=find1('input[data-upkind]');return i?[{l:'파일 다시 고르기',k:'elclick',v:reg(i),main:1}]:[];}},
 {id:'new_dup',t:'신계약이 두 번 들어갔습니다',re:/신계약 중복|두 번 잡혔/,q:['신계약중복','중복'],
  why:'같은 보험사·상품·보험료의 신계약이 두 번 들어가 After 보험료가 부풀려질 수 있습니다.',steps:['2단계 조정·신계약 화면의 신계약 목록에서 하나를 지웁니다(삭제는 두 번 눌러 확인).'],
  fix:function(){var b=find1('[data-a="step"][data-s="8"]');return b?[{l:'2단계 조정·신계약으로 가기',k:'elclick',v:reg(b),main:1}]:[];}},
 {id:'name',t:'다른 사람 자료로 보입니다',re:/자료 속 이름|다른 이름:/,q:['다른이름','이름이달'],
  why:'파일 이름이나 피보험자 이름이 지금 고객과 다릅니다. 다른 고객 자료가 섞이면 분석이 틀어집니다.',steps:['파일을 열어 피보험자가 이 고객인지 확인합니다.','맞으면 「이 고객 자료 맞음」, 아니면 그 자료를 삭제합니다.'],
  fix:function(){var b=find1('[data-a="nameOk"]');return b?[{l:'해당 계약으로 이동',k:'el',v:reg(b)}]:[];}},
 {id:'unconfirmed',t:'아직 확인하지 않은 계약이 있습니다',sel:'#aiApp details.kbox.unc',q:['확인필요'],
  why:'AI가 읽은 계약은 사람이 가입설계서와 대조하기 전까지 「확인 필요」로 남습니다.',steps:['계약을 펼쳐 보험사·상품·담보 금액을 가입설계서와 대조합니다.','맞으면 「확인 완료」를 누릅니다.'],
  fix:function(f){return f&&f.el?[{l:'그 계약으로 이동',k:'el',v:reg(f.el),main:1}]:[];}},
 {id:'dup_items',t:'같은 담보가 두 번 있습니다',sel:'#aiApp tr.dup',q:['담보중복'],
  why:'한 계약 안에 같은 담보명·금액이 두 번 있습니다. 자료에 두 번 나온 것일 수 있습니다.',steps:['실제 중복 가입이면 「중복 가입 맞음」, 자료에 두 번 나온 것이면 ✕로 지웁니다.'],
  fix:function(f){return f&&f.el?[{l:'노란 줄로 이동',k:'el',v:reg(f.el),main:1}]:[];}},
 {id:'answer_check',t:'AI 답에 자료에 없는 숫자나 금지 표현이 있습니다',re:/자료에 없는 숫자|금지 표현/,q:['없는숫자','금지표현','과장'],
  why:'AI가 자료에 없는 숫자를 만들었거나 「무조건·100% 보장」 처럼 쓰면 안 되는 표현을 썼습니다.',steps:['표시된 숫자를 분석표·가입설계서와 대조합니다.','틀리면 그 문장을 고치거나 「다시 분석」·「AI 문구 다시 만들기」를 누릅니다.'],
  fix:function(){var b=find1('[data-a="ai1"]')||find1('#aiTextBtn');return b?[{l:'다시 만들기',k:'elclick',v:reg(b)}]:[];}},
 {id:'few',t:'유리·불리 포인트가 부족합니다',re:/포인트가 \d개뿐|규칙으로 정리한 기본 결과|기본 문구를 그대로/,q:['유리불리','포인트부족'],
  why:'AI 답이 짧거나 실패해 포털 규칙으로 채운 기본 문구가 쓰였습니다.',steps:['계약·담보 표가 다 들어갔는지 확인한 뒤 「다시 분석」 또는 「AI 문구 다시 만들기」를 누릅니다.'],
  fix:function(){var b=find1('#ai1Btn')||find1('[data-a="ai1"]')||find1('#aiTextBtn');return b?[{l:'다시 분석',k:'elclick',v:reg(b),main:1}]:[];}},
 {id:'bad_json',t:'AI 답 형식이 맞지 않습니다',re:/표로 바꾸지 못했|형식이 맞지 않|중간에 잘렸|너무 커서/,q:['형식'],
  why:'AI 답이 중간에 잘렸거나 자료가 너무 커서 한 번에 처리하지 못했습니다.',steps:['같은 버튼을 한 번 더 누릅니다.','계속되면 자료를 몇 쪽씩 나눠 올립니다.']},
 {id:'storage',t:'이 기기 저장 공간이 부족합니다',re:/저장하지 못했습니다|저장 공간|가득 찼/,q:['저장이안','저장공간','보관실패','용량'],
  why:'브라우저에 둘 수 있는 저장 공간이 찼습니다. 오래된 고객·보관본이 많을 때 생깁니다.',steps:['「내 정보 · 자료 보관」에서 고객 자료를 파일로 먼저 남깁니다.','「내 자료함」에서 오래된 보관본을 지웁니다(고객·종류마다 최근 5개만 남습니다).'],
  fix:function(){return [{l:'내 정보 · 자료 보관',k:'nav',v:'me',main:1},{l:'내 자료함',k:'nav',v:'arcbox'}];}},
 {id:'pdf_make',t:'PDF를 만들지 못했습니다',re:/PDF를 만들지 못했|PDF 도구를 불러오지/,q:['pdf저장','pdf가안'],
  why:'PDF를 만드는 도구를 불러오지 못했거나 화면이 너무 길었습니다.',steps:['「인쇄」를 누르고 대상에서 「PDF로 저장」을 고르면 같은 결과를 얻습니다.'],
  fix:function(){var b=find1('[data-a="print"]');return b?[{l:'인쇄로 PDF 저장',k:'elclick',v:reg(b),main:1}]:[];}},
 {id:'print',t:'인쇄가 되지 않습니다',q:['인쇄가안','인쇄안됨','출력이안'],
  why:'팝업 차단이나 프린터 연결 문제일 때가 많습니다.',steps:['주소창 오른쪽의 팝업 차단 표시를 눌러 이 사이트를 허용합니다.','인쇄 창의 대상에서 「PDF로 저장」을 골라 파일로 먼저 받아 둡니다.','이미 만든 리포트는 「내 자료함」에서 다시 열어 인쇄할 수 있습니다.'],
  fix:function(){return [{l:'내 자료함',k:'nav',v:'arcbox'}];}},
 {id:'pol_weak',t:'약관에 글자 없는 쪽이 있습니다',re:/글자가 없는 쪽|글자가 없어 읽지 못한 쪽/,q:['약관스캔','별표'],
  why:'표·별표가 그림으로 들어간 쪽은 AI가 읽지 못합니다.',steps:['「문자 인식으로 읽기」를 누른 뒤 같은 질문을 다시 합니다.'],
  fix:function(){var b=find1('[data-pol="ocr"]');return b?[{l:'문자 인식으로 읽기',k:'elclick',v:reg(b),main:1}]:[];}},
 {id:'pol_scan',t:'약관 전체가 스캔본입니다',re:/스캔본입니다|스캔본이라 읽지 않/,q:['약관이안읽'],
  why:'글자 없는 스캔 약관입니다.',steps:['같은 파일을 다시 올리고, 「문자 인식으로 읽을까요?」에 「확인」을 누릅니다.','가능하면 보험사 공시실의 원본 PDF를 올립니다.']},
 {id:'pol_cov',t:'약관 일부만 읽혔습니다',re:/읽힌 범위|읽지 않았습니다\(쪽수 한도\)/,q:['일부만'],
  why:'빠른 찾기는 관련 있어 보이는 쪽만 읽습니다.',steps:['「빠짐없이 전체 읽기로 다시 찾기」를 누르면 모든 쪽을 읽고 답합니다.'],
  fix:function(){var b=find1('[data-pol="redo"]');return b?[{l:'빠짐없이 전체 읽기',k:'elclick',v:reg(b),main:1}]:[];}},
 {id:'file_type',t:'올릴 수 없는 파일 형식입니다',re:/PDF 파일만 올릴|\.hwp\) 파일은 바로 읽지/,q:['hwp','한글파일','파일형식'],
  why:'한글(.hwp) 파일은 브라우저에서 바로 읽지 못합니다.',steps:['한글에서 「다른 이름으로 저장 → PDF」로 바꿔 올립니다.']},
 {id:'after_prem',t:'After 보험료에 빠진 담보가 있습니다',re:/After 보험료에 빠지지/,q:[],
  why:'정리(삭제)한 담보에 담보 보험료가 비어 있어 줄어든 보험료를 계산하지 못했습니다.',steps:['기계약 자료 화면에서 그 담보의 보험료를 넣습니다.']},
 {id:'folder',t:'저장 폴더를 쓸 수 없습니다',re:/폴더를 찾을 수 없|폴더에 저장하려면|브라우저가 막는 곳|저장 폴더를 정할 수 없/,q:['폴더'],
  why:'브라우저가 고른 폴더에 쓸 권한이 없거나 폴더가 옮겨졌습니다.',steps:['「내 정보 · 자료 보관」에서 저장 폴더를 다시 고릅니다. 바탕 화면·문서 자체가 아니라 그 안의 새 폴더를 고릅니다.'],
  fix:function(){return [{l:'내 정보 · 자료 보관',k:'nav',v:'me',main:1}];}}
];
var WATCH='.flist .note,.pendbar .bad,.warnline,#ai1Note,#rptNote,#pdfNote,#aiCapNote,.aibar p.note,[data-p="amsg"],[data-p="cmsg"],[data-q="amsg"],[data-q="cmsg"],#kaiMsg,#kaiFmt,#kaiFdMsg,#polMsg,.pol-docs .gap,.pol-a .cov.w,.pol-a .cv,#scanStatus,#aiFillStatus,#aiStatus,#cmtStatus,#parsePreview p,.smp-bad,#bkMsg,.ncur.bad,p.note.bad,#aiApp .panel';
var TOASTS=[];
function getF(f,k,a){var v=f[k];return typeof v==='function'?v(a):v;}

/* 화면에서 문제를 찾는다: 빨간 상자·경고 문구·방금 뜬 짧은 안내 */
function scan(){
  var out=[],seen={};
  function add(rule,el,t,first){var key=rule?rule.id:'x|'+(t||'').slice(0,40);if(seen[key])return;seen[key]=1;var o={rule:rule,el:el,t:t};if(first)out.unshift(o);else out.push(o);}
  var items=[];
  frames().forEach(function(D){try{D.d.querySelectorAll(WATCH).forEach(function(el){if(!vis(el))return;
    if(el.classList.contains('panel')&&!/신계약 중복 의심/.test((el.textContent||'').slice(0,60)))return;
    var t=(el.textContent||'').replace(/\s+/g,' ').trim();if(el.classList.contains('panel'))t=t.slice(0,160);if(t.length>=4&&t.length<700)items.push({el:el,t:t});});}catch(e){}});
  var now=Date.now();TOASTS=TOASTS.filter(function(x){return now-x.at<5*60*1000;});TOASTS.forEach(function(x){items.push({el:null,t:x.t,toast:1});});
  items.forEach(function(it){FIX.forEach(function(r){if(r.re&&r.re.test(it.t))add(r,it.el,it.t);});});
  FIX.forEach(function(r){if(!r.sel)return;var e=findAll(r.sel).filter(vis)[0];if(e)add(r,e,'');});
  /* 규칙에 안 걸린 빨간 문구: 그대로 보여 주고 관리자에게 알리게 한다 */
  items.forEach(function(it){if(!it.el)return;var cls=(it.el.className||'')+' '+(it.el.id||'');if(/보관만 됨|✕|⚠|실패|못했/.test(it.t)&&/bad|Msg|Status|smp-bad/.test(cls)&&!out.some(function(o){return o.t===it.t;}))add(null,it.el,it.t);});
  return out;
}
function ruleQ(q){var best=null,bs=0;FIX.forEach(function(r){var s=score(q,r.q||[]);if(s>bs){bs=s;best=r;}});return bs?best:null;}

/* ---------- 지금 화면 ---------- */
function curId(){if(portal())return KIFNAV.cur()||'';return KIND==='tool'?'compare':KIND==='calc'?'calc':KIND==='adv'?'ai2':KIND==='app'?'app':'';}
function curTitle(){var id=curId();if(portal()&&id==='compare'&&KIFNAV.openTool()){var t=R.filter(function(x){return x.tool===KIFNAV.openTool();})[0];if(t)return t.t;}
  if(KIND==='tool'){var p=FILE.replace('.html',''),r=R.filter(function(x){return x.tool===p;})[0];return r?r.t:'상품 비교';}
  if(KIND==='app')return '홈 화면 아이콘 설치';var r2=R.filter(function(x){return x.page===id;})[0];return r2?r2.t:'한보금on';}
var STEPN={0:'고객 목록',1:'고객정보',2:'기계약 자료',3:'1단계 기계약 분석',8:'2단계 조정·신계약',4:'2단계 Before/After',5:'옵션 관리',6:'참고자료'};
var STEPNX={0:'고객을 고르거나 새 고객을 만듭니다.',1:'이름·주민번호 앞자리·직업을 채우고 저장합니다.',2:'증권·가입설계서(PDF·사진·엑셀)를 올리고 AI가 읽은 계약을 가입설계서와 대조합니다.',3:'유리·불리를 확인하고 「확인·수정할 부분」을 해결합니다.',8:'정리할 담보를 고르고 신계약 설계서를 올립니다.',4:'Before/After 리포트를 확인하고 인쇄하거나 자료함에 보관합니다.'};
var ORD=[0,1,2,3,8,4];
function basicStep(){var b=document.querySelector('#aiApp .ai-steps button.on, #aiApp .ai-steps [aria-selected="true"]');if(!b)return null;return +b.getAttribute('data-s');}

/* ---------- 화면 이동 ---------- */
function toPortal(hash){handoff();location.href=BASE+'index.html'+hash;}
function arrive(t,id){S.arrive={t:t,id:id,at:Date.now()};save();}
function goPage(id){
  var r=R.filter(function(x){return x.page===id;})[0];arrive(r?r.t:'',id);
  if(portal()){if(!KIFNAV.go(id)){S.arrive=null;save();bot('그 화면은 이 계정으로 열 수 없습니다.');}return;}
  toPortal('#go='+id);
}
function openTool(tool,kq,after){
  var r=R.filter(function(x){return x.tool===tool;})[0];arrive(r?r.t:'',tool);if(after)after.kq=kq;S.after=after||null;save();
  var q=kq?'kq='+encodeURIComponent(JSON.stringify(kq)):'';
  if(portal()){if(!KIFNAV.tool(tool,q)){S.arrive=null;S.after=null;save();bot('그 비교 도구는 지금 꺼져 있습니다. 관리자에게 문의해 주세요.');}return;}
  if(KIND==='tool'&&FILE===tool+'.html'&&window.KIFQ){if(kq)KIFQ.set(kq);arrived();return;}
  toPortal('#go=compare&tool='+tool+(q?'&q='+encodeURIComponent(q):''));
}
function openCalc(cid,name){arrive('금융계산기 · '+name,'calc');if(portal()){KIFNAV.calc(cid);return;}toPortal('#go=calc&calc='+cid);}
function toolWin(){if(KIND==='tool')return window;var f=portal()&&KIFNAV.frame();try{return f&&f.contentWindow;}catch(e){return null;}}
var polling=false;
function pollTool(){var a=S.after;if(!a||polling)return;polling=true;
  wait(function(){var w=toolWin();if(!(w&&w.KIFQ&&w.KIFQ.top(1).length))return null;var st=w.KIFQ.state()||{},k=a.kq||{};return Object.keys(k).every(function(x){return !(x in st)||String(st[x])===String(k[x]);})?w:null;},9000).then(function(w){polling=false;S.after=null;save();showTop(w,a);}).catch(function(){polling=false;S.after=null;save();});}
function showTop(w,a){
  var Q=w.KIFQ,top=Q.top(1)[0],basis=Q.basis(),month=Q.month();if(!top)return;
  var val=top.monthly!=null?'월 '+won(top.monthly)+(top.usd&&top.raw?' ('+top.raw+')':''):top.sum!=null?'합산 월 '+won(top.sum):top.v!=null?String(top.v):'';
  bot('<b>'+esc(a.crit)+' 1위</b><br>'+esc(top.co)+' '+esc(top.prod)+(val?' · '+esc(val):'')+
    '<span class="kh-meta">비교 조건: '+esc((a.cond||[]).join(', '))+(a.def&&a.def.length?'<br>말씀하지 않아 기본값으로 둔 조건: '+esc(a.def.join(', ')):'')+
    '<br>기준: '+esc(basis||'비교표에 적힌 기준')+'<br>비교자료 기준월: '+(month?esc(month):'<b>확인 필요</b>(비교표에 기준월이 없습니다)')+
    '<br>이 비교표 안에서의 순위입니다. 보험료는 나이·성별·조건마다 달라지니 가입 전 설계서로 확인하세요. 상품마다 보장 내용·환급 조건이 달라 보험료만으로 우열을 판단할 수 없습니다.</span>'+(a.note?'<span class="kh-meta">'+esc(a.note)+'</span>':''),
    [{l:'바로 보기',k:'view',v:'',main:1}]);
}

/* ---------- 말뜻 해석 ---------- */
function conds(q){var n=norm(q),o={q:q},m;
  if(/싼|싸게|저렴|최저|낮은|적은|아끼|가성비|보험료순|보험료낮/.test(n))o.cheap=1;
  if(/환급률|환급율|돌려받|환급금|해지환급/.test(n))o.refund=1;
  m=n.match(/(5|7|10)년(?:납|납입|만납)/);if(m)o.pay=m[1]+'년납';
  m=n.match(/(\d{1,2})(?:세|살)/);if(m)o.age=+m[1];else{m=n.match(/([1-6])0대/);if(m)o.age=+m[1]*10;}
  if(/여자|여성|부인|아내/.test(n))o.sex='여';else if(/남자|남성|남편/.test(n))o.sex='남';
  if(/유병/.test(n))o.ill=1;if(/간편|고지/.test(n))o.easy=1;
  m=n.match(/(3천|5천|1억|3억)/);if(m)o.amt=m[1];
  return o;}
function near(list,age){if(!age)return null;var best=null,d=99;list.forEach(function(x){var v=parseInt(x,10),dd=Math.abs(v-age);if(dd<d){d=dd;best=x;}});return best;}
function toolIntent(r,o){
  var kq={},cond=[],def=[],crit='',note='';
  if(r.tool==='wholelife'){
    kq.sort=o.refund&&!o.cheap?'환급률':'보험료';crit=kq.sort==='보험료'?'월 보험료 낮은 순':'10년 시점 환급률 높은 순';
    kq.amount=o.amt==='5천'?'5천만원':'3천만원';if(!o.amt)def.push('가입금액 3천만원');else if(o.amt!=='3천'&&o.amt!=='5천')note='비교표에는 가입금액 3천만원·5천만원만 있어 3천만원으로 비교했습니다. ';
    kq.pay=o.pay||'5년납';if(!o.pay)def.push('납입기간 5년납');
    if(kq.amount==='3천만원'){kq.review=o.easy||o.ill?'간편심사':'일반심사';if(!o.easy&&!o.ill)def.push('일반심사');}
    cond=[kq.amount,kq.pay].concat(kq.review?[kq.review]:[]);
    if((o.age&&o.age!==40)||o.sex==='여')note+='이 비교표는 40세 남자 기준만 있습니다. 말씀하신 나이·성별의 보험료는 각 보험사 설계로 확인하세요.';
    else if(!o.age||!o.sex)def.push('40세 남자(비교표 기준)');
  }else if(r.tool==='critical3'){
    var nn=norm(o.q||'');kq.bo=/생명|생보/.test(nn)?'생명보험':'손해보험';if(!/생명|생보|손해|손보/.test(nn))def.push('손해보험');
    kq.sort='합산';crit=kq.bo+' 안에서 합산 월 보험료 낮은 순';kq.sex=o.sex||'남';if(!o.sex)def.push('남자');
    var ag=near(['10세','20세','30세','40세','50세','60세'],o.age);kq.age=ag||'40세';if(!ag)def.push('40세');else if(parseInt(ag,10)!==o.age)note='비교표에 있는 가장 가까운 나이('+ag+')로 맞췄습니다.';
    kq.rev=o.ill?'유병자':o.easy?'건강고지':'일반심사';if(!o.ill&&!o.easy)def.push('일반심사');
    cond=[kq.bo,kq.sex==='남'?'남자':'여자',kq.age,kq.rev,'암·뇌혈관·허혈성'];
  }else if(r.tool==='ceoterm'){
    kq.sort=o.refund&&!o.cheap?'환급률':'보험료';crit=kq.sort==='보험료'?'월 보험료 낮은 순':'환급률 높은 순';
    kq.review=o.easy?'간편심사':'일반심사';if(!o.easy)def.push('일반심사');
    if(o.amt==='3억')note+='3억원 조건은 화면 위쪽 「가입금액」에서 3억원을 눌러 바꿔 보세요. 지금은 1억원 기준입니다.';
    if(o.age&&o.age!==40||o.sex==='여')note+='1억원 비교표는 40세 남자 기준만 있습니다. 말씀하신 나이·성별은 각 보험사 설계로 확인하세요.';else def.push('40세 남자(비교표 기준)');
    if(!o.amt)def.push('가입금액 1억원');cond=['1억원',kq.review];
  }else return null;
  return {kq:kq,after:{crit:crit,cond:cond,def:def,note:note}};
}
function handle(q){
  var n=norm(q);if(!n)return;
  if(/^(안녕|하이|도와|도움|뭐할수|무엇을할수|사용법|도우미)/.test(n)&&n.length<12){greet();return;}
  /* 문제 해결 */
  var rq=ruleQ(q);
  if(/문제|오류|에러|안돼|안되|안됨|못읽|안읽|막혔|실패|왜안|이상해|멈춰|멈췄|해결/.test(n)||(rq&&!/싼|비교|보여|열어/.test(n))){troubleshoot(rq);return;}
  /* 점검·단계 */
  if(/다음에할|다음단계|지금단계|뭐해야|어떻게해|다음에뭐/.test(n)){stepGuide();return;}
  if(/점검|빠진|빈칸|누락|확인할/.test(n)){inputCheck();return;}
  /* 메뉴 설명 */
  if(/새로생긴|업데이트|새기능|바뀐것|최근변경/.test(n)){whatsNew();return;}
  if(/전체메뉴|메뉴뭐|메뉴설명|메뉴안내|무슨메뉴|어떤메뉴/.test(n)){menuAll();return;}
  if(/이화면|여기뭐|지금화면|이메뉴/.test(n)){menuHere();return;}
  if(/오늘할일|할일|오늘뭐/.test(n)){today();return;}
  /* 고객 찾기 */
  var cs=custMatch(q);if(cs.length||/고객찾|고객정보|고객자료|님자료|님보관|출력물찾|리포트찾/.test(n)){custFind(cs);return;}
  /* 계산기 */
  var cbest=null,cs2=0;CALCS.forEach(function(c){var s=score(q,c[2].split(' ').concat([c[1]]));if(s>cs2){cs2=s;cbest=c;}});
  var rs=R.map(function(r){return {r:r,s:score(q,r.kw.concat([r.t]))};}).filter(function(x){return x.s>0;}).sort(function(a,b){return b.s-a.s;});
  if(cbest&&cs2>=2&&(/계산|얼마|세금|세액/.test(n)||cs2>(rs[0]?rs[0].s:0))){bot('금융계산기의 「'+esc(cbest[1])+' 계산기」를 엽니다.');openCalc(cbest[0],cbest[1]);return;}
  /* 화면 이동 */
  if(rs.length&&(rs.length===1||rs[0].s>rs[1].s)){var r=rs[0].r,o=conds(q);
    if(r.tool){var ti=(o.cheap||o.refund||o.pay||o.age||o.sex||o.easy||o.ill)?toolIntent(r,o):null;
      if(ti){bot('「'+esc(r.t)+'」'+eul(r.t)+' <b>'+esc(ti.after.crit)+'</b>으로 맞춰 엽니다. 조건: '+esc(ti.after.cond.join(', '))+(ti.after.def.length?'<span class="kh-meta">말씀하지 않은 조건은 기본값으로 두었습니다: '+esc(ti.after.def.join(', '))+'. 화면에서 바로 바꿀 수 있습니다.</span>':''));openTool(r.tool,ti.kq,ti.after);}
      else{bot('「'+esc(r.t)+'」'+eul(r.t)+' 엽니다.');openTool(r.tool,null,null);}
      return;}
    bot('「'+esc(r.t)+'」 화면으로 옮겨 드립니다.');goPage(r.page);return;}
  /* 못 알아들음: 후보 2~3개 */
  var cand=rs.length?rs.slice(0,3).map(function(x){return x.r;}):[R[6],R[0],R[10]];
  var acts=cand.map(function(r){return r.tool?{l:r.t,k:'tool',v:r.tool}:{l:r.t,k:'nav',v:r.page};}),ai=aiReady();
  if(ai)acts.push({l:'내 AI에게 물어보기(선택)',k:'aiask',v:q});
  bot('말씀을 정확히 알아듣지 못했습니다. 이 중에 찾으시는 화면이 있나요?'+(ai?'<span class="kh-meta">「내 AI에게 물어보기」는 보내기 전에 나가는 글을 먼저 보여 드립니다.</span>':''),acts);
}

/* ---------- 답 만들기 ---------- */
function ruleCard(f){var r=f.rule;
  if(!r)return {html:'<b>화면 안내</b><span class="kh-quote">화면 문구: '+esc(f.t.slice(0,160))+'</span><span class="kh-meta">규칙표에 아직 없는 문구입니다. 문구대로 해 보시고, 안 풀리면 관리자에게 알려 주세요.</span>',acts:[{l:'관리자에게 알리기',k:'report',v:f.t}]};
  var steps=getF(r,'steps')||[],acts=(r.fix?r.fix(f):[]).slice(),ext=(String(f.t||'').match(/\.(pdf|xlsx?|csv|jpe?g|png|webp|hwpx?)\b/i)||[])[1]||'';acts.push({l:'관리자에게 알리기',k:'report',v:'@'+r.t+'|'+ext.toLowerCase()});
  return {html:'<b>'+esc(r.t)+'</b>'+(f.t?'<span class="kh-quote">화면 문구: '+esc(f.t.slice(0,140))+'</span>':'')+'<span class="kh-meta">원인: '+esc(getF(r,'why'))+'</span><ol class="kh-ol">'+steps.map(function(s){return '<li>'+esc(s)+'</li>';}).join('')+'</ol>',acts:acts};}
function troubleshoot(rq){
  var F=scan();
  if(rq){var hit=F.filter(function(f){return f.rule===rq;});F=hit.length?hit.concat(F.filter(function(f){return f.rule!==rq;})):F.concat([{rule:rq,el:null,t:''}]);}
  if(!F.length){bot('지금 화면에서 빨간 상자나 경고 문구를 찾지 못했습니다. 무엇이 안 되는지 짧게 적어 주세요. 예: 「스캔본을 못 읽어요」, 「키가 만료됐대요」, 「붙여넣은 답이 안 들어가요」.',[{l:'입력 점검',k:'say',v:'입력 점검'},{l:'관리자에게 알리기',k:'report',v:''}]);return;}
  bot(F.length===1?'이 화면에서 문제 1건을 찾았습니다.':'이 화면에서 문제 '+F.length+'건을 찾았습니다. 앞의 것부터 보여 드립니다.');
  F.slice(0,3).forEach(function(f){var c=ruleCard(f);bot(c.html,c.acts);});
}
function stepGuide(){
  var id=curId(),s=id==='ai'?basicStep():null;
  if(s!=null&&STEPN[s]){var i=ORD.indexOf(s),nx=i>=0&&i<ORD.length-1?ORD[i+1]:null,b=nx!=null?document.querySelector('#aiApp .ai-steps [data-a="step"][data-s="'+nx+'"]'):null;
    bot('지금은 기본형 <b>'+esc(STEPN[s])+'</b> 단계입니다. '+esc(STEPNX[s]||'')+(nx!=null?'<br>다음은 <b>'+esc(STEPN[nx])+'</b>: '+esc(STEPNX[nx]||''):''),(b?[{l:STEPN[nx]+'로 가기',k:'elclick',v:reg(b),main:1}]:[]).concat([{l:'입력 점검',k:'say',v:'입력 점검'}]));return;}
  bot('지금 화면은 <b>'+esc(curTitle())+'</b>입니다. '+esc(DESC[id]||'')+'<br>'+esc(NEXT[id]||NEXT.home));
}
function labelOf(e){var d=e.ownerDocument,l=e.id&&d.querySelector('label[for="'+e.id+'"]');return ((l&&l.textContent)||e.getAttribute('aria-label')||e.placeholder||'').trim().slice(0,30);}
function inputCheck(){
  var L=[];
  var nm=find1('#aiApp #fName');if(nm&&vis(nm)&&!nm.value.trim())L.push({t:'고객 이름이 비어 있습니다.',el:nm});
  findAll('#aiApp .list.chk li').filter(vis).forEach(function(li){var g=li.querySelector('.chkgo');L.push({t:(li.textContent||'').replace(/\s+/g,' ').trim(),el:g||li,click:!!g});});
  frames().forEach(function(D){try{D.d.querySelectorAll('input[required],select[required],textarea[required]').forEach(function(e){if(vis(e)&&!String(e.value||'').trim()&&e!==nm)L.push({t:'「'+(labelOf(e)||'필수 칸')+'」이 비어 있습니다.',el:e});});
    D.d.querySelectorAll('input:invalid').forEach(function(e){if(vis(e)&&e.value)L.push({t:'「'+(labelOf(e)||'입력 칸')+'」 형식이 맞지 않습니다.',el:e});});}catch(x){}});
  var em=findAll('#aiApp .flist li.note').filter(vis)[0];if(em&&/첨부한 자료가 없/.test(em.textContent))L.push({t:'첨부한 자료가 없습니다. 증권·가입설계서를 올려 주세요.',el:find1('#aiApp input[data-upkind]')||em});
  if(!L.length){bot('이 화면에서 비어 있거나 형식이 틀린 칸, 확인할 부분을 찾지 못했습니다.'+(curId()==='ai'?' 기본형은 1단계 기계약 분석 화면에서 「확인·수정할 부분」까지 함께 점검합니다.':''));return;}
  bot('확인할 곳 '+L.length+'건입니다. 누르면 그 칸으로 옮겨 드립니다.<ol class="kh-ol">'+L.slice(0,8).map(function(x){return '<li>'+esc(x.t.slice(0,120))+'</li>';}).join('')+'</ol>',
    L.slice(0,6).map(function(x,i){return {l:(i+1)+'번으로 이동',k:x.click?'elclick':'el',v:reg(x.el)};}));
}
function menuHere(){var id=curId();bot('지금 화면은 <b>'+esc(curTitle())+'</b>입니다. '+esc(DESC[id]||'')+'<br>'+esc(NEXT[id]||'')+'<span class="kh-meta">'+esc(ORDER)+'</span>',[{l:'전체 메뉴 보기',k:'say',v:'전체 메뉴'}]);}
function menuAll(){
  var M=portal()?KIFNAV.menu():[{g:'영업 도구',items:[['compare','상품 비교'],['ai','AI보장분석 기본형'],['ai2','AI보장분석 고급형'],['arcbox','내 자료함'],['hypo','대표 상품 가설'],['concept','이달의 컨셉']]},{g:'공지 · 시상',items:[['news','보험사 소식지'],['sched','상품 개정 일정'],['award','시상 공지']]},{g:'교육 · 연계',items:[['edu','온라인 교육센터'],['policy','약관 분석'],['calc','금융계산기'],['car','자동차 비교견적'],['sangjo','상조 서비스']]}];
  bot(M.filter(function(g){return g.g!=='홈'&&g.g!=='관리자'&&g.g!=='내 정보';}).map(function(g){return '<b>'+esc(g.g)+'</b><ul class="kh-ul">'+g.items.map(function(it){return '<li>'+esc(it[1])+(DESC[it[0]]?': '+esc(DESC[it[0]]):'')+'</li>';}).join('')+'</ul>';}).join('')+'<span class="kh-meta">'+esc(ORDER)+'</span>',
    [{l:'상품 비교',k:'nav',v:'compare'},{l:'AI보장분석 기본형',k:'nav',v:'ai'},{l:'내 자료함',k:'nav',v:'arcbox'}]);
}
function whatsNew(){fetch(BASE+'version.json?t='+Date.now(),{cache:'no-store'}).then(function(r){return r.json();}).then(function(v){
  var H=(v.history||[]).slice(0,3);bot('최근 바뀐 것 '+H.length+'가지입니다.<ul class="kh-ul">'+H.map(function(h){var t=String(h.text);return '<li>'+esc(h.date)+' · '+esc(t.slice(0,110))+(t.length>110?'…':'')+'</li>';}).join('')+'</ul>');}).catch(function(){bot('업데이트 내역을 불러오지 못했습니다.');});}

/* ---------- 고객·출력물 (이 기기 안에서만 찾는다) ---------- */
function custs(){var a=ls('fc_ai_customers');return Array.isArray(a)?a:[];}
function advClients(){var s=ls('cov-planner-v1');return s&&Array.isArray(s.clients)?s.clients:[];}
function custMatch(q){var n=norm(q).replace(/고객|님|자료|찾아|보여|줘|정보|리포트|보관본|출력물|제안서|의/g,'');if(n.length<2)return [];
  return custs().filter(function(c){var nm=norm(c.name);return nm&&nm.length>=2&&(n.indexOf(nm)>=0||nm.indexOf(n)===0);});}
function ageOf(c){var r=String(c.rrn6||'').replace(/\D/g,'');if(r.length<6)return '';var y=+r.slice(0,2),g=String(c.rrn7||'').charAt(0),full=(g==='3'||g==='4'||(g===''&&y<=new Date().getFullYear()%100))?2000+y:1900+y;return (new Date().getFullYear()-full)+'세';}
function custFind(cs){
  if(!cs.length){var all=custs();bot(all.length?'이 기기에 고객 '+all.length+'명이 있습니다. 이름을 함께 적어 주세요. 예: 「홍길동 고객 보여줘」.':'이 기기에는 아직 기본형 고객 자료가 없습니다.',all.slice(0,4).map(function(c){return {l:c.name+' 고객',k:'say',v:c.name+' 고객'};}));return;}
  cs.slice(0,2).forEach(function(c){
    var K=c.contracts||[],old=K.filter(function(k){return k.kind!=='신규';}),nw=K.filter(function(k){return k.kind==='신규';}),sum=function(L){return L.reduce(function(s,k){return s+(+k.premium||0);},0);};
    var adv=advClients().filter(function(x){return x.customer&&norm(x.customer.name)===norm(c.name);}).length;
    bot('<b>'+esc(c.name)+'</b> '+esc(ageOf(c))+'<ul class="kh-ul"><li>기존 계약 '+old.length+'건, 월 '+won(sum(old))+'</li><li>신계약 '+nw.length+'건'+(nw.length?', 월 '+won(sum(nw)):'')+'</li><li>첨부 자료 '+(c.files||[]).length+'개, 1단계 분석 '+(c.ai1?'있음':'아직 없음')+'</li><li>마지막 수정 '+esc(c.updated||c.createdAt||'—')+'</li>'+(adv?'<li>고급형 상담에도 같은 이름이 있습니다</li>':'')+'</ul><span class="kh-meta">이 기기 안의 자료만 찾았습니다. 밖으로 보내지 않습니다.</span>',
      [{l:'기본형에서 열기',k:'cust',v:c.id,main:1}].concat(adv?[{l:'고급형 열기',k:'nav',v:'ai2'}]:[]));
    arcList(c.name);
  });
}
function arcList(name){var A=window.KIFARC;if(!A){bot('보관본(리포트·제안서)은 포털의 「내 자료함」에서 볼 수 있습니다.',[{l:'내 자료함',k:'nav',v:'arcbox'}]);return;}
  A.list().then(function(L){L=(L||[]).filter(function(x){return norm(x.cname)===norm(name);}).slice(0,4);if(!L.length){bot(esc(name)+' 고객의 보관본(리포트·제안서)은 아직 없습니다.');return;}
    bot(esc(name)+' 고객의 보관본 '+L.length+'건입니다. 「보기·인쇄」를 누르면 열리고, 열린 창에서 인쇄할 수 있습니다.<ul class="kh-ul">'+L.map(function(x){return '<li>'+esc(x.title||x.kind)+', '+esc(String(x.at||'').slice(0,16).replace('T',' '))+'</li>';}).join('')+'</ul>',
      L.map(function(x,i){return {l:(i+1)+'번 보기·인쇄',k:'arc',v:x.id};}));}).catch(function(){});}

/* ---------- 오늘 할 일 ---------- */
function today(){
  var C=custs(),now=Date.now(),lines=[];
  var old=C.filter(function(c){var t=Date.parse(String(c.updated||c.createdAt||'').replace(/\./g,'-').replace(' ','T'));return t&&now-t>30*864e5&&!c.ai1;}).slice(0,3);
  if(old.length)lines.push('분석을 마치지 않은 채 30일 넘게 둔 고객: '+old.map(function(c){return c.name;}).join(', '));
  fetch(BASE+'content.json?t='+now,{cache:'no-store'}).then(function(r){return r.json();}).catch(function(){return {};}).then(function(c){
    var d=new Date(),ym=d.getFullYear()*12+d.getMonth(),up=(c.sched||[]).filter(function(x){var m=String(x.d||'').match(/(20\d{2})\D(\d{1,2})/);if(!m)return false;var v=+m[1]*12+(+m[2]-1);return v>=ym&&v<=ym+1;}).slice(0,3);
    if(up.length)lines.push('다가오는 상품 일정: '+up.map(function(x){return x.d+' '+x.co+' '+x.k;}).join(' / '));
    var A=window.KIFARC;return (A?A.list():Promise.resolve([])).then(function(L){var o=(L||[]).filter(function(x){return now-Date.parse(x.at)>90*864e5;}).length;if(o)lines.push('90일 지난 보관본 '+o+'건: 다시 상담할 고객이 있는지 확인해 보세요.');});
  }).catch(function(){}).then(function(){
    bot(lines.length?'오늘 챙겨 볼 일입니다.<ul class="kh-ul">'+lines.map(function(l){return '<li>'+esc(l)+'</li>';}).join('')+'</ul>':'오늘 따로 챙길 일은 찾지 못했습니다.',
      [{l:'상품 개정 일정',k:'nav',v:'sched'},{l:'사망보장 필요액 계산기',k:'calc',v:'death|사망보장 필요액'},{l:'은퇴자금 계산기',k:'calc',v:'retire|은퇴자금'}]);});
}

/* ---------- 선택: 내 AI에게 자유 질문 (보내기 전에 보여 준다) ---------- */
function aiReady(){try{return !!(window.KIFAI&&KIFAI.chosen()&&KIFAI.cfg().mode==='ai');}catch(e){return false;}}
function mask(t){var s=String(t||''),N=custs().map(function(c){return c.name;}).concat(advClients().map(function(x){return x.customer&&x.customer.name;}));N.forEach(function(nm){if(nm&&nm.length>=2)s=s.split(nm).join('○○○');});
  s=s.replace(/([가-힣]{2,4})(?=\s*(?:고객|님|씨|사장|대표))/g,'○○○');
  return s.replace(/0\d{1,2}[-\s.)]?\d{3,4}[-\s.]?\d{4}/g,'(연락처 뺌)').replace(/\b\d{6}\b/g,'(생년월일 뺌)').replace(/\d{6}[-\s]?[1-4]\d{6}/g,'(주민번호 뺌)').replace(/[\w.+-]+@[\w-]+\.[\w.]+/g,'(메일 뺌)');}
function aiPreview(q){var m=mask(q);S.aiq=m;save();
  bot('내 AI('+esc(provName(prov()))+')에게 아래 글만 보냅니다. 고객 이름·연락처는 뺐고, 고객 파일·자료는 보내지 않습니다.<span class="kh-quote">'+esc(m)+'</span>',[{l:'이대로 보내기',k:'aisend',v:'',main:1},{l:'보내지 않기',k:'say0',v:''}]);}
function aiSend(){var m=S.aiq;if(!m)return;S.aiq='';save();bot('내 AI에게 묻는 중입니다.');
  var p='너는 보험 GA 영업지원 포털 「한보금on 활동지원」의 사용 안내 도우미다. FC의 질문에 한국어로 3문장 이내로 답하라. 과장 표현·확정 수익 표현은 쓰지 않는다. 모르면 모른다고 한다. 답은 JSON 하나만: {"answer":"..."}\n질문: '+m;
  KIFAI.ask(p).then(function(r){var a=r&&(r.answer||r.text)||'';bot((a?esc(a):'답을 받지 못했습니다.')+'<span class="kh-meta">내 AI의 답입니다. 사실 확인 후 쓰세요.</span>');}).catch(function(e){var t='';try{t=KIFAI.err(e);}catch(x){t='답을 받지 못했습니다.';}bot(esc(t));});}

/* ---------- 관리자에게 알리기 (화면 이름·단계·오류 문구·파일 형식만) ---------- */
function report(t){
  var s=curId()==='ai'?basicStep():null,ext='',clean;t=String(t||'');
  if(t.charAt(0)==='@'){var pp=t.slice(1).split('|');clean=pp[0];ext=pp[1]||'';}
  else{ext=(t.match(/\.(pdf|xlsx?|csv|jpe?g|png|webp|hwpx?)\b/i)||[])[1]||'';
  clean=mask(t.replace(/다른 이름:\s*[^\s,)]+/g,'다른 이름:(뺌)').replace(/"[^"]*"|「[^」]*」|'[^']*'/g,'(파일·이름 뺌)').replace(/자료 속 이름\([^)]*\)/g,'자료 속 이름(뺌)').replace(/이 고객\([^)]*\)/g,'이 고객(뺌)').replace(/[^\n"「」]*\.(pdf|xlsx?|csv|jpe?g|png|webp|hwpx?)\b/gi,'(파일 이름 뺌)')).slice(0,200);}
  var txt='[한보금on 도우미 문제 알림]\n화면: '+curTitle()+(s!=null&&STEPN[s]?'\n단계: '+STEPN[s]:'')+'\n오류 문구: '+(clean||'(직접 적어 주세요)')+(ext?'\n파일 형식: '+ext.toLowerCase():'')+'\n(고객 이름·파일 내용은 넣지 않았습니다)';
  S.rep=txt;save();
  bot('관리자에게 보낼 내용입니다. 고객 정보와 파일 내용은 넣지 않았습니다.<pre class="kh-pre">'+esc(txt)+'</pre>',[{l:'복사하기',k:'repcopy',v:'',main:1}].concat(CFG.reportTo?[{l:'메일로 보내기',k:'repmail',v:''}]:[]));
}

/* ---------- 버튼 동작 ---------- */
function reduce(){return window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;}
function flash(el){try{el.scrollIntoView({block:'center',behavior:reduce()?'auto':'smooth'});}catch(e){}if(el.focus)try{el.focus({preventScroll:true});}catch(e){}el.classList.add('kh-flash');setTimeout(function(){el.classList.remove('kh-flash');},1800);}
function lost(){bot('화면이 바뀌어 그 자리를 다시 찾지 못했습니다. 「지금 화면 문제 찾기」나 「입력 점검」을 다시 눌러 주세요.');}
function toPaste(){
  if(!window.KIFAI){toPortal('#go=home');return;}
  KIFAI.open();
  wait(function(){return find1('.kai-ov [data-kai-p="paste"]');},4000).then(function(b){b.click();return wait(function(){var s=find1('.kai-ov [data-kai="save"]');return s&&vis(s)?s:null;},4000);})
   .then(function(s){s.click();bot('복사·붙여넣기 방식으로 바꿨습니다. 이제 같은 버튼(「다시 읽기」 등)을 누르면 AI 창에 질문을 붙여넣어 답을 받아 옵니다. 키 없이도 됩니다.');})
   .catch(function(){bot('열린 「내 AI 등록」 창에서 「복사·붙여넣기」를 고르고 「이 방식으로 저장」을 눌러 주세요.');});
}
function pickCust(){var id=S.pick;if(!id||!portal())return;wait(function(){return document.querySelector('#aiApp [data-a="pick"][data-id="'+id+'"]');},6000).then(function(b){S.pick=null;save();b.click();}).catch(function(){S.pick=null;save();});}
var ACT={
  nav:function(v){goPage(v);},
  tool:function(v){var r=R.filter(function(x){return x.tool===v;})[0];bot('「'+esc(r?r.t:v)+'」'+eul(r?r.t:v)+' 엽니다.');openTool(v,null,null);},
  calc:function(v){var p=String(v).split('|');openCalc(p[0],p[1]||'');},
  say:function(v){send(v);},say0:function(){bot('보내지 않았습니다.');},
  el:function(v){var e=REG[v];if(e&&e.isConnected)flash(e);else lost();},
  elclick:function(v){var e=REG[v];if(e&&e.isConnected){flash(e);setTimeout(function(){e.click();},reduce()?0:350);}else lost();},
  kai:function(){if(window.KIFAI)KIFAI.open();else toPortal('#go=home');},
  paste:toPaste,report:report,
  repcopy:function(){var t=S.rep||'';(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){bot('복사했습니다. 관리자 단톡방이나 메일에 붙여넣어 보내 주세요.');}).catch(function(){bot('자동 복사가 막혔습니다. 위 상자의 글을 길게 눌러 복사해 주세요.');});},
  repmail:function(){location.href='mailto:'+encodeURIComponent(CFG.reportTo)+'?subject='+encodeURIComponent('[한보금on] 도우미 문제 알림')+'&body='+encodeURIComponent(S.rep||'');},
  arc:function(v){if(window.KIFARC)KIFARC.open(v);else goPage('arcbox');},
  cust:function(v){S.pick=v;save();goPage('ai');pickCust();},
  aiask:aiPreview,aisend:aiSend,
  reload:function(){save();location.reload();},
  view:function(){setOpen(false);var w=toolWin(),f=portal()&&KIFNAV.frame();if(f)flash(f);try{var r=w&&w.document.getElementById('result');if(r)r.scrollIntoView({block:'start'});}catch(e){}}
};

/* ---------- 화면 그리기 ---------- */
var css=''+
'#kifHelp{--kh-navy:#0f2340;--kh-navy-2:#1d3557;--kh-gold:#cd9b34;--kh-gold-2:#e6cf97;--kh-gold-ink:#7c5916;--kh-paper:#f3f5f8;--kh-surface:#ffffff;--kh-ink:#18202e;--kh-muted:#5d6779;--kh-line:#e1e6ed;'+
'--kh-font:"IBM Plex Sans KR",system-ui,-apple-system,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;--kh-font-h:"Gothic A1","IBM Plex Sans KR","Malgun Gothic",sans-serif;'+
'--kh-sh:0 2px 4px rgba(15,35,64,.18),0 10px 24px -8px rgba(15,35,64,.45);--kh-b:16px;--kh-r:16px;position:fixed;right:var(--kh-r);bottom:calc(var(--kh-b) + env(safe-area-inset-bottom,0px));z-index:2147482000;font-family:var(--kh-font);font-size:15px;line-height:1.6;color:var(--kh-ink);word-break:keep-all;text-align:left}'+
'#kifHelp *{box-sizing:border-box}'+
'#kifHelp .kh-fab{position:relative;display:grid;place-items:center;width:64px;height:64px;border:0;padding:0;margin:0;border-radius:50%;cursor:pointer;background:var(--kh-navy);box-shadow:var(--kh-sh),inset 0 0 0 2px var(--kh-gold);transition:transform .18s ease,box-shadow .18s ease}'+
'#kifHelp .kh-disc{display:grid;place-items:center;width:46px;height:46px;border-radius:50%;background:var(--kh-surface)}#kifHelp .kh-disc img{width:36px;height:36px;object-fit:contain;display:block}'+
'#kifHelp.v-B .kh-fab{width:auto;height:54px;border-radius:27px;padding:0 18px 0 6px;display:flex;gap:10px;color:var(--kh-surface);font-family:var(--kh-font-h);font-weight:800;font-size:16px;line-height:1.2;text-align:left;box-shadow:var(--kh-sh),inset 0 0 0 1.5px var(--kh-gold)}'+
'#kifHelp.v-B .kh-disc{width:42px;height:42px}#kifHelp.v-B .kh-disc img{width:32px;height:32px}#kifHelp .kh-lab{display:none}#kifHelp.v-B .kh-lab{display:block}#kifHelp .kh-lab small{display:block;font-family:var(--kh-font);font-weight:500;font-size:11.5px;color:var(--kh-gold-2)}'+
'#kifHelp.v-C .kh-fab{width:62px;height:62px;background:var(--kh-surface);border-radius:50% 50% 12px 50%}#kifHelp.v-C .kh-disc{width:44px;height:44px}#kifHelp.v-C .kh-disc img{width:40px;height:40px}'+
'#kifHelp .kh-fab:hover{transform:translateY(-3px)}#kifHelp.v-C .kh-fab:hover{transform:translateY(-3px) rotate(-3deg)}#kifHelp .kh-fab:active{transform:translateY(0) scale(.97)}'+
'#kifHelp button:focus-visible,#kifHelp input:focus-visible{outline:3px solid var(--kh-gold);outline-offset:2px}'+
'#kifHelp .kh-tip{position:absolute;right:calc(100% + 10px);top:50%;transform:translateY(-50%) translateX(4px);white-space:nowrap;background:var(--kh-navy);color:var(--kh-surface);font-family:var(--kh-font);font-weight:500;font-size:13px;line-height:1.4;padding:7px 11px;border-radius:8px;opacity:0;pointer-events:none;transition:opacity .16s ease,transform .16s ease}'+
'#kifHelp .kh-fab:hover .kh-tip,#kifHelp .kh-fab:focus-visible .kh-tip{opacity:1;transform:translateY(-50%) translateX(0)}#kifHelp.open .kh-tip{display:none}'+
'#kifHelp .kh-dot{position:absolute;right:-4px;top:-4px;min-width:22px;height:22px;padding:0 6px;border-radius:11px;background:var(--kh-gold);color:var(--kh-navy);font-size:12px;font-weight:700;line-height:22px;text-align:center;box-shadow:0 0 0 2px var(--kh-surface)}'+
'#kifHelp .kh-win{position:absolute;right:0;bottom:calc(100% + 12px);width:min(384px,calc(100vw - 24px));height:min(580px,calc(100vh - 120px));display:flex;flex-direction:column;background:var(--kh-surface);border:1px solid var(--kh-line);border-radius:16px;box-shadow:0 18px 48px -12px rgba(15,35,64,.45);overflow:hidden}'+
'#kifHelp .kh-win[hidden]{display:none}'+
'#kifHelp .kh-hd{display:flex;align-items:center;gap:10px;background:var(--kh-navy);color:var(--kh-surface);padding:11px 12px 11px 14px;border-bottom:2px solid var(--kh-gold)}'+
'#kifHelp .kh-hd .kh-disc{width:36px;height:36px;flex:none}#kifHelp .kh-hd .kh-disc img{width:28px;height:28px}'+
'#kifHelp .kh-hd b{display:block;font-family:var(--kh-font-h);font-weight:800;font-size:16px;line-height:1.3}#kifHelp .kh-hd .s{display:block;font-size:12px;line-height:1.4;color:var(--kh-gold-2)}'+
'#kifHelp .kh-x{margin-left:auto;background:transparent;border:1px solid rgba(255,255,255,.4);color:var(--kh-surface);border-radius:8px;padding:4px 10px;font:inherit;font-size:13px;cursor:pointer}#kifHelp .kh-x:hover{background:var(--kh-navy-2)}'+
'#kifHelp .kh-log{flex:1;overflow:auto;padding:14px 12px 6px;background:var(--kh-paper);overscroll-behavior:contain}'+
'#kifHelp .kh-m{margin:0 0 10px;display:flex;flex-direction:column;align-items:flex-start}#kifHelp .kh-m.me{align-items:flex-end}'+
'#kifHelp .kh-b{max-width:92%;background:var(--kh-surface);border:1px solid var(--kh-line);border-radius:4px 12px 12px 12px;padding:9px 12px;font-size:14.5px}'+
'#kifHelp .kh-m.me .kh-b{background:var(--kh-navy);color:var(--kh-surface);border-color:var(--kh-navy);border-radius:12px 4px 12px 12px}'+
'#kifHelp .kh-meta{display:block;margin-top:6px;font-size:13px;color:var(--kh-muted)}#kifHelp .kh-quote{display:block;margin:6px 0 2px;padding:6px 9px;border-left:3px solid var(--kh-gold);background:var(--kh-paper);font-size:13px;color:var(--kh-ink)}'+
'#kifHelp .kh-ol,#kifHelp .kh-ul{margin:6px 0 0;padding-left:20px}#kifHelp .kh-ol li,#kifHelp .kh-ul li{margin:2px 0}'+
'#kifHelp .kh-pre{white-space:pre-wrap;font-family:var(--kh-font);font-size:13px;background:var(--kh-paper);border:1px solid var(--kh-line);border-radius:8px;padding:8px;margin:6px 0 0;user-select:all}'+
'#kifHelp .kh-acts{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px;max-width:92%}'+
'#kifHelp .kh-a{border:1px solid var(--kh-navy);background:var(--kh-surface);color:var(--kh-navy);border-radius:999px;padding:5px 12px;font:inherit;font-size:13.5px;font-weight:600;cursor:pointer;transition:background-color .15s ease,color .15s ease}'+
'#kifHelp .kh-a.main{background:var(--kh-navy);color:var(--kh-surface)}#kifHelp .kh-a:hover{background:var(--kh-navy-2);color:var(--kh-surface)}#kifHelp .kh-a:active{transform:translateY(1px)}#kifHelp .kh-a:disabled{opacity:.45;cursor:default}'+
'#kifHelp .kh-quick{display:flex;flex-wrap:wrap;gap:6px;padding:8px 12px;border-top:1px solid var(--kh-line);background:var(--kh-surface);scrollbar-width:thin}'+
'#kifHelp .kh-q{flex:none;border:1px solid var(--kh-line);background:var(--kh-paper);color:var(--kh-ink);border-radius:999px;padding:5px 11px;font:inherit;font-size:13px;cursor:pointer}#kifHelp .kh-q:hover{border-color:var(--kh-gold);color:var(--kh-gold-ink)}'+
'#kifHelp .kh-in{display:flex;gap:6px;padding:8px 10px 10px;margin:0;background:var(--kh-surface)}'+
'#kifHelp .kh-in input{flex:1;min-width:0;border:1px solid var(--kh-line);border-radius:10px;padding:9px 11px;font:inherit;font-size:15px;color:var(--kh-ink);background:var(--kh-surface)}#kifHelp .kh-in input::placeholder{color:var(--kh-muted)}'+
'#kifHelp .kh-in button{border:0;border-radius:10px;background:var(--kh-navy);color:var(--kh-surface);font:inherit;font-weight:700;padding:0 14px;cursor:pointer}#kifHelp .kh-in button:hover{background:var(--kh-navy-2)}'+
'.kh-flash{outline:3px solid #cd9b34!important;outline-offset:3px!important}'+
'@media (max-width:760px){#kifHelp{--kh-r:12px}#kifHelp .kh-fab{width:56px;height:56px}#kifHelp .kh-disc{width:40px;height:40px}#kifHelp .kh-disc img{width:31px;height:31px}#kifHelp.v-B .kh-fab{height:50px}#kifHelp.v-B .kh-lab small{display:none}'+
'#kifHelp .kh-win{position:fixed;left:8px;right:8px;width:auto;bottom:calc(var(--kh-b) + 70px + env(safe-area-inset-bottom,0px));height:min(72vh,560px)}#kifHelp .kh-tip{display:none}}'+
'@media (prefers-reduced-motion:reduce){#kifHelp .kh-fab,#kifHelp .kh-tip,#kifHelp .kh-a{transition:none}#kifHelp .kh-fab:hover,#kifHelp.v-C .kh-fab:hover{transform:none}}'+
'@media print{#kifHelp{display:none!important}}';
var root,log,inp;
function build(){
  if(!document.querySelector('link[href*="Gothic+A1"]')){var lk=document.createElement('link');lk.rel='stylesheet';lk.href='https://fonts.googleapis.com/css2?family=Gothic+A1:wght@700;800&family=IBM+Plex+Sans+KR:wght@400;500;600;700&display=swap';document.head.appendChild(lk);}
  var st=document.createElement('style');st.id='kifHelpCss';st.textContent=css;document.head.appendChild(st);
  root=document.createElement('div');root.id='kifHelp';root.className='kh v-'+(S.icon||CFG.icon||'A');
  var em=BASE+'emblem.png?v=5';
  root.innerHTML='<section class="kh-win" role="dialog" aria-label="한보금on 도우미" hidden>'+
    '<header class="kh-hd"><span class="kh-disc"><img src="'+em+'" alt=""></span><div><b>한보금on 도우미</b><span class="s">고객 자료는 이 기기 밖으로 보내지 않습니다</span></div><button type="button" class="kh-x">닫기</button></header>'+
    '<div class="kh-log" aria-live="polite"></div>'+
    '<div class="kh-quick" role="group" aria-label="자주 쓰는 질문">'+['지금 화면 문제 찾기','입력 점검','다음에 할 일','메뉴 안내','고객 찾기','오늘 할 일'].map(function(t){return '<button type="button" class="kh-q">'+t+'</button>';}).join('')+'</div>'+
    '<form class="kh-in" autocomplete="off"><input type="text" maxlength="200" placeholder="예: 보험료 낮은 종신보험 보여줘" aria-label="도우미에게 물어보기"><button type="submit">보내기</button></form></section>'+
    '<button type="button" class="kh-fab" aria-label="한보금on 도우미 열기" aria-expanded="false"><span class="kh-disc"><img src="'+em+'" alt=""></span><span class="kh-lab">도우미<small>화면 이동·문제 해결</small></span><span class="kh-tip">무엇을 도와드릴까요?</span><span class="kh-dot" hidden></span></button>';
  document.body.appendChild(root);
  log=root.querySelector('.kh-log');inp=root.querySelector('.kh-in input');
  root.querySelector('.kh-fab').addEventListener('click',function(){setOpen(!S.open);});
  root.querySelector('.kh-x').addEventListener('click',function(){setOpen(false);root.querySelector('.kh-fab').focus();});
  root.querySelector('.kh-in').addEventListener('submit',function(e){e.preventDefault();var v=inp.value.trim();if(!v)return;inp.value='';send(v);});
  root.querySelectorAll('.kh-q').forEach(function(b){b.addEventListener('click',function(){send(b.textContent);});});
  log.addEventListener('click',function(e){var b=e.target.closest('.kh-a');if(!b)return;var m=S.msgs[+b.getAttribute('data-m')],a=m&&m.a&&m.a[+b.getAttribute('data-i')];if(!a)return;me(a.l);var f=ACT[a.k];if(f)f(a.v);});
  root.addEventListener('keydown',function(e){if(e.key==='Escape'&&S.open){setOpen(false);root.querySelector('.kh-fab').focus();}});
  paint();setOpen(S.open,true);
}
function paint(){if(!log)return;log.innerHTML=S.msgs.map(function(m,mi){return '<div class="kh-m '+(m.w==='me'?'me':'')+'"><div class="kh-b">'+(m.w==='me'?esc(m.t):m.t)+'</div>'+
  (m.a&&m.a.length?'<div class="kh-acts">'+m.a.map(function(a,i){return '<button type="button" class="kh-a'+(a.main?' main':'')+'" data-m="'+mi+'" data-i="'+i+'">'+esc(a.l)+'</button>';}).join('')+'</div>':'')+'</div>';}).join('');
  log.scrollTop=log.scrollHeight;}
function push(m){S.msgs.push(m);if(S.msgs.length>40)S.msgs=S.msgs.slice(-40);save();paint();}
function bot(html,acts){push({w:'bot',t:html,a:(acts||[]).filter(Boolean)});}
function me(t){push({w:'me',t:t});}
function send(t){me(t);try{handle(t);}catch(e){bot('처리하지 못했습니다. 다시 말씀해 주세요.');}}
function setOpen(o,init){S.open=!!o;save();if(!root)return;var w=root.querySelector('.kh-win'),f=root.querySelector('.kh-fab');w.hidden=!S.open;root.classList.toggle('open',S.open);f.setAttribute('aria-expanded',String(S.open));f.setAttribute('aria-label',S.open?'한보금on 도우미 닫기':'한보금on 도우미 열기');
  if(S.open){if(!S.msgs.length)greet();paint();if(!init)setTimeout(function(){inp.focus();},30);}}
function greet(){bot('무엇을 도와드릴까요? 하고 싶은 일을 말씀하시면 그 화면으로 옮겨 드립니다.<ul class="kh-ul"><li>「보험료 낮은 종신보험 보여줘」</li><li>「스캔본을 못 읽어요」, 「키가 만료됐대요」</li><li>「홍길동 고객 보여줘」, 「상속세 계산」</li></ul><span class="kh-meta">답은 규칙표로 만들어 어떤 AI를 쓰시든 같습니다. 고객 자료는 이 기기 밖으로 보내지 않습니다.</span>',
  [{l:'지금 화면 문제 찾기',k:'say',v:'지금 화면 문제 찾기'},{l:'메뉴 안내',k:'say',v:'메뉴 안내'}]);}

/* 화면이 바뀌면 이어서 안내한다: 「○○ 화면으로 왔습니다. 다음은 …」 */
var lastArr={t:'',at:0};
function nextOf(id){if(id==='compare'&&(KIND==='tool'||(portal()&&KIFNAV.openTool())))return '위쪽 조건 버튼을 바꾸면 순위가 바로 다시 계산됩니다. 1위 상품은 가입 전 설계서로 꼭 확인하세요.';return NEXT[id]||DESC[id]||'하고 싶은 일을 말씀해 주세요.';}
function arrived(){
  var a=S.arrive;S.arrive=null;save();var id=curId(),t=curTitle(),now=Date.now();
  if(lastArr.t===t&&now-lastArr.at<4000){if(S.after)pollTool();if(S.pick)pickCust();return;}
  lastArr={t:t,at:now};
  if(a&&now-a.at<60000)bot('<b>'+esc(t)+'</b> 화면으로 왔습니다. 다음은 '+esc(nextOf(id)));
  else if(S.open)bot('<b>'+esc(t)+'</b> 화면입니다. '+esc(nextOf(id)));
  if(S.after)pollTool();if(S.pick)pickCust();
}

/* 버튼이 다른 고정 버튼(맨 위로·하단 버튼·작게 보기)을 가리지 않게 올린다 */
function place(){
  if(!root)return;var b=16;if(document.body.classList.contains('adv-full'))b=72;
  root.style.setProperty('--kh-b',b+'px');
  var f=root.querySelector('.kh-fab'),r=f.getBoundingClientRect(),hit=0;
  [[r.left+6,r.top+6],[r.right-6,r.bottom-6],[r.left+r.width/2,r.top+r.height/2]].forEach(function(p){
    (document.elementsFromPoint?document.elementsFromPoint(p[0],p[1]):[]).forEach(function(el){if(root.contains(el)||el===document.body||el===document.documentElement)return;
      var cs=getComputedStyle(el);if(cs.position!=='fixed'&&cs.position!=='sticky')return;var er=el.getBoundingClientRect();if(er.width>innerWidth*.6||er.height>innerHeight*.5)return;if(cs.pointerEvents==='none'||+cs.opacity===0)return;
      hit=Math.max(hit,innerHeight-er.top+10);});});
  if(hit>b)root.style.setProperty('--kh-b',Math.min(hit,innerHeight*.5)+'px');
}
/* 짧은 안내(토스트)는 금방 사라지니 나올 때 기억해 둔다 */
var WATCHED=[];
function watchToasts(doc){if(!doc||!doc.body||WATCHED.indexOf(doc)>=0)return;WATCHED.push(doc);try{var mo=new MutationObserver(function(){doc.querySelectorAll('#toast,.toast').forEach(function(t){var x=(t.textContent||'').trim();if(x&&vis(t)&&!TOASTS.some(function(y){return y.t===x;}))TOASTS.push({t:x,at:Date.now()});});});mo.observe(doc.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['hidden','class']});}catch(e){}}
function badge(){if(!root)return;var F=[];try{F=scan().filter(function(f){return !f.rule||!f.rule.sel;});}catch(e){}var d=root.querySelector('.kh-dot'),tip=root.querySelector('.kh-tip');
  d.hidden=!F.length;d.textContent=F.length;tip.textContent=F.length?'문제 '+F.length+'건을 찾았습니다. 눌러서 해결하세요':'무엇을 도와드릴까요?';}

function visible(){if(KIND!=='portal')return true;var a=document.getElementById('app');return !!(a&&!a.hidden);}
function start(){
  try{localStorage.removeItem(HK);}catch(e){}
  if(!document.body)return;
  if(!visible()){setTimeout(start,800);return;}
  build();
  fetch(BASE+'content.json?t='+Date.now(),{cache:'no-store'}).then(function(r){return r.ok?r.json():{};}).catch(function(){return {};}).then(function(c){var h=c&&c.helper;if(!h)return;
    if(h.reportTo)CFG.reportTo=String(h.reportTo);if(/^[ABC]$/.test(h.icon||'')&&!S.icon){CFG.icon=h.icon;root.className=root.className.replace(/v-[ABC]/,'v-'+h.icon);}
    (h.rules||[]).forEach(function(x){if(!x||!x.id)return;var r=FIX.filter(function(y){return y.id===x.id;})[0];if(r){if(x.t)r.t=x.t;if(x.why)r.why=x.why;if(Array.isArray(x.steps))r.steps=x.steps;}
      else if(x.t&&(x.re||x.q)){try{FIX.push({id:x.id,t:x.t,re:x.re?new RegExp(x.re):null,q:x.q||[],why:x.why||'',steps:x.steps||[]});}catch(e){}}});}).catch(function(){});
  frames().forEach(function(D){watchToasts(D.d);});
  document.addEventListener('kif:page',function(){setTimeout(function(){frames().forEach(function(D){watchToasts(D.d);});arrived();},250);});
  document.addEventListener('load',function(e){if(e.target&&e.target.tagName==='IFRAME')setTimeout(function(){try{watchToasts(e.target.contentDocument);}catch(x){}if(S.after)pollTool();},300);},true);
  document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[target="_blank"]');if(a)try{if(new URL(a.href,location.href).origin===location.origin)handoff();}catch(x){}},true);
  setInterval(place,1500);addEventListener('resize',place);place();
  setInterval(badge,2500);
  if(S.arrive||S.after||S.pick)setTimeout(arrived,700);
}
window.KIFHELPER={send:send,open:function(){setOpen(true);},close:function(){setOpen(false);},icon:function(v){if(!/^[ABC]$/.test(v))return;S.icon=v;save();if(root)root.className=root.className.replace(/v-[ABC]/,'v-'+v);},scan:scan,rules:FIX,reset:function(){S={open:S.open,msgs:[],arrive:null};save();paint();}};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
