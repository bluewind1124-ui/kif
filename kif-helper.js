/* 한보금on 도우미 v2.8 (2026-12-31)
   v2.8: 매뉴얼 버전 표시 — files/manual/manual.json({sum:{ver,date},full:{ver,date}})을 읽어 「매뉴얼」 단추·고르기 창·도우미 답 버튼과
         화면의 [data-manv] 칸에 「요약본 v1.4 · 2026-12-31」처럼 붙임(사용자 요청 「개정되면 버전을 붙여 줘」). 매뉴얼을 다시 만들면 저절로 따라 바뀜.
   v2.7: 사용 매뉴얼 바로가기 단추(.kh-man) — 도우미 단추 바로 위에 붙어 스크롤해도 따라다님(사용자 요청 2026-12-31, 초기 안내용).
         누르면 「요약본(메뉴별 카드)·풀버전(화면 그림)」 고르기 → files/manual/ 새 창. 도우미 창을 열면 단추는 잠시 숨김. 끄려면 MAN_BTN=false.
   v2.6: 보안 보완(포털 v11.18) 답하기 — HOWTO idle(자동 로그아웃·「○분 · 연장」 버튼), news(업데이트 알림 창·다시 보기),
         a_block(관리자: 해촉·위촉 코드 삭제·정지 계정 바로 막기), 원격 지원 사칭 주의. 문제 해결 RULES idle_out·acct_block.
         「자동 로그아웃」, 「로그아웃 돼요」, 「업데이트 팝업」이라고만 말해도 바로 사용 방법으로 답함.
   v2.5: 「상품 비교 A4 출력·PDF 받기」 답하기 — HOWTO cmpprint(가로/세로 자동·넓은 표 열 나눔·휴대폰 인쇄 순서),
         「비교표 출력/인쇄/PDF」라고만 말해도 안내, 비교 화면이 열려 있으면 「지금 화면 A4 출력 열기」 단추로 출력 창을 바로 엶(KIFPRINT).
         문제 해결 RULES kprlib(PDF 도구를 불러오지 못함)·kprfail(PDF를 만들지 못함).
   v2.4: 「사용 매뉴얼」 답하기 — HOWTO manual(요약본·풀버전 두 버튼, files/manual/ 비공개 자료를 새 창), HOWTO에 doc2 필드.
   v2.3: 「API 필요 메뉴·모델별 안내」(HOWTO apimenu), 「API 충전·비용」 답하기 — HOWTO charge(구독≠API, AI별 충전 순서, 추천 모델 고객 1명 비용, docs/ai-cost-guide.html 새 창),
         문제 해결 RULES credit(credit balance is too low · 잔액 부족 · insufficient_quota). HOWTO에 doc 필드(설명서 버튼) 추가.
   v2.2: 「최근 업데이트」 답하기 — version.json의 업데이트 기록(history) 전체를 찾아 「뭐가 바뀌었어?」, 「약관 분석 업데이트」,
         「이번 달 바뀐 점」, 「지금 버전」에 날짜·버전과 함께 답함. 앞으로 포털을 고칠 때 version.json history에 한 줄 적으면
         도우미가 따로 고치지 않아도 그 변경을 답한다(사용자 규칙 2026-12-29 「모든 업그레이드·변동사항은 챗봇이 답할 수 있어야」).
         새 메뉴·새 사용법은 아래 SCR(화면 설명)·NAV(말→화면)·HOWTO(사용 방법)에도 함께 더할 것.
         사용 방법 추가: 원격 지원 요청·AI 모델 고르기·디자인 변경(v2·v3·v4 붉은 양)·담보별 표·보장분석 판단 기준(담보 사전·묶음 담보·
         보장 공백 비판·간병/요양 세부)·새 자료 맨 앞·최근 업데이트 보기, 약관 분석 v1.4 반영.
         관리자 전용 사용 방법(규칙 관리·활용도/AI 사용 기록·원본 자료 보기·회사 명단 자동 갱신·원격 지원 받기)은 관리자에게만 보임.
         문제 해결 규칙에 「AI 모델 이름 오류」 추가, 모든 문제 해결 답에 「원격 지원 요청」 버튼.
   v2.1: 인사말의 고정 호칭 「부장님」을 로그인한 사람 이름(「○○님, 안녕하세요」)으로 바꿈. 이름을 모르면 「안녕하세요」.
   v2.0: 「사용 방법」 안내 15가지, 「~하려고 해」 같은 말로 화면 열기 보강(보험금 계산기·계산기 고르기),
         포털에 올라온 자료 찾기(교육자료·컨셉·가설·소식지·일정·시상·스크립트 자료실·담보 사전·원픽·비교 자료),
         「제일 싼 암 진단비」 같은 가격 질문은 올라온 비교 자료(3대질병·담보별 비교견적)에서 출처·기준일과 함께 답함.
         내 AI(API 키)가 있으면 못 알아들은 말만 AI가 메뉴·자료를 고름(숫자는 포털 계산).
   v1.1: 버튼 그림을 안경 쓴 로봇 「챗봇」 아이콘(chatbot.png, 시안 A 남색·금색)으로 바꿈.
   화면 오른쪽 아래 챗봇 버튼으로 여는 「한보금on 도우미」 챗봇. 모든 화면에 이 파일 하나를 넣는다.
   - 화면을 옮겨도 대화·창 열림 상태가 이어진다(sessionStorage, 이 탭 안에서만).
   - 말뜻 풀이·문제 해결은 AI 없이 규칙표로 한다. 그래서 FC가 어떤 AI를 쓰든 같은 답이 나간다.
   - 고객 자료·파일 내용은 이 기기 밖으로 보내지 않는다. 고객 찾기도 이 브라우저에 저장된 자료만 본다.
   - 관리자는 content.json의 helperRules로 문제 해결 규칙을 더하거나 고칠 수 있다(같은 id면 바꾸기).
   - 포털 안 틀(iframe)로 열린 비교 도구·계산기·고급형에서는 버튼을 띄우지 않고, 도우미가 맡긴 조건(정렬·탭)만 맞춘다.
   window.KIFHELPER = { open, close, ask, content, version } */
(function(){
'use strict';
if(window.KIFHELPER)return;
var VER='2.8';
var MAN_BTN=true,MANUAL={sum:'files/manual/한보금on_통합사용매뉴얼_요약본.html',full:'files/manual/한보금on_메뉴별_활용설명서.html'};
var me=document.currentScript&&document.currentScript.src;
var ROOT=me?new URL('./',me).href:new URL('./',location.href).href;
var SK='kh_s',PK='kh_preset',GK='kh_go',RK='kh_rules';
var inFrame=false;try{inFrame=window.top!==window&&window.top.location.origin===location.origin;}catch(e){inFrame=false;}
var sameOriginFrame=inFrame;
/* 고급형·비교 도구를 포털 밖 새 창으로 연 경우에는 버튼을 띄운다 */

/* ---------------- 작은 도구 ---------------- */
function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function ss(k,v){try{if(v===undefined){return JSON.parse(sessionStorage.getItem(k)||'null');}if(v===null)sessionStorage.removeItem(k);else sessionStorage.setItem(k,JSON.stringify(v));}catch(e){return null;}}
function ls(k){try{return JSON.parse(localStorage.getItem(k)||'null');}catch(e){return null;}}
function norm(t){return String(t||'').toLowerCase().replace(/[\s.,!?~·'"`「」()\[\]{}:;]/g,'');}
var CHO='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
function cho(t){return String(t||'').replace(/[가-힣]/g,function(c){return CHO[Math.floor((c.charCodeAt(0)-0xAC00)/588)];});}
function onlyCho(t){return /^[ㄱ-ㅎ\s]+$/.test(String(t||'').trim());}
function sleep(ms){return new Promise(function(r){setTimeout(r,ms);});}
function rel(){var p=decodeURIComponent(location.pathname),r=decodeURIComponent(new URL(ROOT).pathname);return p.indexOf(r)===0?p.slice(r.length):p.replace(/^\//,'');}
function vis(el){if(!el||!el.getClientRects().length)return false;var s=getComputedStyle(el);return s.visibility!=='hidden'&&s.display!=='none'&&+s.opacity!==0;}
/* 받침에 맞는 조사(을/를, 이/가) */
function jo(w,a,b){var c=String(w||'').trim().slice(-1).charCodeAt(0);if(c>=0xAC00&&c<=0xD7A3)return w+((c-0xAC00)%28?a:b);return w+a+'('+b+')';}
function won(n){return n==null||isNaN(n)?'—':Math.round(n).toLocaleString('ko-KR')+'원';}

/* ---------------- 화면 목록 · 설명 ----------------
   p: 포털 메뉴 id, tool: 상품 비교 도구(classic/), calc: 계산기 id, adv: 고급형 탭 */
var SCR={
  home:{n:'홈',w:'공지·소식지·시상과 자주 쓰는 메뉴 바로가기가 있는 첫 화면입니다.',nx:'하고 싶은 일을 말씀해 주시면 해당 화면으로 바로 옮겨 드립니다.'},
  compare:{n:'상품 비교',w:'비교 도구 6종(이번 달의 원픽, 생명보험 가이드북, 담보별 비교견적, 단기납 종신, 3대질병 진단비, 경영인 정기)을 고르는 화면입니다. 각 도구의 「A4 출력 · PDF」 버튼으로 비교 결과를 A4에 맞춰 PDF로 받거나 인쇄할 수 있습니다.',nx:'비교할 상품군을 누르거나 「제일 싼 종신보험」처럼 말씀해 주세요.'},
  ai:{n:'AI보장분석 기본형',w:'고객 증권·가입설계서를 올리면 AI가 담보를 읽어(관리자 담보 사전 먼저 확인) 기존 계약을 분석하고 제안서를 만듭니다. 계약·담보 확인표는 회사별/담보별 표로 볼 수 있고, 부족한 보장(주요치료비·반복 지급·간병·요양)은 불리한 점에 자동으로 씁니다.',st:['① 고객 정보','② 기존 계약 입력(증권·설계서 첨부)','③④ 옵션·샘플','⑤ 기계약 분석','⑥ 제안안 입력','⑦⑧ 제안서 옵션·샘플','⑨ 제안서'],nx:'자료를 못 읽거나 막히면 「문제 해결」을 눌러 주세요. 화면의 빨간 안내를 읽고 대처법을 알려 드립니다.'},
  ai2:{n:'AI보장분석 고급형',w:'보장·연금·자산 상담 설계, 제안서(시뮬레이션·발표 노트), 고객 리포트, 세법 기준표까지 다루는 깊은 분석 화면입니다.',st:['상담 설계','제안서','고객 리포트'],nx:'위쪽 탭(상담 설계 · 고객 리포트 · 자가진단 · 요청함 · 기준 설정)으로 단계를 옮깁니다.'},
  arcbox:{n:'내 자료함',w:'기본형·고급형에서 만든 리포트·제안서를 고객별·날짜별로 다시 보고 인쇄합니다. 이 기기에만 보관됩니다.',nx:'고객 이름을 말씀하시면 보관본을 찾아 드립니다.'},
  hypo:{n:'대표 상품 가설',w:'고객 유형별 대표 상품과 첫 화법을 모아 둔 화면입니다.'},
  concept:{n:'이달의 컨셉',w:'이번 달 영업 컨셉과 자료입니다.'},
  claimform:{n:'보험금 청구서',w:'보험사 41곳 청구서 양식을 보고 출력합니다. 주요 회사는 공통 칸에 한 번 입력하면 회사 양식에 자동으로 채웁니다.',nx:'고객 입력값은 저장하지 않고 화면을 떠나면 지웁니다.'},
  news:{n:'보험사 소식지',w:'보험사별 소식지를 최신순으로 봅니다.'},
  sched:{n:'상품 개정 일정',w:'소식지에서 뽑은 상품 개정·판매 중지 일정을 날짜순으로 봅니다.'},
  award:{n:'시상 공지',w:'진행 중인 시상·캠페인과 발표입니다.'},
  edu:{n:'온라인 교육센터',w:'교육센터 강의 목록과 새 강의입니다.'},
  policy:{n:'약관 분석',w:'공시실에서 약관을 찾아 붙이거나 약관 PDF를 올려 보장 범위·면책·감액 조항을 찾아 읽습니다. 간지·빈 쪽은 건너뛰고, 비밀번호 PDF는 비밀번호를 물어 열며, 내 AI 키가 있으면 그림·표 쪽도 AI가 직접 읽습니다.'},
  calc:{n:'금융계산기',w:'보험금 계산기(실손·자동차·산재)와 보장·노후·저축·세금·법인 상담 계산기입니다.',nx:'「상속세 계산기」처럼 말씀하시면 그 계산기를 바로 엽니다.'},
  uw:{n:'언더라이팅 인수기준',w:'병력·직업별 보험사 인수 기준을 찾는 화면입니다.'},
  car:{n:'자동차 비교견적',w:'자동차보험 비교견적 요청 화면입니다.'},
  sangjo:{n:'상조 서비스',w:'제휴 상조 서비스 안내입니다.'},
  remote:{n:'원격 지원 요청',w:'애니데스크를 받아 열고 화면의 9~10자리 주소를 관리자에게 보내면, 관리자가 내 화면을 보며 도와드립니다.',st:['애니데스크 받기(PC는 「AnyDesk.exe 바로 받기」 → 받은 파일 더블클릭, 설치 안 해도 열림)','화면에 보이는 9~10자리 주소 넣기','도움 필요한 일·짧은 메모 고르고 보내기','관리자가 연결하면 애니데스크 창에서 「수락」'],nx:'보낼 수 없으면 「카톡으로 보낼 글 복사」로 관리자에게 보내세요.'},
  me:{n:'내 정보 · 자료 보관',w:'비밀번호 변경과 고객 자료 보관(내 PC·내 클라우드에 파일로 저장·불러오기)을 합니다. 아래 「사용 매뉴얼」에서 포털 사용 매뉴얼(요약본·풀버전)을 열고, 「업데이트 소식 다시 보기」로 최근 바뀐 기능 알림 창을 다시 봅니다.'},
  admin:{n:'관리자 페이지',w:'한눈에(관리 메뉴판)·원격 지원·FC 계정(지사별 묶기)·활용도/AI 기록·자료 올리기·콘텐츠/AI 설정·상조/자동차 안내 탭으로 나뉜 관리 화면입니다.'},
  rules:{n:'규칙 관리',w:'포털 분야 14개의 말로 된 규칙·코드 규칙·관리 화면·수정 요청을 보고 고치는 관리자 메뉴입니다.'},
  covdict:{n:'담보 사전',w:'보험사마다 다른 담보 이름을 보장 영역·보장 치료·묶음 구성으로 정리하는 관리자 표입니다. AI보장분석이 항상 먼저 확인합니다.'},
  scriptlib:{n:'스크립트 자료실',w:'설명 스크립트 원본을 올리고 관리하는 관리자 메뉴입니다.'},
  cadmin:{n:'자료 관리',w:'자료 올리기·비교자료 업로드와 「원본 자료 보기」(메뉴별 기본 데이터 파일·원본에서 가져온 표)를 합니다.'},
  wholelife:{n:'단기납 종신보험 비교',w:'가입금액·납입기간·심사방식을 고르고 정렬 기준(월 보험료·환급률·사망보장·환급금)을 누르면 유리한 상품 3가지를 보여 줍니다. 화면 왼쪽 아래 「A4 출력 · PDF」 버튼으로 지금 결과를 A4 용지에 맞춰 PDF로 받거나 인쇄합니다(넓은 표는 가로).',st:['1 조건','2 정렬 기준','3 전체 상품 비교'],nx:'「7년납으로」, 「환급률 높은 순」처럼 말씀하시면 조건을 바꿔 드립니다.'},
  critical3:{n:'3대질병 진단비 비교',w:'암·뇌·심장 진단비 담보를 보험사별로 비교합니다. 화면 왼쪽 아래 「A4 출력 · PDF」 버튼으로 지금 결과를 A4 용지에 맞춰 PDF로 받거나 인쇄합니다(넓은 표는 가로).'},
  ceoterm:{n:'경영인 정기보험 비교',w:'경영인 정기보험 보험료·환급률을 비교합니다. 화면 왼쪽 아래 「A4 출력 · PDF」 버튼으로 지금 결과를 A4 용지에 맞춰 PDF로 받거나 인쇄합니다(넓은 표는 가로).'},
  nonlife:{n:'담보별 비교견적',w:'손해보험 담보별 보험료를 회사별로 비교합니다. 화면 왼쪽 아래 「A4 출력 · PDF」 버튼으로 지금 결과를 A4 용지에 맞춰 PDF로 받거나 인쇄합니다(넓은 표는 가로).'},
  life:{n:'생명보험 가이드북 비교',w:'종신·정기·연금·CI 등 18개 구분으로 생명보험 상품을 비교합니다. 화면 왼쪽 아래 「A4 출력 · PDF」 버튼으로 지금 결과를 A4 용지에 맞춰 PDF로 받거나 인쇄합니다(넓은 표는 가로).'},
  onepick:{n:'이번 달의 원픽',w:'상품군을 고르면 선정 상품의 타사 비교표와 선정 이유를 보여 줍니다. 화면 왼쪽 아래 「A4 출력 · PDF」 버튼으로 지금 결과를 A4 용지에 맞춰 PDF로 받거나 인쇄합니다(넓은 표는 가로).'},
  app:{n:'아이콘 설치 안내',w:'PC 바탕화면·휴대폰 홈 화면에 포털 아이콘을 만드는 안내입니다.'},
  claim:{n:'보험금 청구서',w:'보험사 청구서 양식을 보고 출력합니다.'},
  uwpage:{n:'언더라이팅 인수기준',w:'병력·직업별 인수 기준을 찾습니다.'},
  adv:{n:'AI보장분석 고급형',w:'보장·연금·자산 상담 설계, 제안서, 고객 리포트 화면입니다.'}
};
var TOOLS={wholelife:1,critical3:1,ceoterm:1,nonlife:1,life:1,onepick:1};
var ADV_TABS={plan:'상담 설계',report:'고객 리포트',diag:'자가진단',inbox:'요청함',criteria:'기준 설정',proposal:'제안서',analysis:'보장 분석'};
var CALCS=[
  ['death','사망보장 필요액 계산기',/사망보장|사망보험금.*필요|필요.*사망/],['ci','중대질병 필요자금 계산기',/중대질병|암.*필요자금|ci계산/],['ltc','간병·장기요양 필요액 계산기',/간병|장기요양|요양/],
  ['kid','자녀보험 필요액 계산기',/자녀보험|어린이|태아/],['fit','적정 보험료 진단 계산기',/적정.*보험료|보험료.*적정|보험료.*진단/],['termwl','정기 vs 종신 비교 계산기',/정기.*종신|종신.*정기/],
  ['med','의료비 부담 계산기',/의료비/],['refund','환급률·연환산 수익률 계산기',/환급률.*계산|연환산|수익률.*환급/],['renew','갱신형 보험료 증가 계산기',/갱신/],
  ['retire','은퇴자금 계산기',/은퇴자금|노후자금.*얼마|은퇴.*계산|(노후|은퇴).*(얼마|필요)/],['annuity','연금 수령액 계산기',/연금.*수령액|연금.*얼마/],['draw','노후자금 인출 기간 계산기',/인출/],
  ['irp','연금저축·IRP 세액공제 계산기',/irp|연금저축|세액공제/],['nps','국민연금 수령 시기 비교 계산기',/국민연금/],['crevasse','은퇴 크레바스 계산기',/크레바스/],['pillar','3층 연금 점검 계산기',/3층/],
  ['sev','퇴직금 계산기',/퇴직금(?!.*임원)/],['sevtax','퇴직소득세 계산기',/퇴직소득세/],['fv','미래가치 계산기',/미래가치|목돈/],['pv','현재가치 계산기',/현재가치/],['comp','복리 vs 단리 계산기',/복리|단리/],
  ['goal','목표자금 월 저축액 계산기',/목표자금|월저축/],['loan','대출 상환 계산기',/대출/],['cagr','연평균 수익률 계산기',/연평균|cagr/],['real','물가 반영 실질가치 계산기',/물가|실질가치/],
  ['emer','비상자금 진단 계산기',/비상자금|비상금/],['opp','기회비용 계산기',/기회비용/],['inh','상속세 계산기',/상속/],['gift','증여세 계산기',/증여/],['inc','종합소득세 계산기',/종합소득세|종소세/],
  ['fin','금융소득 종합과세 계산기',/금융소득/],['four','4대보험 계산기',/4대보험|사대보험/],['corp','법인세 계산기',/법인세/],['loanint','가지급금 인정이자 계산기',/가지급금/],
  ['exec','임원 퇴직금 한도 계산기',/임원.*퇴직|임원퇴직/],['keyman','키맨 리스크 계산기',/키맨/],['stock','비상장주식 가치 계산기',/비상장/]
];

/* ---------------- 말 → 화면 이동 규칙표 ---------------- */
function slots(q){var s={},c=[];
  var m=q.match(/(5|7|10)\s*년\s*납?/);if(m){s.pay=m[1]+'년납';c.push(s.pay);}
  if(/5\s*천|오천|5,?000\s*만/.test(q)){s.amount='5천만원';c.push('5천만원');}else if(/3\s*천|삼천|3,?000\s*만/.test(q)){s.amount='3천만원';c.push('3천만원');}
  if(/간편|유병/.test(q)){s.review='간편심사';c.push('간편심사');}else if(/일반심사/.test(q)){s.review='일반심사';c.push('일반심사');}
  s.clicks=c;return s;}
var NAV=[
  {id:'claimcalc',re:/(실손|실비).*(보험금|얼마|계산)|보험금.*(계산|얼마)|(자동차|교통)\s*사고.*(합의|보험금|계산)|합의금|산재|근재|배상\s*책임/,go:function(q){var h=/자동차|교통|합의금/.test(q)?['car','자동차보험']:/산재|근재|배상/.test(q)?['work','산재·근재·배상책임']:['silson','실손의료비'];return {p:'calc',claimc:h[0],name:'보험금 계산기 · '+h[1]};}},
  {id:'wl_cheap',re:/(종신|단기납).*(싼|저렴|최저|가성비|보험료.*(낮|적|싸)|제일.*낮)|(싼|저렴|최저).*(종신|단기납)/,go:function(q){var s=slots(q);return {tool:'wholelife',clicks:s.clicks.concat(['월 보험료']),sum:'wl',why:'월 보험료 낮은 순'};}},
  {id:'wl_rr',re:/(종신|단기납).*(환급률|환급.*(높|좋|많))|(환급률|환급.*높).*(종신|단기납)/,go:function(q){var s=slots(q);return {tool:'wholelife',clicks:s.clicks.concat(['환급률']),sum:'wl',why:'환급률 높은 순'};}},
  {id:'wl_death',re:/(종신|단기납).*사망.*(높|많|큰)/,go:function(q){var s=slots(q);if(!s.amount)s.clicks.unshift('5천만원');return {tool:'wholelife',clicks:s.clicks.concat(['사망보장금']),sum:'wl',why:'사망보장금 높은 순'};}},
  {id:'wholelife',re:/단기납|종신/,go:function(q){var s=slots(q);return {tool:'wholelife',clicks:s.clicks,sum:s.clicks.length?'wl':''};}},
  {id:'critical3',re:/3대|삼대|암뇌심|진단비/,go:{tool:'critical3'}},
  {id:'ceoterm',re:/경영인|ceo|대표.*정기|법인.*정기/,go:{tool:'ceoterm'}},
  {id:'nonlife',re:/담보별|손해보험|손보|비교견적(?!.*자동차)/,go:{tool:'nonlife'}},
  {id:'life',re:/생명보험|가이드북|생보/,go:{tool:'life'}},
  {id:'onepick',re:/원픽|이번달.*(추천|상품)|추천상품/,go:{tool:'onepick'}},
  {id:'calc',re:/계산/,go:function(q){var c=CALCS.filter(function(x){return x[2].test(q);})[0]||calcGuess(q);return c?{p:'calc',calc:c[0],name:c[1]}:{p:'calc'};}},
  {id:'calc2',re:/상속세|증여세|법인세|퇴직금|국민연금|4대보험|가지급금|비상장/,go:function(q){var c=CALCS.filter(function(x){return x[2].test(q);})[0];return c?{p:'calc',calc:c[0],name:c[1]}:{p:'calc'};}},
  {id:'ai2r',re:/고급형.*리포트|고객리포트|리포트/,go:{p:'ai2',adv:'report'}},
  {id:'ai2',re:/고급형|연금설계|자산설계|상담설계|노후설계/,go:{p:'ai2'}},
  {id:'ai',re:/보장분석|기본형|증권.*(분석|읽)|보장.*점검|기계약/,go:{p:'ai'}},
  {id:'arcbox',re:/자료함|보관본|지난.*(제안서|리포트)/,go:{p:'arcbox'}},
  {id:'hypo',re:/가설|첫화법|화법/,go:{p:'hypo'}},
  {id:'concept',re:/컨셉/,go:{p:'concept'}},
  {id:'claimform',re:/청구서|보험금청구|청구양식/,go:{p:'claimform'}},
  {id:'sched',re:/개정|판매중지|절판|일정/,go:{p:'sched'}},
  {id:'news',re:/소식지|보험사소식/,go:{p:'news'}},
  {id:'award',re:/시상|캠페인/,go:{p:'award'}},
  {id:'edu',re:/교육|강의/,go:{p:'edu'}},
  {id:'policy',re:/약관/,go:{p:'policy'}},
  {id:'uw',re:/언더|인수기준|인수|고지|병력/,go:{p:'uw'}},
  {id:'car',re:/자동차|차보험/,go:{p:'car'}},
  {id:'sangjo',re:/상조|장례/,go:{p:'sangjo'}},
  {id:'remote',re:/원격|애니\s?데스크|anydesk|화면\s?(공유|봐|보고)|도와\s?줄\s?사람|관리자.*(접속|연결)/i,go:{p:'remote'}},
  {id:'rules',re:/규칙\s*관리/,go:{p:'rules'},adm:1},
  {id:'stat',re:/활용도|사용\s*기록|ai\s*기록/i,go:{p:'admin',tab:'stat',name:'관리자 · 활용도 · AI 기록'},adm:1},
  {id:'acct',re:/fc\s*계정|계정\s*관리|계정\s*승인/i,go:{p:'admin',tab:'acct',name:'관리자 · FC 계정'},adm:1},
  {id:'source',re:/원본\s*자료/,go:{p:'cadmin',name:'자료 관리 · 원본 자료 보기'},adm:1},
  {id:'me',re:/내정보|비밀번호변경|백업|자료보관/,go:{p:'me'}},
  {id:'compare',re:/상품비교|비교/,go:{p:'compare'}},
  {id:'home',re:/^홈$|홈으로|첫화면|처음화면/,go:{p:'home'}}
];
/* 계산기 이름과 겹치는 낱말이 가장 많은 계산기(「노후에 얼마 필요한지 계산하려고 해」 → 은퇴자금) */
function calcGuess(q){var w=String(q).replace(/계산(기|하려고|하고|해|할|하는|좀)?|하려고|싶어|해\s*줘|해요|좀|얼마|나와|되는지|인지/g,' ').split(/\s+/).map(function(x){return norm(x).replace(/(을|를|이|가|은|는|의|에|로|으로)$/,'');}).filter(function(x){return x.length>=2;});
  var best=null,bs=0;CALCS.forEach(function(c){var nm=norm(c[1]),s=0;w.forEach(function(x){if(nm.indexOf(x)>=0)s+=2;else if(nm.indexOf(x.slice(0,2))>=0)s+=1;});if(s>bs){bs=s;best=c;}});return bs>=2?best:null;}
function tName(t){if(!t)return '';if(t.name)return t.name;if(t.tool)return SCR[t.tool].n;if(t.adv)return '고급형 · '+(ADV_TABS[t.adv]||'');return (SCR[t.p]||{}).n||'';}

/* ---------------- 문제 해결 규칙표 ----------------
   m: 화면 안내 문구나 FC 말에 맞는지 보는 규칙, c: 원인, f: 할 일(순서), a: 바로 할 수 있는 버튼 */
var RULES_DEF=[
  {id:'scan',t:'글자 없는 스캔본 PDF',m:'스캔|글자 정보가 없|글자 정보 없이|그림으로 (된|읽)|글자를 (거의 )?읽지 못|글자 없는|사진으로 찍은 pdf',c:'종이를 스캔하거나 사진으로 만든 PDF라 안에 글자 정보가 없습니다. 포털은 쪽을 그림으로 바꿔 AI에 보내는데, AI가 그림 속 표를 놓치거나 그림을 받지 못하는 경우가 있습니다.',f:['「문자 인식으로 다시 읽기」를 누르면 이 컴퓨터 안에서 글자를 읽어 낸 뒤(OCR) 그 글을 AI에 보냅니다. 파일은 밖으로 나가지 않습니다.','그래도 안 되면 보험사 앱·홈페이지에서 PDF 원본을 다시 받거나, 표가 보이게 밝고 반듯하게 사진을 찍어 올리세요.'],a:['ocr']},
  {id:'idle_out',t:'자동 로그아웃됨',m:'사용하지 않아.{0,30}자동으로 로그아웃|자동 로그아웃|다른 창에서 로그아웃',c:'정한 시간(기본 30분) 동안 포털 화면을 손대지 않아 고객 정보 보호를 위해 로그아웃되었습니다(또는 다른 창에서 로그아웃했습니다).',f:['다시 로그인하면 됩니다. 이 기기에 저장한 고객 자료는 그대로 있습니다.','고객 앞에서 오래 설명할 때는 끝나기 2분 전 뜨는 창의 「계속 사용 (연장)」이나 맨 위 「○분 · 연장」 버튼을 누르세요.']},
  {id:'acct_block',t:'계정 정지 · 회사 명단(위촉) 확인 안 됨',m:'회사 명단\\(위촉\\)에서 확인되지|회사 명단에서 확인되지 않는|사용이 정지된 계정|계정이 없습니다\\(삭제됨\\)',c:'계정이 정지·삭제되었거나, 회사 FC 명단에 이 사번(위촉 코드)이 없어 포털을 쓸 수 없습니다. 해촉·위촉 코드 변경 때 이렇게 됩니다.',f:['본사(관리자)에 사번과 이름을 알려 확인을 요청하세요.','새로 위촉되었거나 사번이 바뀌었다면 새 사번으로 「계정 신청」을 하세요.']},
  {id:'garbled',t:'글자가 깨진 PDF',m:'깨진|깨져|글자가 깨',c:'PDF 안의 글꼴 정보가 특이해서 글자가 기호로 깨져 나옵니다.',f:['「문자 인식으로 다시 읽기」로 그림에서 글자를 다시 읽습니다.','원본(PPT·엑셀·워드)이 있으면 원본을 올리는 편이 가장 정확합니다.'],a:['ocr']},
  {id:'empty',t:'계약·담보를 찾지 못함',m:'계약·담보를 찾지 못|기존 계약을 찾지 못|담보 표|empty_doc|글자나 표가 없',c:'자료에서 계약별 담보 표(담보명·가입금액)를 찾지 못했습니다. 영역별 합계만 있는 요약 자료이거나, 스캔본이라 표를 못 본 경우가 많습니다.',f:['자료에 계약별 담보 표가 있는지 확인하세요. 요약 보장분석만 있으면 증권이나 「계약별 보장내역」 쪽을 함께 올리세요.','스캔본이면 「문자 인식으로 다시 읽기」를 눌러 보세요.','그래도 안 되면 「엑셀 입력 양식」으로 직접 넣을 수 있습니다.'],a:['ocr','reread']},
  {id:'pdf_pw',t:'비밀번호가 걸린 PDF',m:'비밀번호가 걸린|암호',c:'보험사가 보낸 증권·설계서 PDF에 비밀번호가 걸려 있습니다.',f:['보통 고객 생년월일 6자리(예: 840520)입니다. 고객 정보에 생년월일을 넣으면 먼저 그 번호로 열어 봅니다.','비밀번호를 모르면 보험사 앱·홈페이지에서 PDF를 다시 받거나, 화면을 사진으로 찍어 올려도 됩니다.'],a:['reread']},
  {id:'pdf_bad',t:'손상된 파일',m:'손상|열 수 없는 파일|끝까지 받지 못',c:'파일이 손상되었거나 끝까지 내려받지 못한 파일입니다.',f:['카톡·메일에서 다시 내려받아 올리세요.','그래도 안 되면 PDF를 열어 화면을 사진(캡처)으로 올리세요.']},
  {id:'old_office',t:'옛 형식 파일(.hwp · .doc · .ppt)',m:'옛 형식|\\.hwp|\\.doc\\b|\\.ppt\\b|한글\\(\\.hwp\\)',c:'브라우저는 옛 형식 파일을 열지 못합니다.',f:['한글·워드·파워포인트에서 「다른 이름으로 저장 › PDF」(또는 .hwpx · .docx · .pptx)로 저장해 올리세요.']},
  {id:'too_big',t:'파일이 너무 큼',m:'너무 큽|60mb|너무 커서',c:'파일이 60MB를 넘거나 한 번에 보내기에 너무 큽니다.',f:['담보 표가 있는 쪽만 PDF로 따로 저장하거나, 해당 쪽을 사진으로 찍어 올리세요.']},
  {id:'heic',t:'아이폰 사진(HEIC)',m:'heic|아이폰 사진',c:'아이폰 기본 사진 형식(HEIC)을 이 브라우저가 바꾸지 못했습니다.',f:['아이폰 설정 › 카메라 › 포맷 › 「높은 호환성」으로 바꿔 다시 찍으세요.','또는 사진을 카톡으로 보내 받은 JPG를 올리세요.']},
  {id:'fmt',t:'읽을 수 없는 파일 형식',m:'unknown_fmt|tiff|그림 파일을 열지 못|형식이 맞지',c:'포털이 읽는 형식이 아닙니다.',f:['PDF · 엑셀 · 워드(.docx) · 한글(.hwpx) · 사진(JPG·PNG·HEIC) 중 하나로 저장해 올리세요.']},
  {id:'img_off',t:'지금 AI 연결로는 그림을 못 보냄',m:'그림\\(스캔 pdf·사진\\)을 보낼 수 없|사진·스캔 pdf를 ai에 보낼 수 없|images_unavailable',c:'지금 연결된 AI 방식으로는 그림(스캔 PDF·사진)을 보낼 수 없습니다.',f:['「문자 인식으로 다시 읽기」를 누르면 그림 대신 글자로 바꿔 보냅니다.','「내 AI 등록」에서 내 AI 키(Claude·ChatGPT·Gemini)를 등록하면 그림도 바로 읽습니다.'],a:['ocr','aiset']},
  {id:'credit',t:'AI 계정 잔액(크레딧) 부족',m:'credit balance|잔액.{0,6}부족|크레딧.{0,6}(부족|떨어|없)|no_credit|insufficient_quota|exceeded your current quota|billing_hard_limit|충전된 금액',c:'AI 회사 계정에 미리 충전한 금액(API 크레딧)이 떨어졌습니다. 월 구독(Claude Pro·ChatGPT Plus)과 API 크레딧은 다른 돈이라, 구독 중이어도 API는 따로 충전해야 합니다.',f:['Claude는 platform.claude.com › Billing › Buy credits, ChatGPT는 platform.openai.com › Billing, Gemini는 aistudio.google.com › Billing에서 충전합니다(처음 10~20달러 권장). 키는 다시 만들 필요 없습니다.','충전한 뒤 「대기 자료 이어 읽기」(또는 「다시 읽기」)를 누르세요.','얼마를 충전해야 하는지는 도우미에게 「API 충전 비용」이라고 물어보세요.'],a:['reread','aiset']},
  {id:'bad_key',t:'AI 키가 맞지 않거나 만료됨',m:'키가 맞지|키가 없|사용 권한이 없|bad_key|no_key|만료된 키|키.*만료|만료.*키|api.?key',c:'「내 AI」에 넣은 키가 틀렸거나, 기간이 끝났거나, 결제·사용 권한이 꺼졌습니다.',f:'KEY',a:['aiset','paste']},
  {id:'model',t:'AI 모델 이름 오류',m:'model_not_found|모델을 찾을 수 없|지원하지 않는 모델|없는 모델|모델 이름|model.{0,20}(not found|does not exist|deprecated|not supported)|종료된 모델',c:'저장해 둔 AI 모델 이름이 그 AI 회사에서 없어졌거나 바뀌었습니다(옛 모델은 회사가 종료함).',f:['「연결된 AI」 줄의 ⚙ 모델 고르기 버튼을 누르면 모델 목록이 바로 펼쳐집니다.','「추천」 모델을 고르거나 모델 칸을 비워 두면 보장분석에 맞춘 추천 모델(Claude claude-opus-5-5, ChatGPT gpt-6.2-sol, Gemini gemini-3.8-flash)을 씁니다.','저장한 뒤 「다시 읽기」를 누르세요.'],a:['model','reread']},
  {id:'rate',t:'AI 사용량 한도',m:'한도|rate_limited|429|너무 많은 요청',c:'무료 AI 키는 1분에 보낼 수 있는 양이 정해져 있습니다.',f:['1~2분 뒤 「다시 읽기」를 누르세요.','자주 걸리면 AI 회사 사이트에서 결제(유료 등급)를 켜면 풀립니다.'],a:['reread']},
  {id:'net',t:'인터넷·AI 회사 연결 실패',m:'연결하지 못|network|relay_down|일시적인 연결 오류|upstream',c:'인터넷이 끊겼거나 AI 회사 서버가 잠시 응답하지 않았습니다.',f:['인터넷 연결을 확인하고 잠시 뒤 「다시 읽기」를 누르세요.','계속 안 되면 「복사·붙여넣기」 방식으로 바꿔 진행할 수 있습니다.'],a:['reread','paste']},
  {id:'login',t:'로그인 만료',m:'로그인이 만료|로그인이 필요|다시 로그인|session_expired|로그인한 fc만',c:'포털 로그인(12시간) 또는 Claude 로그인이 끝났습니다.',f:['포털 맨 위 「로그아웃」 후 다시 로그인하세요. 고객 자료는 이 기기에 그대로 남아 있습니다.']},
  {id:'paste',t:'붙여넣은 AI 답을 못 가져옴',m:'ai 답을 찾지 못|붙여넣은 답|이번 단계에 맞는 모양|앞 단계에서 이미 넣은 답|wrong_shape|bad_json|표로 바꾸지 못',c:'복사한 글에 AI 답이 없거나, 앞 단계 답을 다시 넣었거나, 답 일부만 복사됐습니다.',f:['AI 답 맨 아래의 「복사」 아이콘을 눌러 답 전체를 복사한 뒤 다시 가져오세요.','지금 단계의 「질문 복사」를 다시 눌러 새 질문을 AI에 보내고, 그 새 답을 가져오세요.','계속 안 되면 다른 AI(예: Claude)로 바꿔 보세요.']},
  {id:'cut',t:'AI 답이 중간에 잘림',m:'중간에 잘렸|invalid_json|담보가 매우 많',c:'담보가 아주 많아 AI 답이 한도에서 잘렸습니다.',f:['「다시 읽기」를 누르세요.','계약별로 나눈 PDF(쪽 나누기)로 올리면 확실합니다.'],a:['reread']},
  {id:'dup',t:'신계약 중복',m:'신계약이 두 번|중복|같은 보험사·상품·보험료',c:'같은 보험사·상품·보험료의 신계약이 두 번 잡혔습니다. 같은 설계서를 두 번 올렸거나, 자료 안에 같은 표가 두 번 있는 경우입니다.',f:['② 기존 계약 입력(신규) 화면에서 겹친 계약 하나를 「계약 삭제」로 지우세요.','실제로 두 건을 가입하는 것이면 「중복 가입 맞음」을 누르세요.'],a:['step2']},
  {id:'name',t:'자료 속 이름이 고객과 다름',m:'자료 속 이름|다른 고객|이 고객 자료가 맞는지',c:'파일 이름이나 자료 속 이름이 지금 고른 고객과 다릅니다. 다른 고객 자료가 섞였을 수 있습니다.',f:['자료를 열어 이름을 확인하세요.','맞는 자료면 계약 상자의 「이 고객 자료 맞음」을 누르고, 아니면 「삭제」하세요.']},
  {id:'nosrc',t:'자료에 없는 숫자·금지 표현',m:'자료에 없는 숫자|근거 없는|금지 표현|과장',c:'제안서 문장에 가입설계서·증권에 없는 숫자나 쓰면 안 되는 표현(확정 수익, 최고, 무조건 등)이 들어갔습니다.',f:['표시된 문장을 눌러 숫자를 가입설계서와 한 자리씩 대조하세요.','금지 표현은 「~할 수 있습니다」처럼 단정하지 않는 말로 바꾸세요.']},
  {id:'proscons',t:'유리·불리 항목 부족',m:'유리.{0,6}불리|불리한 점|장단점.*부족',c:'제안서의 유리한 점·불리한 점이 비어 있거나 한쪽만 있습니다. 불리한 점도 함께 안내해야 합니다.',f:['⑥ 제안안 입력에서 「다시 분석」을 누르거나 직접 한두 줄 더하세요.','해지·감액 시 불리한 점, 보험료 변화도 꼭 넣으세요.']},
  {id:'refresh',t:'원본 파일이 사라짐',m:'원본 파일이 사라|새로고침되어 멈|원본 파일은 저장하지',c:'포털은 고객 원본 파일을 저장하지 않습니다. 새로고침하거나 창을 닫으면 원본이 사라져 다시 읽을 수 없습니다.',f:['그 자료를 「삭제」한 뒤 같은 파일을 다시 첨부하세요.']},
  {id:'kprlib',t:'상품 비교 PDF 도구를 불러오지 못함',m:'pdf 도구를 불러오지 못|PDF 도구를 불러오지 못',c:'상품 비교 「A4 출력 · PDF」는 PDF를 만들 때 인터넷에서 PDF 도구(html2canvas·jsPDF)를 받아 옵니다. 인터넷이 끊겼거나 회사 보안 프로그램이 막으면 이 문구가 나옵니다.',f:['인터넷 연결을 확인하고 다시 누르세요.','급하면 같은 창의 「바로 인쇄」를 누르고 프린터에서 「PDF로 저장」을 고르면 PDF 파일이 만들어집니다.']},
  {id:'kprfail',t:'상품 비교 PDF를 만들지 못함',m:'pdf를 만들지 못|PDF를 만들지 못|바로 인쇄를 쓸 수 없',c:'화면이 아주 길거나(휴대폰 메모리 부족) 다른 창이 막아 PDF·인쇄 창을 만들지 못했습니다.',f:['다시 한 번 누르세요.','표 위의 회사 고르기(「전체」 대신 필요한 회사만)로 표를 줄인 뒤 받으세요.','휴대폰에서 안 되면 PC에서 같은 화면을 열어 받으세요.']},
  {id:'print',t:'인쇄·자료함 보관이 안 됨',m:'인쇄|팝업|자료함.*(실패|못)|보관.*(실패|못)|저장 공간',c:'브라우저가 새 창(팝업)을 막았거나, 이 기기의 저장 공간이 찼습니다.',f:['주소창 오른쪽의 팝업 차단 아이콘을 눌러 「항상 허용」한 뒤 다시 누르세요.','「내 자료함」에서 오래된 보관본을 지우면 저장 공간이 생깁니다.','인쇄 창에서 「PDF로 저장」을 고르면 파일로 남습니다.'],a:['arcbox']},
  {id:'required',t:'필수 칸 빠짐',m:'이름을 먼저|먼저 입력|필수|빈 칸|입력하세요',c:'다음 단계로 가려면 꼭 넣어야 하는 칸이 비어 있습니다.',f:['「입력 점검」을 누르면 빈 칸을 찾아 그 칸으로 옮겨 드립니다.'],a:['check']}
];
var KEYHELP={
  claude:['console.anthropic.com에 로그인 › 왼쪽 「API Keys」 › 「Create Key」로 새 키를 만듭니다.','「Plans & Billing」에서 크레딧(결제)이 남아 있는지 확인합니다. 크레딧이 0이면 키가 맞아도 안 됩니다.','포털 「내 AI 등록」 › Claude 칸에 새 키(sk-ant-로 시작)를 붙여넣고 저장합니다.'],
  gemini:['aistudio.google.com에 구글 계정으로 로그인 › 「Get API key」 › 「API 키 만들기」를 누릅니다.','키(AIza 또는 AQ.로 시작)를 복사합니다. 오래 안 쓴 키는 꺼질 수 있어 새로 만드는 편이 빠릅니다.','포털 「내 AI 등록」 › Gemini 칸에 붙여넣고 저장합니다.'],
  openai:['platform.openai.com/api-keys에 로그인 › 「Create new secret key」를 누릅니다.','Billing에서 결제 수단·잔액을 확인합니다.','포털 「내 AI 등록」 › ChatGPT 칸에 새 키(sk-로 시작)를 붙여넣고 저장합니다.'],
  other:['「내 AI 등록」을 열어 지금 쓰는 AI의 키를 확인하세요.','키를 새로 받기 어려우면 「복사·붙여넣기」 방식을 고르면 키 없이 AI 사이트에 붙여넣어 진행할 수 있습니다.']
};
var RULES=RULES_DEF.slice();
function loadRules(extra){RULES=RULES_DEF.slice();if(!Array.isArray(extra))return;
  extra.forEach(function(r){if(!r||!r.id)return;var i=-1;RULES.forEach(function(x,j){if(x.id===r.id)i=j;});
    var o={id:String(r.id),t:String(r.t||r.title||''),m:String(r.m||r.match||''),c:String(r.c||r.cause||''),f:Array.isArray(r.f||r.fix)?(r.f||r.fix).map(String):[String(r.f||r.fix||'')],a:Array.isArray(r.a)?r.a:[]};
    if(i>=0)RULES[i]=Object.assign({},RULES[i],o);else RULES.push(o);});}
loadRules(ls(RK));
function ruleRe(r){try{return new RegExp(r.m,'i');}catch(e){return null;}}

/* ================= 틀(iframe) 안: 맡겨 둔 조건 맞추기 ================= */
function pageId(){
  var r=rel();
  if(r===''||r==='index.html')return 'portal';
  var m=r.match(/^classic\/([a-z0-9]+)\.html$/);if(m)return TOOLS[m[1]]?m[1]:'compare';
  if(/^calc\/claim/.test(r))return 'calc';
  if(/^calc\//.test(r))return 'calc';
  if(/^advanced\//.test(r))return 'adv';
  if(/^claim\//.test(r))return 'claim';
  if(/^uw\//.test(r))return 'uwpage';
  if(/^app\.html|^pc\.html|^phone\.html/.test(r))return 'app';
  return 'other';
}
var PID=pageId();
function findBtn(doc,label){
  var L=[].slice.call(doc.querySelectorAll('button,[role=tab],a.btn'));
  var nl=norm(label),best=null;
  L.forEach(function(b){if(!vis(b))return;var t=norm(b.textContent);if(!t)return;
    if(t===nl){best=b;return;}if(!best&&t.indexOf(nl)===0)best=b;});
  if(!best)L.forEach(function(b){if(!best&&vis(b)&&norm(b.textContent).indexOf(nl)>=0)best=b;});
  return best;}
async function applyPreset(){
  var p=ss(PK);if(!p||!p.t||Date.now()-p.at>60000)return;
  var t=p.t,mine=(t.tool&&t.tool===PID)||(t.calc&&PID==='calc')||(t.adv&&PID==='adv');
  if(!mine)return;ss(PK,null);
  await sleep(350);
  if(t.calc&&typeof window.openCalc==='function'){try{window.openCalc(t.calc);}catch(e){}}
  if(t.adv&&typeof window.go==='function'){try{window.go(t.adv);}catch(e){}}
  var done=[],miss=[];
  for(var i=0;i<(t.clicks||[]).length;i++){var b=findBtn(document,t.clicks[i]);if(b){if(b.getAttribute('aria-pressed')!=='true')b.click();done.push(t.clicks[i]);await sleep(160);}else miss.push(t.clicks[i]);}
  var res={kh:'res',sum:t.sum?summary(t):'',miss:miss};
  if(inFrame){try{window.top.postMessage(res,location.origin);}catch(e){}}else{arriveResult(res);}
}
/* 단기납 종신 비교: 정렬된 1~3위를 짧게 */
function summary(t){
  try{
    /* 비교 화면의 state·ranked()를 읽는다(같은 화면의 전역) */
    var st=(typeof state!=='undefined')?state:null,rk=(typeof ranked==='function')?ranked():null; /* eslint-disable-line no-undef */
    if(!st||!rk||!rk.length)return '<p>이 조건의 비교 자료가 없습니다. 조건을 바꿔 보세요.</p>';
    var crit=st.sort==='보험료'?'월 보험료 낮은 순':st.year+'년 시점 '+st.sort+' 높은 순';
    var val=function(r){if(st.sort==='보험료')return '월 '+won(r.monthly);var o=st.sort==='환급률'?r.rr:st.sort==='사망보장'?r.death:r.refund;var v=o?o[st.year]:null;return v==null?'—':st.sort==='환급률'?v.toFixed(1)+'%':Math.round(v).toLocaleString('ko-KR')+'만원';};
    var hd=document.querySelector('header p'),basis=(hd&&hd.textContent.match(/(\d+세\s*[남여]자?)/)||[])[1]||'';
    var uw=(hd&&hd.textContent.match(/기준일\s*([\d.]+)/)||[])[1]||'';
    var mon=(window.KIFCMP&&KIFCMP.month)||'',upd=((document.body.textContent||'').match(/최종\s*업데이트\s*([\d.]+\d)/)||[])[1]||'';
    var cond=st.amount+' · '+st.pay+(st.amount==='3천만원'?' · '+st.review:'');
    var h='<p><b>'+esc(cond)+'</b>, '+esc(crit)+'입니다.</p><ol class="kh-rank">';
    rk.slice(0,3).forEach(function(r){h+='<li><b>'+esc(r.co)+'</b>'+(r.prod?' <span>'+esc(r.prod)+'</span>':'')+'<em>'+esc(val(r))+'</em></li>';});
    h+='</ol><p class="kh-src">기준: '+(mon?esc(mon)+' 비교자료':'한국보험금융 단기납 종신 비교자료')+(upd?' (최종 업데이트 '+esc(upd)+')':'')+(uw?' (U/W 기준일 '+esc(uw)+')':'')+(basis?' · '+esc(basis)+' 기준':'')+'. 나이·성별·가입금액에 따라 순위가 달라질 수 있으니 고객 조건으로 설계서를 꼭 확인하세요.</p>';
    return h;
  }catch(e){return '';}
}

if(sameOriginFrame){
  /* 포털 틀 안: 버튼은 띄우지 않는다 */
  var runF=function(){applyPreset();};
  if(document.readyState==='complete')runF();else addEventListener('load',runF);
  window.KIFHELPER={frame:true,version:VER};
  return;
}

/* ================= 맨 위 창: 버튼 · 대화창 ================= */
var S=ss(SK)||{open:false,m:[],last:''};if(!Array.isArray(S.m))S.m=[];
function save(){if(S.m.length>60)S.m=S.m.slice(-60);ss(SK,S);}
function inPortal(){return !!(window.KIFNAV&&KIFNAV.ready&&KIFNAV.ready());}
function curScr(){
  if(PID==='portal'){var c=window.KIFNAV&&KIFNAV.cur?KIFNAV.cur():'';if(c==='compare'&&KIFNAV.tool&&KIFNAV.tool())return KIFNAV.tool();return c||'login';}
  return PID;}
function scrName(id){return id==='login'?'로그인':(SCR[id]||{}).n||document.title||'이 화면';}

/* ---------- 스타일 ---------- */
function css(){
  if(document.getElementById('khCss'))return;
  if(!document.querySelector('link[href*="Gothic+A1"]')){var l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Gothic+A1:wght@800&family=IBM+Plex+Sans+KR:wght@400;500;700&display=swap';document.head.appendChild(l);}
  var s=document.createElement('style');s.id='khCss';
  s.textContent=[
  '.kh{--kh-navy:#0F2340;--kh-navy2:#1D3557;--kh-navy3:#2E4A72;--kh-gold:#CD9B34;--kh-goldl:#E6CF97;--kh-goldbg:#FBF4E3;--kh-goldt:#7C5916;--kh-ink:#18202E;--kh-ink2:#3D4757;--kh-mute:#667185;--kh-line:#E1E6ED;--kh-bg:#F3F5F8;--kh-bad:#A3182E;--kh-good:#1E6B4F;--kh-f:"IBM Plex Sans KR","Malgun Gothic",sans-serif;--kh-h:"Gothic A1","IBM Plex Sans KR",sans-serif}',
  '.kh,.kh *{box-sizing:border-box}',
  '.kh-fab{position:fixed;right:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:2147483000;width:76px;height:76px;border-radius:50%;padding:0;cursor:pointer;background:transparent;border:0;box-shadow:0 6px 18px rgba(15,35,64,.35);display:block;transition:transform .18s ease,box-shadow .18s ease,bottom .2s ease}',
  '.kh-fab img{width:100%;height:100%;display:block;border-radius:50%;pointer-events:none}',
  '.kh-fab:hover{transform:translateY(-3px) scale(1.04);box-shadow:0 10px 24px rgba(15,35,64,.42)}',
  '.kh-fab:focus-visible{outline:3px solid var(--kh-gold);outline-offset:3px}',
  '.kh-tip{position:fixed;z-index:2147483000;right:102px;background:var(--kh-navy);color:#fff;font:500 13px/1.4 var(--kh-f);padding:8px 12px;border-radius:4px;white-space:nowrap;opacity:0;transform:translateX(6px);pointer-events:none;transition:opacity .15s ease,transform .15s ease}',
  '.kh-fab:hover+.kh-tip,.kh-fab:focus-visible+.kh-tip{opacity:1;transform:none}',
  '.kh-fab[aria-expanded="true"]+.kh-tip{display:none}',
  '.kh-pn{position:fixed;right:16px;z-index:2147483001;width:min(392px,calc(100vw - 24px));height:min(620px,calc(100vh - 120px));background:#fff;border:1px solid var(--kh-line);border-radius:8px;box-shadow:0 18px 48px rgba(15,35,64,.28);display:flex;flex-direction:column;overflow:hidden;font:400 14px/1.6 var(--kh-f);color:var(--kh-ink)}',
  '.kh-pn[hidden]{display:none}',
  '.kh-hd{background:var(--kh-navy);color:#fff;display:flex;align-items:center;gap:10px;padding:10px 12px;border-bottom:3px solid var(--kh-gold)}',
  '.kh-hd img{width:40px;height:40px;border-radius:50%}',
  '.kh-hd b{font:800 16px/1.2 var(--kh-h);display:block}.kh-hd small{color:var(--kh-goldl);font-size:12px}',
  '.kh-hd .kh-x{margin-left:auto;background:transparent;border:1px solid rgba(255,255,255,.35);color:#fff;border-radius:4px;width:32px;height:32px;cursor:pointer;font-size:16px;line-height:1}',
  '.kh-hd .kh-x:focus-visible,.kh-hd .kh-new:focus-visible{outline:2px solid var(--kh-gold);outline-offset:2px}',
  '.kh-hd .kh-new{background:transparent;border:0;color:var(--kh-goldl);font:500 12px var(--kh-f);cursor:pointer;padding:4px 6px}',
  '.kh-where{background:var(--kh-bg);color:var(--kh-ink2);font-size:12.5px;padding:6px 12px;border-bottom:1px solid var(--kh-line)}',
  '.kh-where b{color:var(--kh-navy)}',
  '.kh-log{flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:10px;background:#fff;overscroll-behavior:contain}',
  '.kh-m{max-width:92%;padding:9px 12px;border-radius:8px;word-break:keep-all;overflow-wrap:anywhere}',
  '.kh-m p{margin:0 0 6px}.kh-m p:last-child{margin:0}',
  '.kh-b{background:var(--kh-bg);align-self:flex-start;border-top-left-radius:2px}',
  '.kh-u{background:var(--kh-navy);color:#fff;align-self:flex-end;border-top-right-radius:2px}',
  '.kh-sep{align-self:center;font-size:12px;color:var(--kh-mute);border-top:1px solid var(--kh-line);padding-top:4px;width:100%;text-align:center}',
  '.kh-m ol,.kh-m ul{margin:4px 0 6px;padding-left:20px}.kh-m li{margin:2px 0}',
  '.kh-rank{list-style:none;padding:0!important}.kh-rank li{display:flex;flex-wrap:wrap;gap:4px 8px;align-items:baseline;border-bottom:1px solid var(--kh-line);padding:5px 0}.kh-rank li:first-child b{color:var(--kh-navy)}',
  '.kh-rank li span{color:var(--kh-mute);font-size:12px;flex:1 1 100%;order:3}.kh-rank em{font-style:normal;font-weight:700;margin-left:auto;color:var(--kh-ink)}.kh-rank li:first-child em{color:var(--kh-goldt)}',
  '.kh-rank li::before{counter-increment:kr;content:counter(kr) "위";font-weight:700;color:var(--kh-mute);font-size:12px;min-width:26px}.kh-rank{counter-reset:kr}',
  '.kh-src{font-size:12px;color:var(--kh-mute)}',
  '.kh-upd{border:1px solid var(--kh-line);border-radius:8px;padding:6px 8px;margin:6px 0}.kh-upd summary{cursor:pointer;font-size:13px;line-height:1.45}.kh-upd p{margin:6px 0 0;font-size:13px;line-height:1.55}',
  '.kh-find{list-style:decimal;padding-left:20px!important}.kh-find li{border-bottom:1px solid var(--kh-line);padding:4px 0}.kh-find li b{color:var(--kh-navy)}.kh-find em{font-style:normal;color:var(--kh-mute);font-size:12px;margin-left:6px}.kh-find .kh-s{display:block;color:var(--kh-ink2);font-size:12.5px}',
  '.kh-k{display:inline-block;font-size:11px;font-weight:700;color:var(--kh-goldt);background:var(--kh-goldbg);border:1px solid var(--kh-goldl);border-radius:3px;padding:0 5px;margin-right:5px;vertical-align:1px}',
  '.kh-cause{color:var(--kh-ink2)}.kh-err{background:#fff;border-left:3px solid var(--kh-bad);padding:6px 8px;margin:4px 0 8px;font-size:12.5px;color:var(--kh-bad)}',
  '.kh-acts{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}',
  '.kh-a{border:1px solid var(--kh-navy3);background:#fff;color:var(--kh-navy);border-radius:4px;padding:6px 10px;font:500 13px/1.3 var(--kh-f);cursor:pointer;text-align:left}',
  '.kh-a.p{background:var(--kh-navy);color:#fff;border-color:var(--kh-navy)}',
  '.kh-a.g{background:var(--kh-goldbg);border-color:var(--kh-gold);color:var(--kh-goldt)}',
  '.kh-a:hover{background:var(--kh-navy2);color:#fff}.kh-a:focus-visible{outline:2px solid var(--kh-gold);outline-offset:2px}',
  '.kh-quick{display:flex;gap:6px;overflow-x:auto;padding:8px 12px 0;border-top:1px solid var(--kh-line);scrollbar-width:thin}',
  '.kh-quick button{flex:0 0 auto;border:1px solid var(--kh-line);background:var(--kh-bg);color:var(--kh-ink2);border-radius:4px;padding:5px 9px;font:500 12.5px var(--kh-f);cursor:pointer}',
  '.kh-quick button:hover{border-color:var(--kh-navy3);color:var(--kh-navy)}.kh-quick button:focus-visible{outline:2px solid var(--kh-gold)}',
  '.kh-in{display:flex;gap:6px;padding:8px 12px 12px;align-items:flex-end}',
  '.kh-in textarea{flex:1;resize:none;border:1px solid var(--kh-line);border-radius:4px;padding:8px 10px;font:400 14px/1.45 var(--kh-f);color:var(--kh-ink);max-height:96px;min-height:40px}',
  '.kh-in textarea:focus-visible{outline:2px solid var(--kh-navy3);outline-offset:0}',
  '.kh-in button{height:40px;border-radius:4px;border:0;cursor:pointer;font:700 14px var(--kh-f)}',
  '.kh-send{background:var(--kh-navy);color:#fff;padding:0 14px}.kh-send:focus-visible,.kh-mic:focus-visible{outline:2px solid var(--kh-gold);outline-offset:2px}',
  '.kh-mic{width:40px;background:var(--kh-bg);color:var(--kh-navy);border:1px solid var(--kh-line)!important;display:grid;place-items:center}',
  '.kh-mic svg{width:18px;height:18px}.kh-mic.on{background:var(--kh-bad);color:#fff}',
  '.kh-note{font-size:11.5px;color:var(--kh-mute);padding:0 12px 8px;margin-top:-4px}',
  '.kh-man{position:fixed;right:30px;bottom:calc(102px + env(safe-area-inset-bottom,0px));z-index:2147483000;width:48px;height:48px;border-radius:50%;padding:0;cursor:pointer;background:var(--kh-navy);color:#fff;border:2px solid var(--kh-gold);box-shadow:0 4px 14px rgba(15,35,64,.35);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;font:700 10px/1 var(--kh-f);transition:transform .18s ease,bottom .2s ease}',
  '.kh-man svg{width:20px;height:20px}.kh-man:hover{transform:translateY(-2px) scale(1.05)}.kh-man:focus-visible{outline:3px solid var(--kh-gold);outline-offset:3px}',
  '.kh-man[hidden],.kh-mm[hidden]{display:none!important}',
  '.kh-mm{position:fixed;right:88px;z-index:2147483001;background:#fff;border:1px solid var(--kh-line);border-radius:8px;box-shadow:0 12px 32px rgba(15,35,64,.28);padding:10px;width:236px;font:400 13px/1.5 var(--kh-f);color:var(--kh-ink)}',
  '.kh-mm b{display:block;color:var(--kh-navy);font-size:14px;margin:0 0 6px}.kh-mm button{display:block;width:100%;text-align:left;margin:6px 0 0;padding:9px 11px;border-radius:6px;border:1px solid var(--kh-line);background:#fff;cursor:pointer;font:600 13.5px/1.4 var(--kh-f);color:var(--kh-navy)}',
  '.kh-mm button.g{background:var(--kh-gold);border-color:var(--kh-gold);color:#fff}.kh-mm button small{display:block;font-weight:400;font-size:11.5px;opacity:.85}.kh-mm button:hover{filter:brightness(.96)}.kh-mm p{margin:8px 0 0;font-size:11.5px;color:#5b6474}',
  '@media (max-width:640px){.kh-man{width:44px;height:44px;right:22px}.kh-mm{right:72px}}',
  '@media (max-width:640px){.kh-fab{width:64px;height:64px;right:12px}.kh-tip{display:none}.kh-pn{right:0;left:0;width:auto;bottom:0!important;height:min(78vh,620px);border-radius:12px 12px 0 0}}',
  '@media (prefers-reduced-motion:reduce){.kh-fab,.kh-tip,.kh-man{transition:none}.kh-fab:hover,.kh-man:hover{transform:none}}',
  '@media print{.kh-fab,.kh-tip,.kh-pn,.kh-man,.kh-mm{display:none!important}}'
  ].join('\n');
  document.head.appendChild(s);
}

/* ---------- 화면 만들기 ---------- */
var W={};
var MIC='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
/* 매뉴얼 버전표: 매뉴얼을 다시 만들 때 build.py·summary.py가 files/manual/manual.json을 함께 만든다 */
var MANV=null,MANW=[];
function manVer(cb){if(MANV){cb(MANV);return;}MANW.push(cb);if(MANW.length>1)return;
  fetch(new URL('files/manual/manual.json',ROOT).href+'?_='+Date.now(),{cache:'no-store'}).then(function(r){return r.ok?r.json():null;}).catch(function(){return null;})
  .then(function(j){MANV=j||{};var L=MANW;MANW=[];L.forEach(function(f){try{f(MANV);}catch(e){}});});}
function manLabel(k){var m=MANV&&MANV[k];return m&&m.ver?m.ver:'';}
function manFill(root){manVer(function(M){(root||document).querySelectorAll('[data-manv]').forEach(function(el){var m=M[el.getAttribute('data-manv')];if(!m||!m.ver){el.textContent='';return;}
    var f=el.getAttribute('data-manf')||'vd';el.textContent=f==='v'?m.ver:f==='d'?(m.date?' · '+m.date+' 개정':''):m.ver+(m.date?' · '+m.date:'');});
  var h=HOWTO.filter(function(x){return x.id==='manual';})[0];if(h){if(M.sum&&M.sum.ver)h.docL='요약본 열기 '+M.sum.ver;if(M.full&&M.full.ver)h.doc2L='풀버전 열기 '+M.full.ver;}
  if(W.man&&M.sum&&M.full)W.man.title='사용 매뉴얼 — 요약본 '+(M.sum.ver||'')+' · 풀버전 '+(M.full.ver||'');});}
function build(){
  css();
  var box=document.createElement('div');box.className='kh';box.id='kifHelper';
  var em=ROOT+'chatbot.png?v=1';
  box.innerHTML='<button type="button" class="kh-fab" aria-label="한보금on 도우미 열기" aria-expanded="false" aria-controls="khPn"><img src="'+em+'" alt=""></button><span class="kh-tip" aria-hidden="true">무엇을 도와드릴까요?</span>'+
    (MAN_BTN?'<button type="button" class="kh-man" aria-label="사용 매뉴얼 열기" title="사용 매뉴얼" aria-expanded="false" aria-controls="khMm"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/><path d="M9 8h7M9 11.5h5"/></svg>매뉴얼</button>'+
    '<div class="kh-mm" id="khMm" role="dialog" aria-label="사용 매뉴얼 고르기" hidden><b>사용 매뉴얼</b><button type="button" class="g" data-man="sum">요약본 열기 <span data-manv="sum" data-manf="v"></span><small>메뉴마다 한 장 카드<span data-manv="sum" data-manf="d"></span></small></button><button type="button" data-man="full">풀버전 열기 <span data-manv="full" data-manf="v"></span><small>화면 그림 · 소메뉴별 설명<span data-manv="full" data-manf="d"></span></small></button><p>새 창으로 열립니다. 도우미에게 「사용 매뉴얼」이라고 물어도 됩니다.</p></div>':'')+
    '<section class="kh-pn" id="khPn" role="dialog" aria-label="한보금on 도우미" hidden>'+
    '<div class="kh-hd"><img src="'+em+'" alt="한보금on 챗봇"><div><b>한보금on 도우미</b><small>화면 열기 · 자료 찾기 · 사용 방법 · 문제 해결</small></div><button type="button" class="kh-new" title="대화를 비우고 새로 시작">새 대화</button><button type="button" class="kh-x" aria-label="도우미 닫기">✕</button></div>'+
    '<div class="kh-where" aria-live="polite"></div>'+
    '<div class="kh-log" role="log" aria-live="polite"></div>'+
    '<div class="kh-quick"></div>'+
    '<form class="kh-in"><textarea rows="1" placeholder="예: 달러 관련 자료 찾아줘" aria-label="도우미에게 물어보기"></textarea>'+
    ((window.SpeechRecognition||window.webkitSpeechRecognition)?'<button type="button" class="kh-mic" aria-label="말로 묻기" title="말로 묻기">'+MIC+'</button>':'')+
    '<button type="submit" class="kh-send">보내기</button></form>'+
    '<div class="kh-note">고객 자료와 파일은 이 기기 밖으로 보내지 않습니다.</div></section>';
  document.body.appendChild(box);
  W.box=box;W.fab=box.querySelector('.kh-fab');W.tip=box.querySelector('.kh-tip');W.pn=box.querySelector('.kh-pn');W.log=box.querySelector('.kh-log');W.where=box.querySelector('.kh-where');
  W.quick=box.querySelector('.kh-quick');W.form=box.querySelector('form');W.ta=box.querySelector('textarea');W.mic=box.querySelector('.kh-mic');
  W.fab.addEventListener('click',function(){S.open?close():open();});
  W.man=box.querySelector('.kh-man');W.mm=box.querySelector('.kh-mm');
  if(W.man)manFill(box);
  if(W.man){
    var mmShow=function(on){W.mm.hidden=!on;W.man.setAttribute('aria-expanded',on?'true':'false');};
    W.man.addEventListener('click',function(e){e.stopPropagation();mmShow(W.mm.hidden);});
    W.mm.addEventListener('click',function(e){e.stopPropagation();var b=e.target.closest('[data-man]');if(!b)return;mmShow(false);
      /* 'noopener'를 주면 창이 열려도 null이 돌아와 「막혔다」로 잘못 보이므로, 연 뒤 opener만 끊는다 */
      var w=window.open(new URL(MANUAL[b.getAttribute('data-man')],ROOT).href,'_blank');if(w)try{w.opener=null;}catch(_){}if(!w){open();bot('<p>새 창이 막혔습니다. 주소창 오른쪽에서 팝업을 「항상 허용」한 뒤 다시 누르세요.</p>');}});
    document.addEventListener('click',function(){if(!W.mm.hidden)mmShow(false);});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!W.mm.hidden){mmShow(false);W.man.focus();}});
  }
  box.querySelector('.kh-x').addEventListener('click',close);
  box.querySelector('.kh-new').addEventListener('click',function(){S.m=[];save();greet(true);});
  W.form.addEventListener('submit',function(e){e.preventDefault();var q=W.ta.value.trim();if(!q)return;W.ta.value='';ask(q);});
  W.ta.addEventListener('keydown',function(e){if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();W.form.requestSubmit?W.form.requestSubmit():W.form.dispatchEvent(new Event('submit',{cancelable:true}));}});
  W.log.addEventListener('click',onAct);W.quick.addEventListener('click',onAct);
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&S.open&&W.pn.contains(document.activeElement))close();});
  if(W.mic)W.mic.addEventListener('click',listen);
  renderAll();
  if(S.open)open(true);
  place();setInterval(place,1500);addEventListener('resize',place);
}
function open(silent){S.open=true;save();W.pn.hidden=false;if(W.man){W.man.hidden=true;W.mm.hidden=true;}W.fab.setAttribute('aria-expanded','true');W.fab.setAttribute('aria-label','한보금on 도우미 닫기');where();quick();place();
  if(!S.m.length)greet();scrollEnd();if(!silent)setTimeout(function(){W.ta.focus();},30);}
function close(){S.open=false;save();W.pn.hidden=true;if(W.man)W.man.hidden=false;W.fab.setAttribute('aria-expanded','false');W.fab.setAttribute('aria-label','한보금on 도우미 열기');W.fab.focus();}
/* 버튼이 화면의 다른 고정 버튼(맨 위로 · 작게 보기 · 진행 막대 등)을 가리면 그 위로 올린다 */
function place(){
  if(!W.fab)return;var base=innerWidth<=640?12:16,b=base;
  W.fab.style.bottom='';var r=W.fab.getBoundingClientRect();
  W.box.style.display='none';
  var pts=[[r.left+r.width/2,r.top+r.height/2],[r.left+6,r.top+r.height/2],[r.right-6,r.top+8],[r.left+r.width/2,r.bottom-4]],top=null;
  pts.forEach(function(p){var L=document.elementsFromPoint(p[0],p[1])||[];for(var i=0;i<L.length;i++){var el=L[i];if(el===document.body||el===document.documentElement)break;
    var x=el;while(x&&x!==document.body){var ps=getComputedStyle(x).position;if(ps==='fixed'||ps==='sticky'){var rr=x.getBoundingClientRect();if(rr.height<innerHeight*.5){if(top===null||rr.top<top)top=rr.top;}break;}x=x.parentElement;}}});
  W.box.style.display='';
  if(top!==null)b=Math.max(base,innerHeight-top+10);
  W.fab.style.bottom='calc('+b+'px + env(safe-area-inset-bottom,0px))';
  W.tip.style.bottom='calc('+(b+21)+'px + env(safe-area-inset-bottom,0px))';
  if(innerWidth>640)W.pn.style.bottom='calc('+(b+88)+'px + env(safe-area-inset-bottom,0px))';else W.pn.style.bottom='';
  if(W.man){var fh=innerWidth<=640?64:76,mb=b+fh+10;W.man.style.bottom='calc('+mb+'px + env(safe-area-inset-bottom,0px))';W.mm.style.bottom='calc('+(mb-4)+'px + env(safe-area-inset-bottom,0px))';}
}
function where(){
  var id=curScr(),h='지금 화면: <b>'+esc(scrName(id))+'</b>';
  if(id==='ai'&&window.AIMOD&&AIMOD.helper){var i=AIMOD.helper.info();if(i){h+=i.stepName?' · '+esc(i.stepName):'';h+=i.cust?' · 고객 '+esc(i.cust.name||'(이름 없음)'):'';}}
  if(W.where)W.where.innerHTML=h;}
function quick(){
  var id=curScr(),Q=[];
  if(id==='ai'||id==='ai2'||id==='adv')Q.push(['문제 해결',{k:'scan'}],['입력 점검',{k:'check'}],['다음에 할 일',{k:'next'}]);
  else if(TOOLS[id])Q.push(['이 화면 설명',{k:'help'}],['제일 싼 종신보험',{k:'say',q:'제일 싼 종신보험'}]);
  else Q.push(['사용 방법',{k:'howmenu'}],['자료 찾기',{k:'find'}],['제일 싼 암 진단비',{k:'say',q:'제일 싼 암 진단비는?'}],['문제 해결',{k:'scan'}]);
  Q.push(['사용 방법',{k:'howmenu'}],['자료 찾기',{k:'find'}],['최근 업데이트',{k:'upd'}],['이 화면 설명',{k:'help'}],['고객 찾기',{k:'custask'}],['오늘 할 일',{k:'today'}],['전체 메뉴',{k:'menu'}]);
  var seen={};W.quick.innerHTML=Q.filter(function(x){if(seen[x[0]])return false;seen[x[0]]=1;return true;}).map(function(x){return '<button type="button" data-x="'+esc(JSON.stringify(x[1]))+'">'+esc(x[0])+'</button>';}).join('');
}
function actHtml(a){return '<div class="kh-acts">'+a.map(function(x){return '<button type="button" class="kh-a'+(x.s?' '+x.s:'')+'" data-x="'+esc(JSON.stringify(x.x))+'">'+esc(x.l)+'</button>';}).join('')+'</div>';}
function msgHtml(m){if(m.w==='s')return '<div class="kh-sep">'+esc(m.t)+'</div>';
  return '<div class="kh-m '+(m.w==='u'?'kh-u':'kh-b')+'">'+(m.w==='u'?'<p>'+esc(m.t)+'</p>':m.t)+(m.a&&m.a.length?actHtml(m.a):'')+'</div>';}
function renderAll(){if(!W.log)return;W.log.innerHTML=S.m.map(msgHtml).join('');scrollEnd();}
function scrollEnd(){if(W.log)W.log.scrollTop=W.log.scrollHeight;}
function push(m){S.m.push(m);save();if(W.log){W.log.insertAdjacentHTML('beforeend',msgHtml(m));scrollEnd();}}
function bot(t,a){push({w:'b',t:t,a:a||[]});}
function user(t){push({w:'u',t:t});}
function sep(t){push({w:'s',t:t});}
/* 인사말에 쓸 이름: 로그인한 사람 이름(포털), 없으면 비워 「안녕하세요」만 */
function who(){try{if(window.KIFNAV&&KIFNAV.me){var m=KIFNAV.me();if(m&&m.name)return String(m.name).slice(0,10);}}catch(e){}
  try{var t=JSON.parse(localStorage.getItem('kif_tok')||'null'),p=t&&t.token?JSON.parse(decodeURIComponent(escape(atob(String(t.token).split('.')[0].replace(/-/g,'+').replace(/_/g,'/'))))):null;if(p&&p.name)return String(p.name).slice(0,10);}catch(e){}return '';}
function greet(fresh){
  var nm=who();bot('<p>'+(nm?esc(nm)+'님, 안녕하세요. ':'안녕하세요. ')+'한보금on 도우미입니다.</p><p>하고 싶은 일을 말씀하시면 그 화면을 열어 드리고, 포털에 올라온 자료를 찾아 드리고, 사용 방법과 막힌 곳의 해결법을 알려 드립니다.</p><p class="kh-src">예: 「상속세 계산하려고 해」, 「달러 관련 자료 찾아줘」, 「제일 싼 암 진단비는?」, 「제안서 출력하는 법」, 「최근 업데이트 알려줘」, 「자료를 못 읽어」</p>');
  if(fresh)where();
}

/* ---------- 버튼 누름 ---------- */
function onAct(e){var b=e.target.closest&&e.target.closest('[data-x]');if(!b)return;var x;try{x=JSON.parse(b.getAttribute('data-x'));}catch(er){return;}run(x,b.textContent);}
function run(x,label){
  switch(x.k){
    case 'say':ask(x.q);return;
    case 'go':user(label||tName(x.to));goTo(x.to);return;
    case 'help':user('이 화면 설명');help();return;
    case 'menu':user('전체 메뉴');menu();return;
    case 'next':user('다음에 할 일');next();return;
    case 'scan':user('문제 해결');scan(true);return;
    case 'check':user('입력 점검');check();return;
    case 'today':user('오늘 할 일');today();return;
    case 'custask':user('고객 찾기');bot('<p>찾을 고객 이름을 적어 주세요. 이 기기에 저장된 기본형·고급형 고객과 「내 자료함」 보관본에서 찾습니다.</p>');W.ta.value='';W.ta.placeholder='예: 김민준 고객';W.ta.focus();return;
    case 'rule':user(label);showRule(x.id,x.err);return;
    case 'ocr':doOcr(x.fid);return;
    case 'reread':doReread(x.fid);return;
    case 'kpr':if(!kprOpen())bot('<p>상품 비교 도구 화면에서만 열 수 있습니다. 「상품 비교」에서 도구를 연 뒤 왼쪽 아래 「A4 출력 · PDF」를 누르세요.</p>',[{l:'상품 비교 열기',x:{k:'go',to:{p:'compare'}},s:'p'}]);return;
    case 'aiset':openAiSet();return;
    case 'model':openModelSel();return;
    case 'upd':user(label||'최근 업데이트');updates(x.q||'',x.off||0,true);return;
    case 'paste':bot('<p>「내 AI 등록」을 열고 맨 아래 <b>복사·붙여넣기</b>를 고르세요. 키 없이 ChatGPT·Gemini·Claude 사이트에 질문을 붙여넣고, 받은 답을 다시 가져오는 방식입니다.</p>',[{l:'내 AI 등록 열기',x:{k:'aiset'},s:'p'}]);return;
    case 'focus':focusEl(x);return;
    case 'cust':openCust(x);return;
    case 'arc':if(window.KIFARC)KIFARC.open(x.id);else goTo({p:'arcbox'});return;
    case 'notify':notify(x);return;
    case 'copy':copy(x.t);return;
    case 'step2':goStep(2);return;
    case 'how':user(label);howto(x.id);return;
    case 'howmenu':user('사용 방법');howMenu();return;
    case 'item':user(label.replace(/^\d+\.\s*/,''));openItem(x.i);return;
    case 'file':openFile(x.f,x.t);return;
    case 'doc':openDoc(x.f,x.t);return;
    case 'find':user('자료 찾기');bot('<p>찾을 자료를 말씀해 주세요. 포털에 올라온 교육자료·컨셉·소식지·스크립트·담보 사전·비교 자료에서 찾습니다.</p><p class="kh-src">예: 「달러 관련 자료」, 「간병 컨셉 자료」, 「암 주요치료비 스크립트」</p>');W.ta.value='';W.ta.placeholder='예: 달러 관련 자료 찾아줘';W.ta.focus();return;
  }
}


/* ================= v2.0 사용 방법 안내 · 자료 찾기 · 가격 답 =================
   - 사용 방법: 아래 HOWTO 표(규칙)로 답한다. AI 없이 늘 같은 답.
   - 자료 찾기: 포털에 올라온 자료(교육자료·이달의 컨셉·지난 컨셉·대표 상품 가설·소식지·개정 일정·시상·공지·교육센터 강의·
     스크립트 자료실·담보 사전·원픽·상품 비교 자료)를 이 브라우저 안에서 낱말로 찾는다. 고객 자료는 보지 않는다.
   - 가격 답(「제일 싼 암 진단비」): 올라온 비교 자료(3대질병 진단비 비교·담보별 비교견적)에 근거가 있을 때만,
     자료 이름·기준일·기준 조건을 함께 보여 준다. 숫자는 늘 포털이 자료에서 직접 계산한다(AI는 숫자를 만들지 않는다).
   - 내 AI(API 키)가 등록돼 있으면, 규칙으로 못 알아들은 말만 AI에게 「어느 메뉴·어느 자료인지」 고르게 한다.
     AI에게는 메뉴 이름과 자료 제목 목록, FC가 쓴 질문(개인정보 가림)만 보낸다. */
var HOWTO=[
  {id:'matrix',t:'담보별 표(회사별/담보별) 보는 법',m:/담보별\s*표|회사별\s*표|담보별\s*보기|확인표/,go:{p:'ai'},s:['AI보장분석 기본형 ② 기존 계약·⑥ 제안안 입력의 계약·담보 확인표 위에서 「보기: 회사별 / 담보별」을 고릅니다.','담보별 보기는 왼쪽에 담보, 오른쪽에 회사(계약)별 가입금액·보장기간, 맨 끝에 같은 담보 합계, 맨 아래 월 보험료가 나옵니다. 보장기간이 다르면 표 아래 ※ 첨언이 붙습니다.','표가 넓으면 화면 아래 「◀◀ 처음 · ◀ 왼쪽 · 오른쪽 ▶ · 합계로 ▶▶」 막대로 옮기고, 담보명·합계 칸은 고정됩니다. 금액 없는 담보 줄은 「감추기」로 표에서만 숨깁니다.','출력할 때 회사별 표 / 담보별 표를 골라 인쇄·PDF로, 담보별 표는 엑셀로도 받습니다.']},
  {id:'judge',t:'보장분석이 부족한 점을 판단하는 기준',m:/판단|비판|부족한\s*(점|보장)|불리한\s*점|보장\s*공백|간병|요양|주요치료비|묶음\s*담보|담보\s*사전/,go:{p:'ai'},s:['AI가 담보를 읽을 때 관리자 「담보 사전」을 먼저 찾아 보장 영역과 보장 치료(수술·항암방사선·항암약물·표적 등)를 정합니다. 사전에 없는 담보는 단정하지 않습니다.','한 담보에 진단·수술·입원 등이 묶여 있으면 「담보명 ▸ 수술」처럼 나눠 같은 색으로 보여 줍니다(금액은 더하지 않음). 암·뇌·심장 수술비는 일반 수술비와 따로 봅니다.','진단비보다 주요치료비, 1회성보다 반복 지급, 한 가지보다 여러 치료를 함께 보장하는 담보를 중요하게 봅니다. 암·순환계 주요치료비, 항암 치료비, 수술비, 간병·장기요양·치매가 없거나 적으면 「불리한 점」과 보완 방향에 이유와 함께 자동으로 씁니다.','간병인·요양병원·간호간병통합서비스는 질병/상해로, 장기요양은 등급·시설·재가·복지용구로 나눠 빠진 칸을 알려 줍니다.','보장은 영역끼리 합치지 않고 담보별로 나열하며, 실제 가입한 담보만 근거로 씁니다.']},
  {id:'ai',t:'AI보장분석(기본형) 하는 법',m:/보장분석|기본형|증권.*(분석|읽)|기계약/,go:{p:'ai'},s:['왼쪽 고객 목록에서 「새 고객」을 누르고 ① 고객 정보(이름·생년월일·성별)를 넣습니다.','② 기존 계약 입력에서 증권·가입설계서(PDF·사진·엑셀)를 첨부하면 AI가 담보를 읽습니다. 읽은 계약을 펼쳐 금액을 확인하고 「확인 완료」를 누릅니다.','③④ 상담 관점(옵션)과 샘플을 고르면 ⑤ 기계약 분석이 나옵니다.','제안할 상품이 있으면 ⑥ 제안안 입력에 가입설계서를 「신규」로 첨부하고, ⑦⑧ 옵션·샘플을 고르면 ⑨ 제안서가 만들어집니다.','인쇄·PDF·PPT로 저장하거나 「내 자료함」에 보관합니다. 숫자는 가입설계서와 꼭 대조하세요.']},
  {id:'ai2',t:'AI보장분석(고급형) 하는 법',m:/고급형|연금설계|자산설계|상담설계|노후설계/,go:{p:'ai2'},s:['위쪽 「상담 설계」 탭에서 고객 정보와 보장·연금·자산 항목을 넣습니다.','증권이 있으면 AI가 읽어 입력칸을 채웁니다(내 AI 등록 필요). 숫자는 고급형 계산 규칙으로 포털이 계산합니다.','「고객 리포트」 탭에서 결과를 확인하고 PDF로 인쇄하거나 발표 화면으로 봅니다.']},
  {id:'cmpprint',t:'상품 비교 자료 A4 출력·PDF 받는 법',m:/(상품\s*비교|비교\s*(표|자료|결과|화면)|원픽|가이드북|단기납|종신|3대\s*질병|경영인|담보별\s*비교|비교견적).{0,16}(출력|인쇄|프린트|프린터|a4|pdf|다운|내려받)|(출력|인쇄|프린트|a4|pdf).{0,10}(비교|원픽|가이드북)/i,go:{p:'compare'},s:['상품 비교에서 도구를 열고 조건·정렬을 고릅니다. 보고 싶은 표는 펼쳐 둡니다(접힌 내용은 출력되지 않음).','화면 왼쪽 아래 「A4 출력 · PDF」 버튼을 누릅니다. 용지 방향은 「자동(추천)」: 표가 A4 세로 폭(190mm)에 들어가면 세로, 넓으면 가로로 정해 줍니다. 직접 「세로」·「가로」를 골라도 됩니다.','추천은 「PDF 파일 받기」: 다운로드 폴더에 「도구이름_고른조건_날짜.pdf」로 저장됩니다. 받은 PDF를 열어 인쇄하세요. PC는 「바로 인쇄」로 프린터에 바로 보낼 수도 있습니다.','가로에도 다 안 들어가는 아주 넓은 표(예: 저해약 종신 20개 상품)는 맨 앞 항목 열을 쪽마다 되풀이하면서 4~5개 회사씩 나눠 싣고, 쪽이 넘어가면 표 머리줄을 다시 붙입니다. 화면이 어두운(다크) 모드여도 출력물은 흰 바탕입니다.','휴대폰: 받은 PDF를 열고 공유 › 인쇄(또는 카카오톡 「나와의 채팅」으로 PC에 보내 인쇄). 비교 자료는 사내 교육·상담 참고용이라 출력물도 상담 자리에서 함께 보며 설명하는 데 쓰고, 고객에게 파일로 보내거나 나눠 주지 않습니다. 맨 위 상자의 자료 기준월을 꼭 함께 안내하세요.']},
  {id:'proposal',t:'제안서 만들고 출력하는 법',m:/제안서|리포트.*(출력|인쇄|만들)|출력|인쇄|ppt.*저장|pdf.*저장/,go:{p:'ai'},s:['AI보장분석 기본형에서 고객을 고르고 ⑥ 제안안 입력에 제안할 가입설계서를 「신규」로 첨부합니다.','⑦⑧에서 제안서 옵션과 샘플(출력 형태)을 고릅니다.','⑨ 제안서 화면 위쪽의 인쇄 · PDF · PPT 저장 버튼으로 출력합니다. 인쇄 창이 안 뜨면 주소창 오른쪽에서 팝업을 「항상 허용」하세요.','만든 제안서는 「내 자료함」에 고객별로 보관되어 다시 열 수 있습니다.']},
  {id:'apimenu',t:'API(AI 키)가 필요한 메뉴와 AI 모델별 안내',m:/(api|ai\s*키|키).{0,12}(필요|있어야|써야|쓰는|연결).{0,8}(메뉴|기능|화면)?|어떤\s*(메뉴|기능).{0,10}(api|ai|키|충전|결제)|모델별|모델.{0,6}(차이|비교|추천|뭐가)/i,doc:'docs/ai-cost-guide.html#sec=menus',docL:'API 필요 메뉴·모델 안내 열기',act:'aiset',s:['AI 키(충전)가 필요한 FC 메뉴는 AI보장분석 기본형·고급형과 약관 분석입니다. 도우미는 키 없이도 되고, 키가 있으면 알아듣지 못한 말만 AI가 조금 씁니다.','상품 비교·대표 상품 가설·이달의 컨셉·소식지·시상·일정·교육센터·금융계산기·언더라이팅·보험금 청구서·자동차·상조·내 자료함·원격 지원은 AI 키 없이 무료로 씁니다. 관리자의 상품 비교자료·담보 사전·샘플 올리기는 관리자 키가 필요합니다.','모델: Claude opus-5-5(가장 정확, 고객 1명 약 3,600원)·sonnet-5-5(약 1,800원), ChatGPT gpt-6.2-sol(약 1,800원), Gemini 3.8-flash(약 1,350원, 무료 키로도 하루 약 20번). 저렴한 모델은 복잡한 표에서 담보를 빠뜨릴 수 있습니다.','「내 AI 등록」 화면과 홈 「내 AI」 카드의 「API 필요 메뉴 안내」·「AI 모델별 안내 · 비용」·「충전(결제) 방법」 버튼을 누르면 등록 화면을 닫지 않고 옆 창(휴대폰은 오른쪽 서랍)으로 안내가 열립니다.']},
  {id:'charge',t:'AI별 API 충전 방법과 비용(얼마면 몇 명)',m:/충전|크레딧|credit|잔액|(ai|api|키|모델|클로드|claude|gpt|챗gpt|제미나이|gemini).{0,10}(비용|요금|돈|결제|얼마)|(비용|요금|돈|결제|얼마).{0,10}(ai|api|키|모델)|구독/i,doc:'docs/ai-cost-guide.html',docL:'충전·비용 안내 열기',act:'aiset',s:['월 구독(Claude Pro·ChatGPT Plus 등, 약 3만 원)과 API 충전은 다른 돈입니다. 포털은 구독이 아니라 API 크레딧만 씁니다. 「credit balance is too low」, 「잔액(크레딧) 부족」이 보이면 API 잔액이 0입니다.','충전: Claude는 platform.claude.com › Billing › Buy credits, ChatGPT는 platform.openai.com › Settings › Billing › Add to credit balance(최소 5달러), Gemini는 aistudio.google.com › Set up billing → Billing › Buy credits(최소 5달러). 처음에는 10~20달러를 권합니다.','자동 충전(auto-reload)을 켤 때는 월 한도를 꼭 함께 정하세요. 크레딧은 1년 뒤 사라지고 환불되지 않습니다.','비용(추천 모델, 고객 1명 보장분석 약 15번 기준 어림값): Claude opus-5-5 약 3,600원, ChatGPT gpt-6.2-sol 약 1,800원, Gemini 3.8-flash 약 1,350원. 약관 분석 1건은 그 3분의 1 정도입니다.','충전 금액별로 몇 명을 볼 수 있는지, 내 사용량 계산기는 아래 「충전·비용 안내 열기」에 있습니다. 비용을 줄이려면 ⚙ 모델 고르기에서 한 단계 저렴한 모델을 고르세요.']},
  {id:'key',t:'내 AI(API 키) 등록하는 법',m:/api|키\s*등록|ai\s*(등록|연결)|내\s*ai|클로드|claude|gemini|제미나이|챗gpt|chatgpt/i,act:'aiset',s:['홈 화면의 「내 AI 등록하기」(또는 내 정보 › AI 연결하기)를 누릅니다.','쓰실 AI(Claude · ChatGPT · Gemini)를 고르고, 그 회사 사이트에서 받은 API 키를 붙여넣고 저장합니다.','한 번 등록하면 AI보장분석·약관 분석·상품 비교 읽기·도우미가 모두 같은 AI를 씁니다. 키가 없으면 「복사·붙여넣기」 방식으로도 쓸 수 있습니다.']},
  {id:'install',t:'바탕화면·휴대폰에 아이콘 만드는 법',m:/아이콘|바탕\s*화면|홈\s*화면.*(추가|설치)|설치|앱으로/,go:{p:'home'},s:['PC: 관리자가 보내 드린 PC용 설치 링크(pc.html)를 크롬·엣지로 열고 「설치」를 누르면 바탕화면에 아이콘이 생깁니다.','휴대폰: 휴대폰용 링크(phone.html)를 열고 안내대로 「홈 화면에 추가」를 누릅니다. 아이폰은 사파리 공유 버튼 › 「홈 화면에 추가」입니다.','아이콘을 눌러도 안 열리면 작업 표시줄에 최소화된 창이 있는지 먼저 확인하세요.']},
  {id:'pw',t:'비밀번호 바꾸는 법',m:/비밀번호/,go:{p:'me'},s:['맨 위 「내 정보」를 누릅니다.','「비밀번호 변경」 칸에 지금 비밀번호와 새 비밀번호를 넣고 「비밀번호 바꾸기」를 누릅니다.','비밀번호를 잊었으면 로그인 화면에서 초기화를 요청하면 관리자가 임시 비밀번호를 드립니다.']},
  {id:'backup',t:'고객 자료 백업·다른 기기로 옮기는 법',m:/백업|옮기|다른\s*(기기|컴퓨터|pc|폰)|자료\s*보관|저장\s*폴더/i,go:{p:'me'},s:['고객 자료·상담기록은 서버가 아니라 이 기기 브라우저에만 저장됩니다.','「내 정보 › 고객 자료 보관」에서 파일로 저장(내 PC·내 클라우드 폴더)합니다.','다른 기기에서는 같은 메뉴의 불러오기로 그 파일을 열면 고객 자료가 옮겨집니다.']},
  {id:'claimform',t:'보험금 청구서 작성·출력하는 법',m:/청구서|보험금\s*청구|청구\s*양식/,go:{p:'claimform'},s:['「보험금 청구서」 메뉴에서 보험사를 고릅니다(41곳).','주요 회사는 공통 칸(피보험자·사고 내용·계좌 등)에 한 번 입력하면 회사 양식에 자동으로 채워집니다.','「출력」으로 인쇄하거나 PDF로 저장합니다. 입력값은 저장하지 않고 화면을 떠나면 지워집니다.']},
  {id:'policy',t:'약관 찾고 분석하는 법',m:/약관/,go:{p:'policy'},s:['「약관 분석」 메뉴에서 「공시실에서 약관 찾기」로 보험구분·보험사·상품명을 넣어 약관을 찾고 「붙이기」를 누르거나(⚡ 자동으로 받기 8곳, 나머지는 📥 받기로 공시실 PDF를 열어 받음), 가지고 있는 약관 PDF를 올립니다.','상품명 칸에는 상품 이름만 넣습니다. 궁금한 점(질문)은 3번 질문 칸에 씁니다.','AI가 약관 전체를 읽어 보장 범위·면책·감액 조항을 표로 정리합니다. 간지(장 표지)·빈 쪽은 저절로 건너뛰고, 깨진 쪽이 있어도 그 쪽만 표시하고 나머지는 읽습니다.','비밀번호가 걸린 PDF는 비밀번호를 물어 엽니다. 내 AI 키(API)가 있으면 「AI로 그림 읽기」로 그림·표 쪽을 AI가 직접 읽어 더 빠르고 정확합니다.']},
  {id:'compare',t:'상품 비교 보는 법',m:/상품\s*비교|비교\s*(도구|화면)|원픽|가이드북/,go:{p:'compare'},s:['「상품 비교」에서 비교 도구(원픽·생명보험 가이드북·담보별 비교견적·단기납 종신·3대질병·경영인 정기)를 고릅니다.','나이·성별·납입기간 같은 조건을 고르고 정렬 기준을 누르면 유리한 순서로 보여 줍니다.','도우미에게 「제일 싼 암 진단비」, 「종신 환급률 높은 순」처럼 물어도 됩니다. 자료 기준일을 꼭 함께 안내하세요.']},
  {id:'calc',t:'금융계산기 쓰는 법',m:/계산기|계산/,go:{p:'calc'},s:['「금융계산기」에서 상황·키워드·초성으로 계산기를 찾습니다. 맨 앞은 보험금 계산기(실손·자동차·산재)입니다.','숫자를 넣으면 바로 계산되고, 결과는 복사해서 고객에게 보내거나 인쇄할 수 있습니다.','도우미에게 「상속세 계산하려고 해」처럼 말하면 그 계산기를 바로 엽니다.']},
  {id:'arcbox',t:'내 자료함 쓰는 법',m:/자료함|보관본/,go:{p:'arcbox'},s:['기본형·고급형에서 인쇄·PDF·「자료함에 보관」을 누르면 자동으로 보관됩니다(고객·종류별 최근 5개).','「내 자료함」에서 고객 이름·날짜로 찾아 다시 보고 인쇄합니다.','이 기기에만 보관되니 「내 정보 › 고객 자료 보관」으로 백업해 두세요.']},
  {id:'uw',t:'언더라이팅 인수기준 찾는 법',m:/언더|인수|병력|고지/,go:{p:'uw'},s:['「언더라이팅 인수기준」에서 질병·회사·담보로 찾습니다.','최대 3개사까지 나란히 비교할 수 있습니다.','사내 교육용 자료라 고객에게 보내지 마세요. 실제 인수는 보험사 심사 결과가 우선입니다.']},
  {id:'zoom',t:'글자·화면 크게 보는 법',m:/확대|크게|글자\s*크기|작게|잘\s*안\s*보/,s:['맨 위 오른쪽 「가+」를 누르면 글자가 커지고 「가-」로 줄입니다(지금 크기는 가운데 %로 보입니다).','휴대폰에서는 두 손가락으로 벌려 확대할 수도 있습니다.','어두운 화면이 편하면 ☾ 버튼으로 테마를 바꿉니다.']},
  {id:'upd',t:'최근 업데이트·바뀐 점 보는 법',m:/업데이트|업그레이드|바뀐|변경|변동|달라진|새\s*기능|버전/,s:['도우미에게 「최근 업데이트 알려줘」라고 하면 포털에서 최근 바뀐 점을 날짜·버전과 함께 보여 드립니다.','「약관 분석 뭐가 바뀌었어?」, 「보장분석 업데이트」처럼 메뉴 이름을 넣으면 그 메뉴의 변경만 골라 드립니다.','「이번 달 바뀐 점」, 「12월 업데이트」, 「오늘 업데이트」처럼 기간으로도 물을 수 있고, 「지금 버전」은 지금 포털 버전을 알려 드립니다.','v2·v3·v4 디자인 첫 화면의 「새 자료 · 업데이트 소식」에서도 최근 업데이트를 볼 수 있습니다.']},
  {id:'remote',t:'원격 지원(애니데스크) 요청하는 법',m:/원격|애니\s?데스크|anydesk|화면\s*공유/i,go:{p:'remote'},s:['메뉴 「교육 · 연계 › 원격 지원 요청」을 엽니다(도우미에게 「원격 지원」이라고 해도 열립니다). 지금 기기(Windows·Mac·안드로이드·아이폰)에 맞는 애니데스크 공식 다운로드가 나옵니다.','PC(Windows)는 「AnyDesk.exe 바로 받기」를 누르고 받은 파일을 더블클릭하면 설치하지 않아도 바로 열립니다.','애니데스크 화면에 보이는 9~10자리 주소를 넣고, 도움 필요한 일(로그인·AI보장분석·자료 올리기·설치·AI 연결)과 짧은 메모를 골라 관리자에게 보냅니다.','관리자가 연결하면 애니데스크 창에서 「수락」을 누릅니다. 처리 상태(기다리는 중·관리자가 접속 중·끝남)와 관리자 답이 이 화면에 보입니다.','보낼 수 없으면 「카톡으로 보낼 글 복사」로 보내세요. 회사 PC 보안 프로그램이 막을 수 있고, 아이폰은 보기만 됩니다. 모르는 사람이 원격 연결을 요청하면 절대 수락하지 마세요. 요청은 3일 뒤 저절로 지워집니다.','사칭 주의: 본사는 FC가 이 화면에서 먼저 요청한 경우에만 접속하고, 접속 전에 전화로 확인합니다. 전화·카톡으로 먼저 애니데스크 주소를 묻는 사람에게는 알려 주지 마세요. 수락 전에 고객 자료·카톡·은행 앱을 닫고, 「무인 접속」은 설정하지 마세요.']},
  {id:'idle',t:'자동 로그아웃과 「연장」 버튼',m:/자동\s*로그아웃|저절로\s*로그아웃|로그아웃\s*(돼|되|됐|이\s*돼)|튕겨|연장\s*(버튼|하|해)|세션/,s:['고객 정보 보호를 위해 포털 화면을 정한 시간(기본 30분) 동안 손대지 않으면 자동으로 로그아웃됩니다. 같은 PC의 다른 창(탭)에서 쓰고 있으면 함께 계속 쓰는 것으로 봅니다.','맨 위 줄의 「○분 · 연장」 버튼에 남은 시간이 보이고, 누르면 처음부터 다시 셉니다(휴대폰도 같은 자리).','끝나기 2분 전에 「곧 자동으로 로그아웃됩니다」 창이 뜹니다. 「계속 사용 (연장)」을 누르면 이어서 쓰고, 「지금 로그아웃」을 누르면 바로 나갑니다.','로그아웃되어도 이 기기에 저장한 고객 자료는 그대로 있습니다. 다시 로그인하면 됩니다. 창을 닫았다가 시간이 지난 뒤 열어도 다시 로그인해야 합니다.','계정이 정지되었거나 회사 명단(위촉)에서 빠지면 쓰는 중에도 바로 로그아웃됩니다. 그럴 때는 본사에 문의하세요.']},
  {id:'news',t:'업데이트 알림 창(새 기능 · 바뀐 점 · 없어진 것)',m:/업데이트\s*(알림|팝업|창|소식)|팝업|새\s*기능\s*알림|바뀐\s*점\s*(창|알림)/,go:{p:'me'},s:['포털에 새 기능이 생기거나 바뀌거나 없어지면, 로그인할 때 「새 업데이트 소식」 창이 한 번 뜹니다. 내가 마지막으로 확인한 뒤 바뀐 것만 보여 줍니다.','줄마다 「새 기능 · 바뀐 점 · 없어진 것 · 보안」 표시가 붙고, 줄을 누르면 자세한 설명이 펼쳐집니다.','「확인했습니다」를 누르면 다음부터는 그 뒤에 바뀐 것만 뜹니다. 「도우미에게 더 묻기」를 누르면 도우미가 최근 업데이트를 이어서 알려 드립니다.','다시 보려면 「내 정보 › 사용 매뉴얼」의 「업데이트 소식 다시 보기」 버튼을 누르거나 도우미에게 「최근 업데이트」라고 말하세요.']},
  {id:'a_block',adm:1,t:'(관리자) 해촉·위촉 코드 삭제·정지 계정 바로 막기',m:/해촉|위촉\s*(코드)?\s*(삭제|해지|취소)|퇴사|접근\s*(차단|막)|계정\s*(정지|차단|막)/,go:{p:'admin',tab:'acct',name:'관리자 · FC 계정'},s:['계정 서버 v12부터는 계정이 정지·삭제되었거나 회사 명단(위촉 코드)에서 빠진 FC는 로그인 중이어도 자료 받기·약관 중계·모든 기능이 1분 안에 막히고, 포털 화면도 15분 안에 저절로 로그아웃됩니다.','해촉·퇴사가 생기면 바로: 관리자 › FC 계정에서 그 사번을 「정지」하거나 「삭제」합니다(가장 빠름).','회사 명단은 매월 제1영업일에 자동 갱신됩니다. 중간에 해촉이 있으면 「회사 명단 올리기·갱신」에 새 명단을 붙여넣어 바로 반영하세요.','관리자 계정과 예외 승인 계정(본사 직원 등)은 명단과 상관없이 쓸 수 있으니, 퇴사 시 예외 승인을 풀거나 계정을 지우세요.']},
  {id:'model',t:'AI 모델 고르는 법',m:/모델/,act:'model',s:['「내 AI 등록」 3단계의 금색 「⚙ 모델 고르기 ▾」 버튼을 누르거나, 「연결된 AI: …」 줄 옆의 ⚙ 모델 고르기 버튼을 누르면 키는 그대로 두고 모델 목록이 바로 펼쳐집니다.','AI마다 추천 · 더 정확 · 더 저렴 3가지와 직접 입력이 있습니다. 비워 두면 보장분석에 맞춘 추천 모델(Claude claude-opus-5-5, ChatGPT gpt-6.2-sol, Gemini gemini-3.8-flash)을 씁니다.','옛 모델 이름(gpt-4·gemini-2.x 이하)을 저장해 두었어도 새 추천 모델로 저절로 바뀝니다. Gemini 추천 모델은 무료 키로도 쓸 수 있습니다.']},
  {id:'design',t:'디자인(화면 모양) 바꾸는 법',m:/디자인|붉은\s*양|정미년|넷플릭스|화면\s*모양|v[234]\b/i,s:['맨 위 「디자인 변경」 버튼을 누릅니다(휴대폰은 ☰ 메뉴 서랍 맨 아래 「디자인 변경」).','원래 디자인(남색·금색) · v2(부채형 카드) · v3(넷플릭스형 선반, 어두운 화면) · v4 붉은 양의 해(2027 정미년, 민화 병풍 메뉴) 중에서 고르면 바로 바뀌고 이 기기에 기억됩니다.','주소 끝에 ?ui=v4 처럼 붙여도 되고, ?ui=classic 이면 원래 디자인으로 돌아갑니다.','디자인만 바뀌고 메뉴·기능·도우미·인쇄물은 같습니다. 어두운 화면은 ☾ 버튼으로 따로 바꿉니다.']},
  {id:'newfirst',t:'새로 올라온 자료 찾는 법',m:/새\s*자료|새로\s*올|최신\s*자료|최근\s*자료/,go:{p:'home'},s:['새로 올린 자료는 늘 맨 앞에 나옵니다: 보험사 소식지는 올린 순서대로, 교육 자료실은 구분 안에서 새 자료부터, 대표 상품 가설은 바뀐 유형이 맨 앞입니다.','AI보장분석 샘플도 홈 카드·「샘플 직접 고르기」 모두 최근에 올린 샘플부터 나옵니다. 니즈환기 참고자료·스크립트 자료실 원본도 같습니다.','도우미에게 「달러 관련 자료 찾아줘」처럼 말하면 올라온 자료에서 찾아 바로 엽니다.']},
  {id:'a_rules',adm:1,t:'(관리자) 규칙 관리 쓰는 법',m:/규칙\s*관리|규칙\s*(고치|수정|바꾸)/,go:{p:'rules'},s:['왼쪽 관리자 › 「규칙 관리」에서 분야 14개(포털 공통·기본형·고급형·상품 비교·약관·언더라이팅·계산기·청구서·도우미·담보 사전·스크립트·자료함·홈/공지·계정/보안) 중 하나를 고릅니다.','① 말로 된 규칙: 프로그램 고정 규칙 문장 고치기·끄기, 사용자 원칙 기록, 규칙 더하기(「AI에도 보내기」면 그 분야 AI 질문에 바로 붙음).','② 코드 규칙: 사이트 코드의 실제 규칙을 줄 번호·GitHub 링크와 함께 봅니다. ③ 관리 화면 바로가기 ④ 수정 요청(저장 + Claude에게 보낼 글 복사). 위쪽 「전체 규칙 찾기」로 낱말을 찾습니다.']},
  {id:'a_stat',adm:1,t:'(관리자) FC 활용도·AI 사용 기록 보는 법',m:/활용도|사용\s*기록|ai\s*기록|접속\s*(현황|기록)/i,go:{p:'admin',tab:'stat',name:'관리자 · 활용도 · AI 기록'},s:['관리자 페이지 「활용도 · AI 기록」 탭을 엽니다.','FC 활용도(월별): 실제 쓴 시간·접속한 날·메뉴별 사용 시간을 달마다 모아 지사별·FC별 순위와 이 달에 안 쓴 FC를 보여 주고 엑셀(CSV)로 받습니다. 12/16 전 접속은 마지막 로그인 기록으로 셉니다.','AI보장분석 사용 기록: 누가·언제·어떤 AI·모델로 자료를 읽었고 성공/실패/한도 대기였는지 오늘/7일/31일로 보고 AI·모델별 성공률을 확인합니다(고객 정보·API 키는 남기지 않음, 40일 뒤 자동 삭제).','FC 계정 탭은 지사별로 접혀 있고 사번·이름으로 찾습니다.']},
  {id:'a_source',adm:1,t:'(관리자) 원본 자료 보기',m:/원본\s*자료|기본\s*데이터|어떤\s*자료가\s*원본/,go:{p:'cadmin',name:'자료 관리 · 원본 자료 보기'},s:['관리자 › 자료 관리 › 「원본 자료 보기」 탭(비교자료 업로드 카드의 📖 버튼으로도 열림).','메뉴마다 쓰는 기본 데이터 파일 이름과 저장 위치를 누르면 엽니다.','상품 비교 도구마다 원본 파일(첫 장·기준월·올린 날)과 그 원본에서 가져온 표·원본 쪽을 보고, 「다음 달 바꿀 때 확인할 점」을 봅니다. 언더라이팅은 원본 70쪽에서 만든 표 40개와 쪽 번호가 나옵니다.']},
  {id:'a_roster',adm:1,t:'(관리자) 회사 FC 명단 자동 갱신',m:/명단|위촉|해촉|사번/,go:{p:'admin',tab:'acct',name:'관리자 · FC 계정'},s:['관리자 PC에 설치한 예약 작업이 매월 제1영업일 09:30(PC를 늦게 켜면 로그인 5분 뒤)에 본사 FC위촉현황을 읽어 회사 명단(사번·이름·지사·지점)을 바꿉니다.','설치·다시 연결은 관리자 › 회사 명단 올리기·갱신의 「PC 자동 갱신용 연결 복사」 버튼을 씁니다.','인원이 크게 줄면 저장하지 않고 알립니다. 중간 위촉·해촉은 붙여넣기로 직접 갱신합니다. 계정 승인 때 사번+이름을 이 명단과 맞춰 봅니다.']},
  {id:'a_remote',adm:1,t:'(관리자) 원격 지원 요청 받는 법',m:/원격.*(받|처리|연결|관리)|요청\s*목록/,go:{p:'admin',tab:'remote',name:'관리자 · 원격 지원'},s:['관리자 페이지 「원격 지원」 탭에 FC 요청 목록이 1분마다 새로 나옵니다(관리자 홈에도 기다리는 요청 띠).','「애니데스크로 연결」 버튼(또는 주소 복사)으로 접속하고, 「접속 중 / 끝남 / 답 보내기 / 지우기」로 처리 상태를 FC 화면에 알립니다.','고객 정보는 받지 않고 요청은 3일 뒤 저절로 지워집니다. 계정 서버 v10이 필요합니다.','사칭 방지: 접속 전에 요청한 FC에게 먼저 전화해 본인 확인을 하고, 「수락」은 FC가 직접 누르게 하세요(무인 접속 쓰지 않기). 접속 전 고객 화면을 닫아 달라고 안내합니다.']},
  {id:'manual',t:'포털 사용 매뉴얼(풀버전·요약본) 보기',m:/매뉴얼|(사용|활용)\s*설명서|사용법\s*(전체|정리|책)/,go:{p:'me'},doc:'files/manual/한보금on_통합사용매뉴얼_요약본.html',docL:'요약본 열기',doc2:'files/manual/한보금on_메뉴별_활용설명서.html',doc2L:'풀버전 열기',s:['포털 전체 사용법은 「통합 사용 매뉴얼」에 있습니다. 요약본(메뉴별 카드)은 메뉴마다 한 장 카드, 풀버전은 화면 그림과 소메뉴별 설명(금융계산기 37종 포함)입니다.','1부 「AI와 API 등록하기」(필요한 메뉴·키 등록 4단계·모델·충전 비용·막힐 때) → 2부 메뉴별(영업 도구·공지·시상·교육·연계·내 정보·관리자) 순서입니다.','도우미 단추 바로 위 「매뉴얼」 단추(책 모양)를 눌러도 되고, 「내 정보 › 사용 매뉴얼」에서도 열 수 있습니다. 매뉴얼 맨 앞 상자에는 이 매뉴얼 이후 포털에서 바뀐 기능이 저절로 나옵니다.']},
  {id:'helper',t:'도우미에게 물어보는 법',m:/도우미|챗봇|뭘\s*물어|뭐\s*물어|뭘\s*할\s*수|무엇을\s*할\s*수/,s:['가고 싶은 화면: 「상속세 계산하려고 해」, 「보험금 청구서」, 「소식지」','자료 찾기: 「달러 관련 자료 찾아줘」, 「지난 컨셉 중 간병 자료」, 「암 주요치료비 스크립트」','가격 비교: 「제일 싼 암 진단비」, 「50세 여자 뇌혈관 진단비 싼 곳」, 「종신 7년납 환급률 높은 순」','막혔을 때: 「자료를 못 읽어」, 「키가 만료됐대」 → 원인과 할 일을 알려 드립니다.','최근 업데이트: 「최근 업데이트 알려줘」, 「약관 분석 뭐가 바뀌었어?」, 「이번 달 바뀐 점」']}
];
/* 상품 비교 A4 출력 창(classic/print.js의 KIFPRINT): 이 창이나 포털 안 비교 도구 틀(iframe)에서 찾는다 (v2.5) */
function kprWin(){if(window.KIFPRINT)return window;var w=null;[].some.call(document.querySelectorAll('iframe'),function(f){try{if(f.contentWindow&&f.contentWindow.KIFPRINT&&f.offsetParent!==null){w=f.contentWindow;return true;}}catch(e){}return false;});return w;}
function kprOpen(){var w=kprWin();if(!w)return false;try{w.KIFPRINT.open();return true;}catch(e){return false;}}
function howto(id){var h=HOWTO.filter(function(x){return x.id===id;})[0];if(!h)return false;
  if(h.adm&&!isAdm()){bot('<p>「'+esc(h.t.replace(/^\(관리자\)\s*/,''))+'」는 관리자 전용 기능입니다. 필요하면 관리자에게 문의하세요.</p>');return true;}
  var a=[];if(h.go)a.push({l:SCR[h.go.p]?SCR[h.go.p].n+' 열기':'그 화면 열기',x:{k:'go',to:h.go},s:'p'});if(h.act)a.push({l:h.act==='model'?'⚙ 모델 고르기':'내 AI 등록 열기',x:{k:h.act},s:'p'});if(h.id==='upd')a.unshift({l:'최근 업데이트 보기',x:{k:'upd'},s:'p'});if(h.id==='cmpprint'&&kprWin())a.unshift({l:'지금 화면 A4 출력 열기',x:{k:'kpr'},s:'p'});if(h.doc2)a.unshift({l:h.doc2L||'설명서 열기',x:{k:'doc',f:h.doc2,t:h.doc2L},s:'p'});if(h.doc)a.unshift({l:h.docL||'설명서 열기',x:{k:'doc',f:h.doc,t:h.docL},s:'p'});
  a.push({l:'다른 사용 방법',x:{k:'howmenu'}});
  bot('<p><b>'+esc(h.t)+'</b></p><ol>'+h.s.map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ol>',a);return true;}
function howMenu(){var ad=isAdm();bot('<p>어떤 사용 방법이 궁금하세요? 누르면 순서대로 알려 드립니다.</p>',HOWTO.filter(function(h){return ad||!h.adm;}).map(function(h){return {l:h.t,x:{k:'how',id:h.id}};}));}

/* ---------- 포털 자료 불러오기 ---------- */
var CT=null,CTP=null,IDX=null,DJ={};
function setContent(c){CT=c;IDX=null;}
function jget(path){var u=new URL(path,ROOT).href;u+=(u.indexOf('?')<0?'?':'&')+'_='+Date.now();if(window.KIFD&&KIFD.url)u=KIFD.url(u);return fetch(u,{cache:'no-store'}).then(function(r){if(!r.ok)throw 0;return r.json();});}
function content(){if(CT)return Promise.resolve(CT);if(!CTP)CTP=jget('content.json').then(function(c){setContent(c);return c;}).catch(function(){CTP=null;return null;});return CTP;}
function cmpData(id){if(DJ[id])return DJ[id];DJ[id]=jget('classic/data/'+id+'.json').catch(function(){return jget('classic/base/'+id+'.json');}).catch(function(){delete DJ[id];return null;});return DJ[id];}
function fileExt(f){return (String(f||'').split('?')[0].split('.').pop()||'').toUpperCase();}
function ymOf(f){var m=String(f||'').match(/(20\d{2})-(\d{2})/);return m?m[1]+'.'+m[2]:'';}

/* ---------- 찾기 목록 만들기 ---------- */
function buildIdx(c){
  var L=[],add=function(o){o.n=norm(o.t);o.x=norm([o.t,o.s||'',o.x||''].join(' '));o.i=L.length;L.push(o);};
  var A=function(v){return Array.isArray(v)?v:[];};
  A(c.mats).forEach(function(m){if(!m||!m[1])return;add({k:m[2]==='이달의 컨셉'?'이달의 컨셉 자료':'교육 자료',t:m[1],s:m[3]||'',d:ymOf(m[4])||String(m[3]||'').slice(0,7),f:m[4],ty:m[0]});});
  var cps=A(c.concepts).slice();if(c.concept&&c.concept.title)cps.unshift(c.concept);var seenC={};
  cps.forEach(function(p){if(!p||!p.title)return;var key=(p.month||'')+p.title;if(seenC[key])return;seenC[key]=1;
    add({k:'이달의 컨셉',t:p.title,s:[p.product,p.target,p.desc].filter(Boolean).join(' · '),x:A(p.steps).join(' '),d:p.month||'',f:p.file||'',go:{p:'concept'}});});
  A(c.hypo).forEach(function(h){if(!h||!h[0])return;add({k:'대표 상품 가설',t:h[0],s:[h[1],h[2]].filter(Boolean).join(' · '),d:ymOf(h[3]),f:h[3]||'',go:{p:'hypo'}});});
  A(c.news).forEach(function(n){if(!n)return;add({k:'보험사 소식지',t:n[4]||((n[1]||'')+' 소식지'),s:[n[1],n[2]].filter(Boolean).join(' · '),d:n[5]||String(n[0]||'').slice(0,7),f:n[3]||'',go:{p:'news'}});});
  A(c.sched).forEach(function(x){if(!x||!x.t)return;add({k:'상품 개정 일정',t:(x.co?x.co+' ':'')+x.t,s:x.k||'',d:x.d||'',f:x.src||'',go:{p:'sched'}});});
  A(c.awards).forEach(function(a){if(!a||!a[0])return;add({k:'시상 공지',t:a[0],s:[a[1],a[3]].filter(Boolean).join(' · '),d:ymOf(a[4]),f:a[4]||'',go:{p:'award'}});});
  A(c.notices).forEach(function(n){if(!n||!n[1])return;add({k:'공지',t:n[1],d:String(n[0]||''),f:n[2]||'',go:{p:'home'}});});
  A(c.lect).forEach(function(l){if(!l)return;var t=l[1]||l[0];if(!t)return;add({k:'교육센터 강의',t:t,s:l[0]&&l[1]?l[0]:'',d:'',go:{p:'edu'}});});
  var sl=c.scriptlib||{};A(sl.blocks).forEach(function(b){if(!b||b.on===false||!b.title)return;
    var sf=A(sl.files).filter(function(f){return f&&f.title===b.file;})[0];
    add({k:'스크립트 자료실',t:b.title,s:b.core||'',x:[b.say,A(b.nums).join(' '),A(b.areas).join(' '),b.kind,b.src].join(' '),d:b.srcDate?String(b.srcDate).slice(0,7).replace('-','.'):'',f:sf?sf.file:'',body:{core:b.core,nums:A(b.nums),say:b.say,caution:b.caution,src:b.src}});});
  var cd=c.covdict||{};A(cd.rows).forEach(function(r){if(!r||!r.name)return;
    add({k:'담보 사전',t:(r.ins?r.ins+' ':'')+r.name,s:[r.area,r.pay,r.lim].filter(Boolean).join(' · '),x:[A(r.tr).join(' '),r.note,r.yu,r.gb].join(' '),d:r.at?String(r.at).slice(0,7).replace('-','.'):'',body:{core:[r.area?'보장 영역: '+r.area:'',A(r.tr).length?'보장 치료: '+A(r.tr).join(', '):'',r.pay?'지급: '+r.pay:'',r.lim?'한도: '+r.lim:''].filter(Boolean).join(' / '),nums:r.note?[r.note]:[],src:r.src}});});
  var op=c.onepick||{};A(op.cats).forEach(function(k){if(!k||!k.name)return;
    add({k:'이번 달의 원픽',t:k.name,s:[k.lead].concat(A(k.cols).map(function(x){return (x.co||'')+' '+(x.prod||'');})).join(' · '),d:op.month||'',go:{tool:'onepick'}});});
  var cm=c.cmpdata||{},CN={life:'생명보험 가이드북 비교',wholelife:'단기납 종신보험 비교',ceoterm:'경영인 정기보험 비교',critical3:'3대질병 진단비 비교',nonlife:'담보별 비교견적',onepick:'이번 달의 원픽'};
  Object.keys(cm).forEach(function(id){var x=cm[id]||{};add({k:'상품 비교 자료',t:CN[id]||x.title||id,s:x.title||'',d:x.month||'',upd:x.upd||'',f:x.file||'',go:{tool:id}});});
  return L;}
function idx(){return content().then(function(c){if(!c)return null;if(!IDX)IDX=buildIdx(c);return IDX;});}

/* ---------- 말 → 찾을 낱말 ---------- */
var SYN={
  '달러':['달러','usd','외화','$','美'],'외화':['달러','외화','usd'],'암':['암'],'뇌':['뇌','뇌혈관','뇌졸중','뇌출혈'],'심장':['심장','허혈','심근경색'],
  '간병':['간병','요양','장기요양'],'치매':['치매','인지'],'실손':['실손','실비'],'실비':['실손','실비'],'간편':['간편','유병','355','3.5.5','3·10·5'],
  '유병':['간편','유병'],'종신':['종신'],'연금':['연금'],'어린이':['어린이','자녀','태아'],'자녀':['어린이','자녀','태아'],'운전자':['운전자'],
  '법인':['법인','경영인','ceo','대표'],'경영인':['경영인','법인','ceo'],'수술':['수술'],'입원':['입원'],'진단':['진단'],'치료':['치료'],'환급':['환급'],'상속':['상속'],'증여':['증여']};
var STOP=/^(자료|자료들|자료중|자료중에|파일|거|것|게|좀|더|다|그|이|저|뭐|뭔|뭐야|뭐가|무엇|어디|어디에|어디있어|있어|있나|있나요|있는|있을까|있을까요|찾아|찾아줘|찾아줘요|찾고|찾을|찾기|찾는|찾아봐|검색|검색해|보여|보여줘|알려|알려줘|주세요|줘|싶어|싶은데|싶어요|해줘|해|요|관련|관련된|대한|대해|대해서|에대한|지난|예전|옛날|이전|중에|중|에서|담보|담보의|올라온|올린|포털|내용|좀더|그리고|또|나|저기|혹시|있으면|좋겠어|필요해|부탁해)$/;
function words(q){
  var t=String(q||'').replace(/[?!.,~·'"`「」()\[\]{}:;]/g,' ').split(/\s+/).filter(Boolean),out=[];
  t.forEach(function(w){w=w.toLowerCase();if(STOP.test(w))return;
    var b=w.replace(/(에\s*대한|에대해|에대한|관련된|관련|이랑|하고|에서|으로|에게|까지|부터|처럼|이나|이요|이에요|예요|입니다|인데|은요|는요|이야|야|은|는|이|가|을|를|의|에|로|와|과|도|만|요)$/,'');
    if(b.length<1||STOP.test(b))return;if(b.length===1&&!/[암뇌]/.test(b))return;out.push(b);});
  var seen={};return out.filter(function(w){if(seen[w])return false;seen[w]=1;return true;});}
function variants(w){var v=[norm(w)];Object.keys(SYN).forEach(function(k){if(w===k||w.indexOf(k)===0)SYN[k].forEach(function(s){v.push(norm(s));});});
  if(/진단금$/.test(w))v.push(norm(w.replace(/진단금$/,'진단비')));var s={};return v.filter(function(x){if(!x||s[x])return false;s[x]=1;return true;});}

/* ---------- 자료 찾기 ---------- */
var KORD={'이달의 컨셉':1,'이달의 컨셉 자료':1,'교육 자료':2,'스크립트 자료실':3,'담보 사전':4,'이번 달의 원픽':5,'상품 비교 자료':5,'대표 상품 가설':6,'보험사 소식지':7,'상품 개정 일정':8,'시상 공지':9,'공지':10,'교육센터 강의':11};
function score(it,W){var s=0,hit=0;W.forEach(function(vs){var best=0;vs.forEach(function(v){if(it.n.indexOf(v)>=0)best=Math.max(best,3);else if(it.x.indexOf(v)>=0)best=Math.max(best,1);});if(best)hit++;s+=best;});
  return {s:s,hit:hit};}
function kindWant(q){var K=[['스크립트',/스크립트|화법|멘트/],['담보 사전',/담보\s*사전|사전/],['보험사 소식지',/소식지/],['교육 자료',/교육\s*자료|교안|교육/],['이달의 컨셉',/컨셉/],['대표 상품 가설',/가설/],['시상 공지',/시상|캠페인/],['상품 개정 일정',/개정|판매\s*종료|절판|일정/],['이번 달의 원픽',/원픽/]];
  for(var i=0;i<K.length;i++)if(K[i][1].test(q))return K[i][0];return '';}
function search(q,L){
  var ws=words(q).filter(function(w){return !/^(스크립트|화법|멘트|사전|소식지|교육|교안|컨셉|가설|시상|캠페인|개정|일정|원픽|찾아줘|자료실)$/.test(w);}),W=ws.map(variants),want=kindWant(q);
  var R=[];if(!W.length&&!want)return {ws:ws,r:R,want:want};
  L.forEach(function(it){var sc=W.length?score(it,W):{s:1,hit:0};if(W.length&&!sc.s)return;
    var all=!W.length||sc.hit===W.length;if(W.length>1&&!all&&sc.hit<Math.ceil(W.length/2))return;
    var s=sc.s+(all?4:0)+(want&&it.k.indexOf(want)===0?3:0)-(want&&it.k.indexOf(want)!==0?2:0);
    if(want&&!W.length&&it.k.indexOf(want)!==0)return;
    R.push({it:it,s:s,full:all});});
  if(W.length>1){var full=R.filter(function(x){return x.full;});if(full.length>=3)R=full;}
  R.sort(function(a,b){if(b.s!==a.s)return b.s-a.s;var d=String(b.it.d||'').localeCompare(String(a.it.d||''));if(d)return d;return (KORD[a.it.k]||20)-(KORD[b.it.k]||20);});
  var seenT={};R=R.filter(function(x){var k=x.it.n;if(seenT[k])return false;seenT[k]=1;return true;});
  return {ws:ws,r:R,want:want};}
var FINDQ=/자료|찾아|찾고|찾을|찾는|검색|관련|에\s*대한|있어\?|있나|어디\s*(있|에)|스크립트|화법|담보\s*사전|교안/;
function find(q,quiet){
  return idx().then(function(L){
    if(!L){if(!quiet)bot('<p>포털 자료를 불러오지 못했습니다. 로그인 후 다시 물어봐 주세요.</p>');return 0;}
    var S0=search(q,L),R=S0.r;
    if(/달러|usd|외화/i.test(q))return usdProducts().then(function(u){show(S0,u,q,quiet);return R.length+(u?u.length:0);});
    show(S0,null,q,quiet);return R.length;});}
function show(S0,usd,q,quiet){
  var R=S0.r;if(!R.length&&!(usd&&usd.length)){if(!quiet)bot('<p>올라온 자료에서 「'+esc(S0.ws.join(' ')||q)+'」에 맞는 것을 찾지 못했습니다.</p>');return;}
  var top=R.slice(0,8),h='<p>올라온 자료에서 <b>'+esc(S0.ws.join(' · ')||S0.want)+'</b> 관련 자료 '+R.length+'건을 찾았습니다'+(R.length>8?' (앞의 8건)':'')+'.</p>';
  if(top.length)h+='<ol class="kh-find">'+top.map(function(x){var it=x.it;return '<li><span class="kh-k">'+esc(it.k)+'</span><b>'+esc(it.t)+'</b>'+(it.d?'<em>'+esc(it.d)+'</em>':'')+(it.s?'<span class="kh-s">'+esc(String(it.s).slice(0,90))+(String(it.s).length>90?'…':'')+'</span>':'')+'</li>';}).join('')+'</ol>';
  if(usd&&usd.length){h+='<p><b>상품 비교 자료 속 달러 상품</b></p><ul class="kh-find">'+usd.slice(0,8).map(function(u){return '<li><span class="kh-k">'+esc(u.tool)+'</span><b>'+esc(u.co)+'</b> '+esc(u.prod)+(u.raw?'<em>'+esc(u.raw)+'</em>':'')+'</li>';}).join('')+'</ul><p class="kh-src">'+esc(usd.src)+'</p>';}
  var a=top.map(function(x,i){var it=x.it;return {l:(i+1)+'. '+(it.body?'내용 보기':it.f?'열기':'화면으로')+' · '+(it.t.length>14?it.t.slice(0,13)+'…':it.t),x:{k:'item',i:it.i},s:i===0?'p':''};});
  if(usd&&usd.length)a.push({l:'단기납 종신 비교 열기',x:{k:'go',to:{tool:'wholelife'}}});
  bot(h,a);}
/* 비교 자료에서 달러 상품 뽑기 */
function usdProducts(){
  var T=[['wholelife','단기납 종신'],['ceoterm','경영인 정기']];
  return Promise.all([content()].concat(T.map(function(t){return cmpData(t[0]);}))).then(function(D){
    var c=D[0]||{},cm=c.cmpdata||{},out=[],seen={},src=[];
    T.forEach(function(t,i){var d=D[i+1];if(!d||!d.sets)return;var n=0;
      Object.keys(d.sets).forEach(function(k){(d.sets[k].rows||[]).forEach(function(r){if(!r.usd)return;var key=t[0]+r.co+r.prod;if(seen[key])return;seen[key]=1;n++;out.push({tool:t[1],co:r.co,prod:r.prod,raw:r.ga&&/\$/.test(r.ga)?'가입 '+r.ga:''});});});
      if(n){var x=cm[t[0]]||{};src.push(t[1]+' 비교자료'+(x.month?' '+x.month:'')+(x.upd?'(업데이트 '+x.upd+')':''));}});
    out.src='출처: '+src.join(' · ');return out;});}
function openItem(i){
  var it=(IDX||[])[i];if(!it){bot('<p>자료 목록이 바뀌었습니다. 다시 물어봐 주세요.</p>');return;}
  if(it.body){var b=it.body;bot('<p><span class="kh-k">'+esc(it.k)+'</span> <b>'+esc(it.t)+'</b></p>'+(b.core?'<p>'+esc(b.core)+'</p>':'')+(b.nums&&b.nums.length?'<ul>'+b.nums.slice(0,5).map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ul>':'')+
      (b.say?'<p><b>설명 예시</b> '+esc(b.say)+'</p>':'')+(b.caution?'<p class="kh-src">주의: '+esc(b.caution)+'</p>':'')+(b.src?'<p class="kh-src">출처: '+esc(b.src)+(it.d?' ('+esc(it.d)+')':'')+'</p>':''),
      it.f?[{l:'원본 자료 열기',x:{k:'file',f:it.f,t:it.t},s:'p'},{l:'설명 복사',x:{k:'copy',t:[b.core,b.say].filter(Boolean).join('\n')}}]:[{l:'설명 복사',x:{k:'copy',t:[b.core,b.say].filter(Boolean).join('\n')}}]);return;}
  if(it.f){openFile(it.f,it.t);return;}
  if(it.go)goTo(it.go);}
function openFile(f,t){
  if(PID==='portal'&&inPortal()&&KIFNAV.open&&KIFNAV.open(f,t)){if(innerWidth<=640)setTimeout(close,50);bot('<p>'+esc(jo(t||'자료','을','를'))+' 열었습니다. 다 보신 뒤 닫기(✕)를 누르고 도우미 버튼을 누르면 이 대화로 돌아옵니다.</p>');return;}
  var u=new URL(f,ROOT).href;if(window.KIFD&&KIFD.url)u=KIFD.url(u);var w=window.open(u,'_blank','noopener');
  bot(w===null?'<p>새 창이 막혔습니다. 주소창 오른쪽에서 팝업을 「항상 허용」한 뒤 다시 누르세요.</p>':'<p>'+esc(jo(t||'자료','을','를'))+' 새 창으로 열었습니다.</p>');}

/* v2.3: 포털 설명서(docs/…html)는 자료 보기 창이 아니라 새 창으로 바로 연다 */
function openDoc(f,t){var w=window.open(new URL(f,ROOT).href,'_blank');if(w)try{w.opener=null;}catch(_){}bot(!w?'<p>새 창이 막혔습니다. 주소창 오른쪽에서 팝업을 「항상 허용」한 뒤 다시 누르세요.</p>':'<p>'+esc(jo(t||'설명서','을','를'))+' 새 창으로 열었습니다.</p>');}

/* ---------- 가격 답: 제일 싼 ○○ 진단비 ---------- */
var CHEAP=/싼|싸게|싸요|저렴|최저|가장\s*낮|제일\s*낮|보험료\s*(낮|적)|가성비|최소\s*보험료/;
function cond(q){var a=q.match(/(\d{2})\s*세/)||q.match(/(\d)0\s*대/),age=a?(a[0].indexOf('대')>0?+a[1]*10:+a[1]):(/어린이|자녀|아이|태아/.test(q)?10:40);
  var sx=/여자|여성|여\b|여\s*\d|\d+\s*세?\s*여|주부|엄마|아내/.test(q)?['여']:/남자|남성|남\b|\d+\s*세?\s*남|아빠|남편/.test(q)?['남']:['남','여'];
  var kind=/생명|생보/.test(q)?'생명보험':/손해|손보/.test(q)?'손해보험':'';
  var uw=/유병|간편|355|3\.5\.5/.test(q)?'유병자':/건강\s*고지|건강체/.test(q)?'건강고지':'일반심사';
  return {age:age,sx:sx,kind:kind,uw:uw,child:/어린이|자녀|아이|태아/.test(q)};}
function nearest(list,age){var b=null;list.forEach(function(x){var n=parseInt(x,10);if(b===null||Math.abs(n-age)<Math.abs(parseInt(b,10)-age))b=x;});return b;}
function c3Key(q){if(/유사암|소액암/.test(q))return '유사암';if(/뇌/.test(q))return '뇌혈관';if(/심장|허혈|심근/.test(q))return '허혈성';if(/암/.test(q))return '암';return '';}
function coverWords(q){return words(q.replace(CHEAP,' ').replace(/제일|가장|보험료|보험|회사|상품|어디|곳|순서|순|비교|\d+\s*세|\d0\s*대|남자|여자|남성|여성|생명|생보|손해|손보|일반심사|간편|유병/g,' ')).map(function(w){return w.replace(/진단금$/,'진단비').replace(/^(암진단|암진단비)$/,'암진단비');});}
function price(q){
  var k3=c3Key(q),cw=coverWords(q);if(!k3&&!cw.length)return Promise.resolve(false);
  var C=cond(q);
  return Promise.all([content(),k3?cmpData('critical3'):null,cmpData('nonlife')]).then(function(D){
    var c=D[0]||{},cm=c.cmpdata||{},out=[],acts=[];
    /* 1) 3대질병 진단비 비교 */
    var d3=D[1];if(k3&&d3&&d3.sets){
      var keys=Object.keys(d3.sets).filter(function(k){var p=k.split('|');return p[1]===C.uw&&(!C.kind||p[0]===C.kind);});
      var ages=(d3.sets[keys[0]]||{}).ages||[],ag=nearest(ages,C.age);
      C.sx.forEach(function(sx){var rows=[];keys.forEach(function(k){(d3.sets[k].rows||[]).forEach(function(r){if(r.age!==ag||!r[sx]||r[sx][k3]==null)return;rows.push({co:r.co,prod:r.prod,v:r[sx][k3],kind:k.split('|')[0]});});});
        rows.sort(function(a,b){return a.v-b.v;});if(!rows.length)return;var od=odd(rows);rows=od.ok;
        out.push('<p><b>'+esc(ag+' '+sx+'자 · '+C.uw+(C.kind?' · '+C.kind:' · 손보·생보 함께'))+'</b> — '+esc(k3)+' 진단비 '+esc((d3.meta&&d3.meta.damboAmt&&d3.meta.damboAmt[k3])||'')+' 담보 보험료 낮은 순</p><ol class="kh-rank">'+
          rows.slice(0,3).map(function(r){return '<li><b>'+esc(r.co)+'</b><span>'+esc(r.prod)+(C.kind?'':' · '+r.kind)+'</span><em>월 '+won(r.v)+'</em></li>';}).join('')+'</ol>'+oddNote(od.bad));});
      var x3=cm.critical3||{};
      if(out.length){out.push('<p class="kh-src">출처: 3대질병 진단비 비교 · '+esc(x3.title||'3대질병 진단비 보험료')+(x3.month?' · 기준월 '+esc(x3.month):'')+(x3.upd?' · 업데이트 '+esc(x3.upd):'')+' · 조건: '+esc((d3.meta&&d3.meta['기준'])||'')+'</p>');acts.push({l:'3대질병 비교 화면 열기',x:{k:'go',to:{tool:'critical3'}},s:'p'});}}
    /* 2) 담보별 비교견적(손해보험 가이드북) */
    var dn=D[2];if(dn&&dn.groups){
      var G=dn.groups.filter(function(g){var cat=C.child?/어린이/.test(g.category):C.uw==='유병자'?/간편/.test(g.category):/장기종합|건강보험/.test(g.category);
        if(!cat)return false;if(C.kind==='생명보험'&&!/생명/.test(g.type+g.category))return false;if(C.kind!=='생명보험'&&/생명/.test(g.type))return false;if(C.uw==='건강고지'!==/건강고지/.test(g.type))return false;return true;});
      var ag2=nearest(G.map(function(g){return String(g.age);}),C.age),blk=[];
      C.sx.forEach(function(sx){var g=G.filter(function(g){return String(g.age)===ag2&&g.sex===sx;})[0];if(!g)return;
        var cv=pickCover(g.covers,k3,cw);if(!cv)return;
        var rows=Object.keys(cv.premium||{}).filter(function(co){return cv.premium[co]!=null;}).map(function(co){return {co:co,prod:String((g.products||{})[co]||'').replace(/[\u000b\n]+/g,' '),v:cv.premium[co]};}).sort(function(a,b){return a.v-b.v;});
        if(!rows.length)return;var od=odd(rows);rows=od.ok;
        blk.push('<p><b>'+esc(g.title)+'</b> — '+esc(cv.label)+(cv.basis?' '+esc(cv.basis):'')+' 담보 보험료 낮은 순</p><ol class="kh-rank">'+rows.slice(0,3).map(function(r){return '<li><b>'+esc(r.co)+'</b><span>'+esc(r.prod)+'</span><em>월 '+won(r.v)+'</em></li>';}).join('')+'</ol>'+oddNote(od.bad));});
      if(blk.length){var m=dn.meta||{};out=out.concat(blk);out.push('<p class="kh-src">출처: 담보별 비교견적(손해·생명 가이드북) · U/W 기준일 '+esc(m['U/W기준일']||'')+' · '+esc(String(m['기준']||'').replace(/^\d+세\s*·\s*/,''))+'</p>');acts.push({l:'담보별 비교견적 열기',x:{k:'go',to:{tool:'nonlife'}},s:out.length&&k3?'':'p'});}}
    if(!out.length)return false;
    bot('<p>올라온 비교 자료에서 찾은 결과입니다. 숫자는 그 자료의 기준 조건 그대로이며, 담보 하나의 월 보험료입니다.</p>'+out.join('')+'<p class="kh-src">나이·성별·심사 방식이 다르면 순위가 바뀝니다. 「50세 여자」, 「간편」, 「생보만」처럼 덧붙여 물어보세요. 고객 안내 전에는 해당 회사 가입설계서로 꼭 확인하세요.</p>',
      acts.concat([{l:'여자 기준으로',x:{k:'say',q:q.replace(/남자|남성/g,'')+' 여자'}},{l:'간편(유병자)으로',x:{k:'say',q:q+' 간편'}}]));
    return true;});}
/* 다른 회사보다 지나치게 낮은 값(중간값의 35% 미만)은 자료를 옮길 때 생긴 오류일 수 있어 순위에서 빼고 따로 알린다 */
function odd(rows){var v=rows.map(function(r){return r.v;}).sort(function(a,b){return a-b;}),md=v[Math.floor(v.length/2)]||0;var ok=[],bad=[];rows.forEach(function(r){(md&&rows.length>=4&&r.v<md*0.35?bad:ok).push(r);});return {ok:ok,bad:bad};}
function oddNote(bad){return bad.length?'<p class="kh-src">자료 값 확인 필요: '+bad.map(function(r){return esc(r.co)+' 월 '+won(r.v);}).join(', ')+' — 다른 회사보다 지나치게 낮아 자료 옮길 때 생긴 오류일 수 있어 순위에서 뺐습니다. 원본 비교표를 확인하세요.</p>':'';}
function pickCover(cs,k3,cw){
  var want=cw.map(norm).filter(Boolean);if(k3&&!want.length)want=[norm(k3==='뇌혈관'?'뇌혈관질환진단비':k3==='허혈성'?'허혈성심장질환진단비':k3==='유사암'?'유사암진단비':'암진단비')];
  if(k3==='암'&&want.length===1&&want[0]==='암')want=['암진단비'];
  var best=null,bs=-1;(cs||[]).forEach(function(c){var l=norm(c.label+' '+(c.key||''));var hit=want.filter(function(w){return l.indexOf(w)>=0||(w.length>2&&l.indexOf(w.replace(/비$/,''))>=0);}).length;if(!hit)return;
    var s=hit*10-l.length/10-(/유사암/.test(l)&&k3!=='유사암'?20:0);if(s>bs){bs=s;best=c;}});
  return best&&bs>0?best:null;}

/* ---------- 내 AI(API 키)가 있으면: 못 알아들은 말을 AI가 고르게 ---------- */
function aiReady(){var K=window.KIFAI;if(!K||!K.cfg)return false;try{var c=K.cfg(),p=c.prov,P=K.AIP||{};if(c.mode!=='ai')return false;
  if(p==='company')return !!(K.companyOk&&K.companyOk());if(p==='claudeapp')return true;return !!(P[p]&&P[p].key&&c.keys[p]);}catch(e){return false;}}
function aiRoute(q){
  return idx().then(function(L){L=L||[];
    var Q=window.KIFAI.scrub?KIFAI.scrub(q):q;
    var S0=search(q,L).r.slice(0,40).map(function(x){return x.it;});
    var rest=L.filter(function(it){return S0.indexOf(it)<0&&!/담보 사전|보험사 소식지/.test(it.k);}).slice(0,120);
    var cat=S0.concat(rest).map(function(it){return it.i+'|'+it.k+'|'+it.t+(it.d?'|'+it.d:'');}).join('\n');
    var menus=menuList().map(function(m){return m[0]+'|'+m[1]+'|'+((SCR[m[0]]||{}).w||'');}).join('\n');
    var calcs=CALCS.map(function(x){return x[0]+'|'+x[1];}).join('\n');
    var hows=HOWTO.map(function(h){return h.id+'|'+h.t;}).join('\n');
    var pr='너는 보험 영업 포털 「한보금on」의 길잡이다. FC의 말을 읽고 아래 목록 중에서만 골라 JSON 하나로만 답하라. 목록에 없는 메뉴·자료·숫자·가격을 지어내지 마라.\n'+
      '답 모양: {"type":"go|calc|find|price|howto|none","menu":"메뉴 id","calc":"계산기 id","ids":[자료 번호],"howto":"id","say":"FC에게 보여 줄 한 문장(존댓말, 50자 이내, 숫자·가격 금지)"}\n'+
      '- 화면을 열고 싶어 하면 go(menu), 계산하려 하면 calc, 올라온 자료를 찾으면 find(ids 최대 6개, 관련 높은 순), 가장 싼·저렴한 보험료를 물으면 price, 사용 방법을 물으면 howto, 모르겠으면 none.\n'+
      '\n[메뉴]\n'+menus+'\n\n[계산기]\n'+calcs+'\n\n[사용 방법]\n'+hows+'\n\n[올라온 자료: 번호|종류|제목|기준월]\n'+cat+'\n\n[FC의 말]\n'+Q;
    return KIFAI.ask(pr,{area:'helper',text:'',images:[],scanned:[],want:'{"type":...} JSON 하나',check:function(r){return r&&typeof r==='object'&&typeof r.type==='string';}});
  });}
function aiTry(q){
  if(!aiReady())return Promise.resolve(false);
  bot('<p>규칙으로 바로 알아듣지 못해 등록하신 AI에게 어느 메뉴·자료인지 물어보고 있습니다…</p>');
  return aiRoute(q).then(function(r){
    var say=r.say?'<p>'+esc(String(r.say).replace(/\d[\d,]*\s*원/g,'').slice(0,80))+'</p>':'';
    if(r.type==='go'&&r.menu){var m=menuList().filter(function(x){return x[0]===r.menu;})[0];if(m){if(say)bot(say);goTo(m[2]);return true;}}
    if(r.type==='calc'&&r.calc){var c=CALCS.filter(function(x){return x[0]===r.calc;})[0];if(c){if(say)bot(say);goTo({p:'calc',calc:c[0],name:c[1]});return true;}}
    if(r.type==='howto'&&r.howto&&howto(r.howto))return true;
    if(r.type==='price')return price(q).then(function(ok){if(!ok)bot('<p>가격을 비교할 수 있는 올라온 자료를 찾지 못했습니다. 지금 비교 자료는 3대질병 진단비와 담보별 비교견적, 단기납 종신·경영인 정기입니다.</p>');return true;});
    if(r.type==='find'&&Array.isArray(r.ids)&&IDX){var its=r.ids.map(function(i){return IDX[+i];}).filter(Boolean).slice(0,6);
      if(its.length){show({r:its.map(function(it){return {it:it,s:1};}),ws:[],want:'AI가 고른'},null,q,false);if(say)bot(say+'<p class="kh-src">AI가 자료 제목을 보고 고른 결과입니다. 내용은 열어서 확인하세요.</p>');return true;}}
    return false;
  }).catch(function(e){bot('<p>AI에게 묻지 못했습니다('+esc((window.KIFAI&&KIFAI.err?KIFAI.err(e):'')||(e&&e.code)||'연결 오류')+'). 아래에서 골라 주세요.</p>');return false;});}

/* ---------- 말 알아듣기 ---------- */
function ask(q){
  q=String(q||'').trim();if(!q)return;if(!S.open)open(true);
  user(q);W.ta.placeholder='예: 달러 관련 자료 찾아줘';
  var n=norm(q);
  /* 초성만 쓴 경우: 메뉴 이름 초성과 맞춰 본다 */
  if(onlyCho(q)){var c=n,hit=menuList().filter(function(m){return cho(norm(m[1])).indexOf(c)===0||cho(norm(m[1])).indexOf(c)>=0;});
    if(hit.length===1){goTo(hit[0][2]);return;}if(hit.length){bot('<p>「'+esc(q)+'」 초성에 맞는 메뉴입니다.</p>',hit.slice(0,4).map(function(m){return {l:m[1],x:{k:'go',to:m[2]}};}));return;}}
  /* 1) 고객 찾기 */
  var cm=q.match(/([가-힣]{2,4})\s*(고객|님|씨)(?![가-힣]*(정보|찾기))/)||q.match(/고객\s*(찾|검색)?[^가-힣]*([가-힣]{2,4})/);
  if(cm){var nm=cm[1]&&!/^(고객|찾기|검색)$/.test(cm[1])?cm[1]:cm[2];if(nm&&!/^(고객|찾기|검색|어떤|우리)$/.test(nm)){custFind(nm);return;}}
  /* 2) 문제 해결 */
  if(/(찾을\s*수\s*없|없다고\s*(나|떠|뜨)|못\s*읽|안\s*읽|안\s*돼|안돼|안\s*되|오류|에러|실패|막혔|멈췄|이상해|문제|왜\s*안|해결|만료|한도|깨져|깨진|비밀번호.*pdf|pdf.*비밀번호|스캔|암호|중복|잘렸)/.test(q)){
    var rs=RULES.filter(function(r){var re=ruleRe(r);return re&&re.test(q);});
    var sc=screenErrors();
    if(sc.length){scan(false,rs.length?rs[0].id:'');return;}
    if(rs.length){showRule(rs[0].id);if(rs.length>1)bot('<p>이런 경우일 수도 있습니다.</p>',rs.slice(1,4).map(function(r){return {l:r.t,x:{k:'rule',id:r.id}};}));return;}
    scan(true);return;}
  /* 1-9) v2.5 보안 보완: 자동 로그아웃·업데이트 알림 창은 「어떻게」 없이 말해도 사용 방법으로 */
  if(/자동\s*로그아웃|저절로\s*로그아웃|로그아웃\s*(돼|되|됐|이\s*돼)|튕겨|연장\s*(버튼|하|해)/.test(q)){howto('idle');return;}
  if(/업데이트\s*(알림|팝업|창)|팝업/.test(q)){howto('news');return;}
  if(isAdm()&&/해촉|위촉\s*(코드)?\s*(삭제|해지)|퇴사.*(막|차단)|접근\s*(차단|막)/.test(q)){howto('a_block');return;}
  /* 2-1) 사용 매뉴얼(풀버전·요약본) — 「매뉴얼」 「사용 설명서」만 말해도 두 버튼으로 연다 (v2.4) */
  if(/매뉴얼|(사용|활용)\s*설명서/.test(q)&&!/(API|에이피아이|키\s*등록|청구|기본형\s*매뉴얼)/i.test(q)){howto('manual');return;}
  /* 2-2) 상품 비교 출력·인쇄·PDF — 「방법」을 안 붙여도 안내 (v2.5) */
  if(HOWTO.filter(function(h){return h.id==='cmpprint';})[0].m.test(q)){howto('cmpprint');return;}
  /* 3) 사용 방법 */
  if(/(어떻게|방법|는\s*법|사용법|순서|요령)/.test(q)&&!CHEAP.test(q)){
    var ad=isAdm(),hw=HOWTO.filter(function(h){return (ad||!h.adm)&&h.m.test(q);});
    if(!hw.length&&!ad){var ha=HOWTO.filter(function(h){return h.adm&&h.m.test(q);})[0];if(ha){howto(ha.id);return;}}
    if(hw.length){howto(hw[0].id);if(hw.length>1)bot('<p>이것도 찾으셨나요?</p>',hw.slice(1,4).map(function(h){return {l:h.t,x:{k:'how',id:h.id}};}));return;}
    if(/사용\s*(법|방법)|쓰는\s*법|어떻게\s*(써|사용)/.test(q)&&!NAV.some(function(r){return r.id!=='home'&&(r.re.test(n)||r.re.test(q));})){help();howMenu();return;}}
  /* 3-1) 최근 업데이트 · 바뀐 점 · 지금 버전 (version.json history) */
  if(UPDQ.test(q)&&!/자료\s*(올리|업로드)|비교\s*자료\s*업데이트\s*(하는|방법)/.test(q)){updates(q,0);return;}
  /* 4) 점검 · 설명 · 다음 */
  if(/점검|빠진|빈\s*칸|입력.*확인|확인해\s*줘/.test(q)){check();return;}
  if(/전체\s*메뉴|메뉴\s*(뭐|목록|전체)|무슨\s*메뉴/.test(q)){menu();return;}
  if(/(이|지금|여기)\s*(화면|메뉴|페이지).*(뭐|설명|어떻게)|설명해/.test(q)&&!NAV.some(function(r){return r.id!=='home'&&r.re.test(n);})){help();return;}
  if(/다음.*(뭐|할\s*일|단계)|이제\s*뭐|뭐\s*하면/.test(q)){next();return;}
  if(/오늘.*할\s*일|할\s*일/.test(q)){today();return;}
  if(/관리자.*(알려|알리|신고|문의)/.test(q)){notify({});return;}
  /* 5) 가격 질문: 「제일 싼 암 진단비」 — 단기납 종신은 비교 화면 정렬로(아래 화면 이동 규칙) */
  if(CHEAP.test(q)&&!/종신|단기납/.test(q)){price(q).then(function(ok){if(ok)return;navOrFind(q,n);});return;}
  /* 6) 자료 찾기: 「달러 관련 자료 찾아줘」 */
  if(FINDQ.test(q)&&!/자료\s*(관리|올리|보관|함)|못\s*찾|고객\s*찾/.test(q)){find(q).then(function(cnt){if(cnt)return;var t=navRule(q,n);if(t){goTo(t);return;}fallback(q);});return;}
  navOrFind(q,n);
}
function isAdm(){try{var m=window.KIFNAV&&KIFNAV.me?KIFNAV.me():null;if(m)return m.role==='admin';}catch(e){}try{var t=JSON.parse(localStorage.getItem('kif_tok')||'null'),p=t&&t.token?JSON.parse(decodeURIComponent(escape(atob(String(t.token).split('.')[0].replace(/-/g,'+').replace(/_/g,'/'))))):null;return !!(p&&p.role==='admin');}catch(e){}return false;}
function navRule(q,n){for(var i=0;i<NAV.length;i++){var r=NAV[i];if(r.adm&&!isAdm())continue;if(r.re.test(n)||r.re.test(q))return typeof r.go==='function'?r.go(q):JSON.parse(JSON.stringify(r.go));}return null;}
function navOrFind(q,n){
  /* 관리자 전용 화면을 FC가 찾을 때 */
  if(!isAdm()){var ra=NAV.filter(function(r){return r.adm&&(r.re.test(n)||r.re.test(q));})[0];if(ra){bot('<p>「'+esc(tName(ra.go))+'」는 관리자 전용 화면입니다. 필요하면 관리자에게 문의하세요.</p>',[{l:'원격 지원 요청',x:{k:'go',to:{p:'remote'}}},{l:'사용 방법 보기',x:{k:'howmenu'}}]);return;}}
  /* 화면 이동 */
  var t=navRule(q,n);if(t){goTo(t);return;}
  /* 지금 단기납 종신 화면이면 조건 말만으로도 */
  if(curScr()==='wholelife'){var s=slots(q),cl=s.clicks.slice();if(/보험료|싼/.test(q))cl.push('월 보험료');if(/환급률/.test(q))cl.push('환급률');if(cl.length){goTo({tool:'wholelife',clicks:cl,sum:'wl'});return;}}
  /* 규칙에 없는 말: 먼저 올라온 자료에서 찾아보고, 없으면 AI(등록한 경우) → 비슷한 메뉴 */
  idx().then(function(L){var r=L?search(q,L):null;if(r&&r.r.length&&r.r[0].s>=4){find(q);return;}fallback(q);});
}
function fallback(q){
  aiTry(q).then(function(ok){if(ok)return;
    var cand=guess(q);
    bot('<p>말씀을 정확히 알아듣지 못했습니다. 이 중에 찾으시는 화면이 있나요?</p>'+(aiReady()?'':'<p class="kh-src">「내 AI 등록」에서 API 키를 등록해 두면 이런 말도 AI가 알아듣고 메뉴·자료를 골라 드립니다.</p>'),
      cand.map(function(m){return {l:m[1],x:{k:'go',to:m[2]}};}).concat([{l:'사용 방법 보기',x:{k:'howmenu'}},{l:'전체 메뉴 보기',x:{k:'menu'}}]));});
}
function menuList(){return [
  ['home','홈',{p:'home'}],['compare','상품 비교',{p:'compare'}],['wholelife','단기납 종신보험 비교',{tool:'wholelife'}],['critical3','3대질병 진단비 비교',{tool:'critical3'}],['ceoterm','경영인 정기보험 비교',{tool:'ceoterm'}],
  ['nonlife','담보별 비교견적',{tool:'nonlife'}],['life','생명보험 가이드북 비교',{tool:'life'}],['onepick','이번 달의 원픽',{tool:'onepick'}],['ai','AI보장분석 기본형',{p:'ai'}],['ai2','AI보장분석 고급형',{p:'ai2'}],
  ['arcbox','내 자료함',{p:'arcbox'}],['hypo','대표 상품 가설',{p:'hypo'}],['concept','이달의 컨셉',{p:'concept'}],['claimform','보험금 청구서',{p:'claimform'}],['news','보험사 소식지',{p:'news'}],
  ['sched','상품 개정 일정',{p:'sched'}],['award','시상 공지',{p:'award'}],['edu','온라인 교육센터',{p:'edu'}],['policy','약관 분석',{p:'policy'}],['calc','금융계산기',{p:'calc'}],
  ['uw','언더라이팅 인수기준',{p:'uw'}],['car','자동차 비교견적',{p:'car'}],['sangjo','상조 서비스',{p:'sangjo'}],['remote','원격 지원 요청',{p:'remote'}],['me','내 정보 · 자료 보관',{p:'me'}]];}
function guess(q){var n=norm(q),c=cho(n),L=menuList().map(function(m){var nm=norm(m[1]),s=0;
    for(var i=0;i<n.length-1;i++){if(nm.indexOf(n.substr(i,2))>=0)s+=2;}
    if(cho(nm).indexOf(c.slice(0,2))>=0)s+=1;if(SCR[m[0]]&&norm(SCR[m[0]].w).indexOf(n.slice(0,2))>=0)s+=1;return [s,m];});
  L.sort(function(a,b){return b[0]-a[0];});var top=L.filter(function(x){return x[0]>0;}).slice(0,3).map(function(x){return x[1];});
  return top.length?top:menuList().filter(function(m){return /^(compare|ai|calc)$/.test(m[0]);});}

/* ---------- 화면 옮기기 ---------- */
function goTo(t){
  if(!t)return;var name=tName(t);
  if(t.tab){try{localStorage.setItem('kif_adm_tab',t.tab);}catch(e){}}
  ss(PK,{t:t,at:Date.now()});
  S.arrive={name:name,t:t,at:Date.now()};S.navAt=Date.now();save();
  bot('<p><b>'+esc(name)+'</b> 화면으로 옮깁니다'+(t.clicks&&t.clicks.length?' (조건: '+esc(t.clicks.join(' · '))+')':'')+'.</p>');
  /* 포털 안이면 화면 전환, 아니면 그 화면 주소로 */
  if(PID==='portal'&&inPortal()){
    if(t.tool)KIFNAV.cmp(t.tool);else if(t.p)KIFNAV.go(t.p);
    setTimeout(arrive,60);return;}
  if(PID==='portal'){ss(GK,t);bot('<p>로그인하시면 바로 이어서 열어 드립니다.</p>');return;}
  /* 지금 화면이 그 화면이면 다시 불러오지 않고 조건만 맞춘다 */
  if((t.tool&&PID===t.tool)||(t.calc&&PID==='calc')||(t.adv&&PID==='adv')){setTimeout(function(){applyPreset();arrive();},30);return;}
  if(t.tool){location.href=ROOT+'classic/'+t.tool+'.html';return;}
  if(t.adv&&PID==='adv'){applyPreset();return;}
  ss(GK,t);location.href=ROOT+'index.html';
}
/* 옮긴 뒤 이어서 안내 */
function arrive(){
  var a=S.arrive;if(!a)return;delete S.arrive;save();
  var t=a.t||{},id=t.tool||t.p||(t.adv?'ai2':''),sc=SCR[id]||{};
  var txt='<p><b>'+esc(a.name||scrName(id))+'</b> 화면으로 왔습니다.'+(sc.nx?' 다음은 '+esc(sc.nx.replace(/^\s+/,'')):'')+'</p>';
  if(t.calc)txt='<p><b>'+esc(t.name||'금융계산기')+'</b>를 열었습니다. 숫자를 넣으면 바로 계산됩니다.</p>';
  if(t.claimc){var fr=document.querySelector('iframe[name="calcfr"]');if(fr)fr.src=ROOT+'calc/claim.html?embed=1#'+t.claimc;else if(PID==='calc'&&/claim/.test(location.pathname))location.hash=t.claimc;txt='<p><b>'+esc(t.name)+'</b> 화면을 열었습니다. 진료비·사고 내용을 넣으면 받을 보험금을 계산합니다.</p>';}
  if(!t.sum)bot(txt);else S.wait={txt:txt,at:Date.now()},save();
  where();quick();
}
function arriveResult(r){
  var w=S.wait;delete S.wait;save();
  var h=(w?w.txt:'')+(r.sum||'');
  if(r.miss&&r.miss.length)h+='<p class="kh-src">이 화면에 없는 조건이라 맞추지 못한 것: '+esc(r.miss.join(', '))+'</p>';
  if(h)bot(h,r.sum?[{l:'7년납으로 보기',x:{k:'say',q:'종신 7년납 보험료 낮은 순'}},{l:'환급률 높은 순',x:{k:'say',q:'종신 환급률 높은 순'}}]:[]);
}
addEventListener('message',function(e){if(e.origin!==location.origin||!e.data||e.data.kh!=='res')return;arriveResult(e.data);});

/* ---------- 설명 · 메뉴 · 다음 ---------- */
var VJ=null;function ver(){if(VJ)return Promise.resolve(VJ);return fetch(ROOT+'version.json',{cache:'no-store'}).then(function(r){return r.json();}).then(function(j){VJ=j;return j;}).catch(function(){return null;});}
function help(){
  var id=curScr(),sc=SCR[id];
  if(!sc){bot('<p>'+esc(scrName(id))+' 화면입니다. 하고 싶은 일을 말씀해 주시면 맞는 화면으로 안내합니다.</p>');return;}
  var h='<p><b>'+esc(sc.n)+'</b>: '+esc(sc.w)+'</p>';
  if(sc.st)h+='<p>쓰는 순서</p><ol>'+sc.st.map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ol>';
  if(sc.nx)h+='<p>'+esc(sc.nx)+'</p>';
  bot(h);
  ver().then(function(j){if(!j||!j.history)return;var key=sc.n.replace(/\s.*$/,'');var L=j.history.filter(function(x){return x.text&&x.text.indexOf(key)>=0;}).slice(0,2);
    if(L.length)bot('<p>최근 바뀐 점</p><ul>'+L.map(function(x){return '<li>'+esc((x.date||'')+' '+String(x.text).slice(0,110))+(String(x.text).length>110?'…':'')+'</li>';}).join('')+'</ul>');});
}
function menu(){
  var G=[['영업 도구',['compare','ai','ai2','arcbox','hypo','concept','claimform']],['공지 · 시상',['news','sched','award']],['교육 · 연계',['edu','policy','calc','uw','car','sangjo','remote']]];
  if(isAdm())G.push(['관리자',['admin','rules','cadmin','covdict','scriptlib']]);
  var h='<p>포털 메뉴입니다. 누르면 바로 옮겨 드립니다.</p>'+G.map(function(g){return '<p><b>'+esc(g[0])+'</b><br>'+g[1].map(function(id){return esc(SCR[id].n)+': '+esc(SCR[id].w.split('.')[0]);}).join('<br>')+'</p>';}).join('');
  bot(h,[['상품 비교',{p:'compare'}],['AI보장분석 기본형',{p:'ai'}],['AI보장분석 고급형',{p:'ai2'}],['금융계산기',{p:'calc'}],['상품 개정 일정',{p:'sched'}]].map(function(x){return {l:x[0],x:{k:'go',to:x[1]}};}));
}
function next(){
  var id=curScr();
  if(id==='ai'&&window.AIMOD&&AIMOD.helper){var i=AIMOD.helper.info();
    if(!i||!i.cust){bot('<p>먼저 왼쪽 목록에서 고객을 고르거나 「새 고객」을 만드세요. 그다음 ① 고객 정보에 이름·생년월일을 넣습니다.</p>');return;}
    var bad=i.files.filter(function(f){return f.bad;});
    if(bad.length){scan(false);return;}
    var n=i.step,tip={1:'이름·생년월일·성별을 넣고 「저장하고 다음」을 누르세요. 그다음 ② 기존 계약 입력에서 증권·가입설계서를 첨부합니다.',2:'증권·가입설계서를 첨부하면 AI가 담보를 읽습니다. 읽은 계약을 펼쳐 금액을 확인하고 「확인 완료」를 누른 뒤 다음으로 가세요.',9:'상담 관점(옵션)과 샘플을 고른 뒤 「다음」을 누르면 기계약 분석으로 갑니다.',3:'기계약 분석 결과(부족·충분 보장)를 확인하고, 제안할 상품이 있으면 ⑥ 제안안 입력으로 가세요.',8:'제안할 가입설계서를 「신규」로 첨부하세요. 같은 설계서를 두 번 넣지 않도록 주의하세요.',10:'제안서에 넣을 옵션과 견본을 고르세요.',4:'제안서를 확인한 뒤 인쇄하거나 「내 자료함」에 보관하세요. 숫자는 가입설계서와 한 자리씩 대조해 주세요.'}[n];
    bot('<p>지금 <b>'+esc(i.stepName||'첫 화면')+'</b> 단계입니다'+(i.cust?' (고객 '+esc(i.cust.name||'')+')':'')+'.</p><p>'+esc(tip||'고객을 고르면 ① 고객 정보부터 시작합니다.')+'</p>',[{l:'입력 점검',x:{k:'check'}},{l:'문제 해결',x:{k:'scan'}}]);return;}
  var sc=SCR[id];bot('<p>'+esc(sc&&sc.nx?sc.nx:'하고 싶은 일을 말씀해 주세요. 맞는 화면으로 옮겨 드립니다.')+'</p>');
}

/* ---------- 최근 업데이트 (v2.2) ----------
   version.json의 history(포털을 고칠 때마다 한 줄씩 쌓이는 업데이트 기록)를 그대로 찾아 답한다.
   그래서 새 기능을 올리며 history에 적으면 도우미 코드를 고치지 않아도 그 변경을 답할 수 있다. */
var UPDQ=/업데이트|업그레이드|새\s*기능|새로\s*(생긴|나온|추가|바뀐)|바뀐\s*(점|것|거|게|내용|기능)|뭐가\s*바뀌|뭐\s*바뀌|무엇이\s*바뀌|바뀌었|변경\s*(사항|내용|점|된)|변동\s*(사항|내용)?|달라진|개선\s*(된|사항|내용)|패치|(지금|현재|최신|포털)\s*버전|버전\s*(뭐|몇|이|은|정보)|v\d+\.\d+|언제\s*(바뀌|생겼|추가)|추가된\s*(기능|것)|릴리스|업뎃/i;
var UPDW=/^(업데이트|업데이트된|업데이트한|업그레이드|업뎃|새|새로|새로운|기능|기능들|생긴|나온|추가|추가된|추가된거|바뀐|바뀐거|바뀐것|바뀐게|바뀐점|바뀌었|바뀌었어|바뀌었나|바뀌었나요|바뀌었어요|뭐가|뭐|무엇이|변경|변경사항|변경된|변경점|변동|변동사항|사항|내용|달라진|달라졌|개선|개선된|패치|버전|최근|최근에|최신|요즘|지금|현재|포털|모든|전체|목록|정리|정리해|기록|이력|언제|생겼|생겼어|점|것|거|게|들|이번|이번주|이번달|오늘|어제|주|달|지난주|지난달|그동안|지금까지|사이|동안|월|었어|었어요|었나|었나요|었지|었는지|었니|었|나요|는지|알려|알려줘|보여|보여줘|궁금|궁금해|말해|말해줘|있어|있나|있나요|뭐야|뭔데|좀)$/;
function updTxt(h){return String(h&&(h.text||h.note)||'');}
function updVer(h){return String(h&&(h.version||h.v)||'');}
function updHead(t){var m=t.match(/^(.{4,70}?)(\(|:|：|—| - )/);return (m?m[1]:t.slice(0,60)).trim();}
function updRange(q){var now=new Date(),pad=function(n){return (n<10?'0':'')+n;},ymd=function(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());};
  if(/오늘/.test(q))return {a:ymd(now),b:ymd(now),t:'오늘'};
  if(/어제/.test(q)){var y=new Date(now-864e5);return {a:ymd(y),b:ymd(y),t:'어제'};}
  if(/이번\s*주|최근\s*(일주일|1주|한\s*주|7일)/.test(q))return {a:ymd(new Date(now-6*864e5)),b:ymd(now),t:'최근 7일'};
  if(/지난\s*주/.test(q))return {a:ymd(new Date(now-13*864e5)),b:ymd(new Date(now-7*864e5)),t:'지난주'};
  if(/이번\s*달|이달/.test(q))return {a:now.getFullYear()+'-'+pad(now.getMonth()+1)+'-01',b:ymd(now),t:'이번 달'};
  if(/지난\s*달/.test(q)){var d=new Date(now.getFullYear(),now.getMonth()-1,1);return {a:d.getFullYear()+'-'+pad(d.getMonth()+1)+'-01',b:d.getFullYear()+'-'+pad(d.getMonth()+1)+'-31',t:'지난달'};}
  var m=q.match(/(1[0-2]|[1-9])\s*월/);if(m){var mo=+m[1],yr=now.getFullYear();if(mo>now.getMonth()+1)yr--;return {a:yr+'-'+pad(mo)+'-01',b:yr+'-'+pad(mo)+'-31',t:yr+'년 '+mo+'월'};}
  return null;}
function updates(q,off,more){
  off=off||0;
  VJ=null; /* 늘 최신 기록 */
  ver().then(function(j){
    if(!j||!Array.isArray(j.history)){bot('<p>업데이트 기록(version.json)을 불러오지 못했습니다. 잠시 뒤 다시 물어 주세요.</p>');return;}
    var H=j.history.filter(function(h){return h&&updTxt(h);});
    var head='<p>지금 포털 버전은 <b>'+esc(j.version||updVer(H[0])||'')+'</b>'+(j.updated?' ('+esc(j.updated)+' 업데이트)':'')+'입니다.</p>';
    if(/(지금|현재|최신|포털)\s*버전|버전\s*(뭐|몇|정보)/.test(q)&&!/바뀐|변경|업데이트|새\s*기능/.test(q)){
      bot(head,[{l:'최근 업데이트 보기',x:{k:'upd'},s:'p'}]);return;}
    var vm=q.match(/v?(\d+\.\d+(?:\.\d+)?)/i),rg=updRange(q);
    var W=words(q.replace(UPDQ,' ')).filter(function(w){return !UPDW.test(w)&&!/^\d+월?$/.test(w)&&!/^v?\d+\.\d+/.test(w);});
    /* 메뉴·화면 이름을 낱말로 풀기 (「보장분석」 → 보장분석·기본형 …) */
    var L=H.map(function(h,i){return {h:h,i:i,t:norm(updTxt(h))};});
    if(vm)L=L.filter(function(x){var v=updVer(x.h).replace(/^v/i,'');return v===vm[1]||v.indexOf(vm[1]+'.')===0;});
    if(rg)L=L.filter(function(x){var d=String(x.h.date||'');return d>=rg.a&&d<=rg.b;});
    var topic=W.length?W.join(' '):'';
    if(W.length){var VS=W.map(variants);
      var sc=L.map(function(x){var hit=0;VS.forEach(function(vs){if(vs.some(function(v){return v&&x.t.indexOf(v)>=0;}))hit++;});return {x:x,hit:hit};});
      var need=VS.length>=3?VS.length-1:VS.length;
      sc=sc.filter(function(o){return o.hit>=need;});
      sc.forEach(function(o){var hd=norm(updHead(updTxt(o.x.h)));o.top=VS.some(function(vs){return vs.some(function(v){return v&&hd.indexOf(v)>=0;});})?1:0;});
      sc.sort(function(a,b){return (b.top-a.top)||(b.hit-a.hit)||(a.x.i-b.x.i);});
      L=sc.map(function(o){return o.x;});}
    var cond=[];if(topic)cond.push('「'+topic+'」');var srt=topic?' (제목에 맞는 것 먼저, 그다음 최신순)':'(최신순)';if(rg)cond.push(rg.t);if(vm)cond.push('v'+vm[1]);
    if(!L.length){bot((off||more?'':head)+'<p>'+(cond.length?esc(cond.join(' · '))+'에 맞는 ':'')+'업데이트 기록을 찾지 못했습니다.</p><p class="kh-src">메뉴 이름(예: 약관 분석, 보장분석, 상품 비교, 도우미)이나 기간(이번 달, 12월)으로 다시 물어 보세요.</p>',[{l:'최근 업데이트 전체',x:{k:'upd'},s:'p'},{l:'사용 방법 보기',x:{k:'howmenu'}}]);return;}
    var N=cond.length?5:6,P=L.slice(off,off+N);
    var h=(off?'':head)+'<p>'+(cond.length?esc(cond.join(' · '))+' 관련 업데이트 ':'최근 업데이트 ')+'<b>'+L.length+'건</b> 중 '+(off+1)+'~'+(off+P.length)+'번째입니다'+srt+'.</p>';
    h+=P.map(function(x){var t=updTxt(x.h);return '<details class="kh-upd"'+(cond.length&&P.length<=2?' open':'')+'><summary><b>'+esc(x.h.date||'')+'</b> '+esc(updVer(x.h))+' · '+esc(updHead(t))+'</summary><p>'+esc(t)+'</p></details>';}).join('');
    h+='<p class="kh-src">제목을 누르면 자세한 내용이 펼쳐집니다. 기준: 포털 업데이트 기록(version.json).</p>';
    var A=[];if(off+N<L.length)A.push({l:'더 이전 업데이트',x:{k:'upd',q:q,off:off+N},s:'p'});
    var t=navRule(q,norm(q));if(t&&topic)A.push({l:tName(t)+' 열기',x:{k:'go',to:t}});
    if(!cond.length)A.push({l:'이번 달 바뀐 점',x:{k:'say',q:'이번 달 업데이트'}});
    A.push({l:'사용 방법 보기',x:{k:'howmenu'}});
    bot(h,A);
  });
}

/* ---------- 화면의 오류·경고 읽기 ---------- */
function docs(){var L=[document];document.querySelectorAll('iframe').forEach(function(f){try{if(f.contentDocument&&vis(f))L.push(f.contentDocument);}catch(e){}});return L;}
function screenErrors(){
  var out=[],seen={};
  docs().forEach(function(d){d.querySelectorAll('.bad,.upfix,.cd-bad,.err,.error,.warn,[role=alert],#err,.toast,.kai-err,.note.bad').forEach(function(el){
    if(W.box&&W.box.contains(el))return;if(!vis(el))return;var t=(el.textContent||'').replace(/\s+/g,' ').trim();if(t.length<6||t.length>500||seen[t])return;seen[t]=1;
    var li=el.closest('li'),fid=li&&li.querySelector('[data-a="reFile"],[data-a="delFile"]');out.push({t:t,fid:fid?fid.getAttribute('data-id'):'',el:el});});});
  return out;}
function ruleFor(t){for(var i=0;i<RULES.length;i++){var re=ruleRe(RULES[i]);if(re&&re.test(t))return RULES[i];}return null;}
function scan(fromBtn,hint){
  var E=screenErrors().filter(function(e){return !/^👉/.test(e.t);});
  /* 기본형 자료 목록: 못 읽은 파일 */
  var info=window.AIMOD&&AIMOD.helper&&curScr()==='ai'?AIMOD.helper.info():null;
  var bad=info?info.files.filter(function(f){return f.bad;}):[];
  if(!E.length&&!bad.length){
    if(hint){showRule(hint);return;}
    bot('<p>지금 화면에는 빨간 안내나 오류 문구가 보이지 않습니다. 어떤 문제가 있는지 한 줄로 적어 주세요.</p>',
      ['자료를 못 읽어요','AI 키가 만료됐대요','붙여넣은 답을 못 가져와요','신계약이 중복이래요','인쇄가 안 돼요'].map(function(x){return {l:x,x:{k:'say',q:x}};}));return;}
  var shown=0;
  bad.forEach(function(f){if(shown>=3)return;shown++;var r=ruleFor((f.read||'')+' '+(f.fix||''))||ruleFor(f.fmt==='pdf'?'스캔':'')||RULES[0];showRule(r.id,(f.read||'').replace(/^보관만 됨 — /,''),f);});
  E.forEach(function(e){if(shown>=3)return;if(bad.some(function(f){return e.t.indexOf(f.name)>=0||(f.read&&e.t.indexOf(f.read.slice(8,30))>=0)||(f.fix&&e.t.indexOf(f.fix.slice(0,20))>=0);}))return;
    var r=ruleFor(e.t);if(!r)return;shown++;showRule(r.id,e.t);});
  if(!shown){bot('<p>화면에 이런 안내가 있습니다.</p><div class="kh-err">'+esc(E[0].t)+'</div><p>규칙표에 없는 경우라 관리자에게 알려 주시면 확인하겠습니다.</p>',[{l:'관리자에게 알릴 내용 만들기',x:{k:'notify',err:E[0].t}}]);}
}
function showRule(id,errTxt,file){
  var r=RULES.filter(function(x){return x.id===id;})[0];if(!r)return;
  var f=r.f;
  if(f==='KEY'){var p=(window.KIFAI&&KIFAI.cfg)?KIFAI.cfg().prov:'';var nm={claude:'Claude',gemini:'Gemini',openai:'ChatGPT'}[p];f=(KEYHELP[p]||KEYHELP.other).slice();if(nm)f.unshift('지금 쓰는 AI는 '+nm+'입니다. 아래 순서로 새 키를 받으세요.');}
  var h='<p><b>'+esc(r.t)+'</b>'+(file?' · '+esc(file.name):'')+'</p>'+(errTxt?'<div class="kh-err">'+esc(String(errTxt).slice(0,240))+'</div>':'')+'<p class="kh-cause">원인: '+esc(r.c)+'</p><p>이렇게 하세요</p><ol>'+(f||[]).map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ol>';
  var A=[];(r.a||[]).forEach(function(a){
    if(a==='ocr'&&file&&file.mem&&file.fmt==='pdf')A.push({l:'문자 인식으로 다시 읽기',x:{k:'ocr',fid:file.id},s:'p'});
    else if(a==='ocr'&&!file&&curScr()==='ai'){var bf=failedPdf();if(bf)A.push({l:'문자 인식으로 다시 읽기 ('+bf.name+')',x:{k:'ocr',fid:bf.id},s:'p'});}
    if(a==='reread'&&file&&file.mem)A.push({l:'다시 읽기',x:{k:'reread',fid:file.id}});
    if(a==='aiset')A.push({l:'내 AI 등록 열기',x:{k:'aiset'},s:A.length?'':'p'});
    if(a==='paste')A.push({l:'복사·붙여넣기로 대신하기',x:{k:'paste'}});
    if(a==='model')A.push({l:'⚙ 모델 고르기',x:{k:'model'},s:A.length?'':'p'});
    if(a==='check')A.push({l:'입력 점검',x:{k:'check'},s:'p'});
    if(a==='step2')A.push({l:'② 기존 계약 입력으로',x:{k:'step2'},s:'p'});
    if(a==='arcbox')A.push({l:'내 자료함 열기',x:{k:'go',to:{p:'arcbox'}}});
  });
  if(file&&!file.mem&&/보관만/.test(file.read||''))h+='<p class="kh-src">원본 파일이 이 화면에 남아 있지 않아(새로고침) 다시 읽으려면 같은 파일을 한 번 더 첨부해야 합니다.</p>';
  A.push({l:'그래도 안 되면 관리자에게 알리기',x:{k:'notify',rule:r.id,err:errTxt||'',fmt:file?file.fmt:''},s:'g'});
  A.push({l:'원격 지원 요청',x:{k:'go',to:{p:'remote'}},s:'g'});
  bot(h,A);
}
function failedPdf(){var i=window.AIMOD&&AIMOD.helper?AIMOD.helper.info():null;if(!i)return null;return i.files.filter(function(f){return f.bad&&f.fmt==='pdf'&&f.mem;})[0]||null;}

/* ---------- 바로 고치기 ---------- */
function doOcr(fid){
  if(!(window.AIMOD&&AIMOD.helper)){bot('<p>문자 인식 다시 읽기는 AI보장분석 기본형 화면에서 할 수 있습니다.</p>',[{l:'기본형으로',x:{k:'go',to:{p:'ai'}}}]);return;}
  user('문자 인식으로 다시 읽기');
  var r=AIMOD.helper.ocr(fid);
  if(r!==true){bot('<p>'+esc(r||'지금은 다시 읽을 수 없습니다.')+'</p>');return;}
  bot('<p>이 컴퓨터 안에서 문자 인식(OCR)을 시작했습니다. 처음 한 번은 인식 데이터를 내려받느라 30초쯤 걸립니다. 끝나면 결과를 알려 드립니다.</p>');
  watchFile(fid);
}
function doReread(fid){if(!(window.AIMOD&&AIMOD.helper))return;user('다시 읽기');var r=AIMOD.helper.reread(fid);if(r!==true){bot('<p>'+esc(r||'지금은 다시 읽을 수 없습니다.')+'</p>');return;}bot('<p>같은 자료를 다시 읽고 있습니다.</p>');watchFile(fid);}
function watchFile(fid){var n=0,t=setInterval(function(){n++;var i=AIMOD.helper.info(),f=i&&i.files.filter(function(x){return x.id===fid;})[0];
  if(!f){clearInterval(t);return;}
  if(f.busy&&n<300)return;clearInterval(t);
  if(f.bad){var r=ruleFor((f.read||'')+' '+(f.fix||''))||RULES[0];bot('<p>다시 읽었지만 이번에도 읽지 못했습니다.</p>');showRule(r.id,(f.read||'').replace(/^보관만 됨 — /,''),f);}
  else bot('<p><b>'+esc(f.name)+'</b>을(를) 읽었습니다. 계약 '+f.k+'건을 찾았습니다. '+esc(f.read||'')+'</p><p>AI가 읽은 금액은 꼭 증권과 대조해 「확인 완료」를 눌러 주세요.</p>');
  where();},1000);}
function openModelSel(){var K=window.KIFAI;if(K&&K.openModel&&K.cfg){try{var c=K.cfg(),p=c.prov&&c.keys&&c.keys[c.prov]?c.prov:'';if(p){K.openModel(p);return;}}catch(e){}}bot('<p>먼저 「내 AI 등록」에서 쓰실 AI의 API 키를 등록하세요. 3단계에서 금색 <b>⚙ 모델 고르기 ▾</b> 버튼으로 모델을 고릅니다.</p>');openAiSet();}
function openAiSet(){if(window.KIFAI&&KIFAI.open){try{KIFAI.open();return;}catch(e){}}var b=document.querySelector('[data-kai-open]');if(b){b.click();return;}bot('<p>「내 AI 등록」은 포털 왼쪽 메뉴 아래 「AI 연결」에서 엽니다.</p>');}
function goStep(n){if(window.AIMOD&&AIMOD.helper&&curScr()==='ai'){AIMOD.helper.step(n);bot('<p>② 기존 계약 입력 화면으로 옮겼습니다. 신규 계약 상자에서 겹친 계약을 확인하세요.</p>');}else goTo({p:'ai'});}
function focusEl(x){var d=docs()[x.fi||0]||document,el=null;try{el=d.querySelector(x.sel);}catch(e){}if(!el){bot('<p>그 칸을 찾지 못했습니다. 화면이 바뀌었을 수 있습니다.</p>');return;}
  el.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});setTimeout(function(){try{el.focus();}catch(e){}el.style.outline='3px solid #CD9B34';setTimeout(function(){el.style.outline='';},2500);},250);}

/* ---------- 입력 점검 ---------- */
function check(){
  var P=[],id=curScr();
  if(id==='ai'&&window.AIMOD&&AIMOD.helper){var i=AIMOD.helper.info();
    if(!i.cust){bot('<p>아직 고객을 고르지 않았습니다. 왼쪽 목록에서 고객을 고르거나 「새 고객」을 누르세요.</p>');return;}
    (i.checks||[]).forEach(function(c){P.push(c);});}
  docs().forEach(function(d,fi){d.querySelectorAll('input,select,textarea').forEach(function(el){
    if(W.box&&W.box.contains(el))return;if(!vis(el)||el.disabled||el.type==='hidden'||el.type==='file')return;
    var lab=labelOf(el),bad='';
    if((el.required||el.getAttribute('aria-required')==='true')&&!String(el.value||'').trim())bad='비어 있습니다';
    else if(el.validity&&!el.validity.valid&&String(el.value||'').trim())bad='형식이 맞지 않습니다'+(el.validationMessage?' ('+el.validationMessage+')':'');
    if(bad&&lab){var sel=el.id?'#'+CSS.escape(el.id):null;if(!sel&&el.name)sel=el.tagName.toLowerCase()+'[name="'+el.name+'"]';P.push({l:lab,why:bad,sel:sel,fi:fi});}});});
  var seen={};P=P.filter(function(p){var k=p.l+p.why;if(seen[k])return false;seen[k]=1;return true;});
  if(!P.length){bot('<p>지금 화면에서 비어 있거나 형식이 틀린 칸을 찾지 못했습니다.</p>'+(id==='ai'?'<p class="kh-src">AI가 읽은 금액은 점검 대상이 아니니 증권과 직접 대조해 주세요.</p>':''));return;}
  bot('<p>확인할 칸이 '+P.length+'곳 있습니다. 누르면 그 칸으로 옮깁니다.</p><ul>'+P.slice(0,8).map(function(p){return '<li><b>'+esc(p.l)+'</b>: '+esc(p.why)+'</li>';}).join('')+'</ul>',
    P.filter(function(p){return p.sel;}).slice(0,5).map(function(p){return {l:p.l+'(으)로',x:{k:'focus',sel:p.sel,fi:p.fi}};}));
}
function labelOf(el){var l=el.id&&el.ownerDocument.querySelector('label[for="'+CSS.escape(el.id)+'"]');if(!l)l=el.closest('label');
  var t=l?l.textContent:(el.getAttribute('aria-label')||el.placeholder||el.name||'');return String(t).replace(/\s+/g,' ').trim().slice(0,24);}

/* ---------- 고객 찾기 (이 기기에 저장된 자료만) ---------- */
function custAll(){
  var L=[];
  (ls('fc_ai_customers')||[]).forEach(function(c){if(!c||!c.name)return;var ks=c.contracts||[];
    L.push({src:'basic',id:c.id,name:c.name,birth:c.birth||'',upd:c.updated||c.createdAt||'',k:ks.filter(function(k){return k.kind!=='신규';}).length,nk:ks.filter(function(k){return k.kind==='신규';}).length,
      prem:ks.filter(function(k){return k.kind!=='신규';}).reduce(function(s,k){return s+(+String(k.premium||0).replace(/[^\d.]/g,'')||0);},0),files:(c.files||[]).length,bad:(c.files||[]).filter(function(f){return /보관만/.test(f.read||'');}).length,logs:(c.logs||[]).length});});
  var a=ls('cov-planner-v1');((a&&a.clients)||[]).forEach(function(c){var cu=c.customer||{};if(!cu.name)return;L.push({src:'adv',id:c.id,name:cu.name,birth:cu.birth||'',upd:c.updated?new Date(c.updated).toISOString().slice(0,10):'',k:(c.policies||[]).length});});
  return L;}
function custFind(nm){
  var q=norm(nm),L=custAll().filter(function(c){var n=norm(c.name);return n.indexOf(q)>=0||q.indexOf(n.replace(/\(.*$/,''))>=0||cho(n).indexOf(cho(q))===0&&onlyCho(nm);});
  var arcP=window.KIFARC?KIFARC.list().catch(function(){return [];}):Promise.resolve([]);
  arcP.then(function(A){
    A=(A||[]).filter(function(x){return x.cname&&norm(x.cname).indexOf(q)>=0;});
    if(!L.length&&!A.length){bot('<p>이 기기에서 「'+esc(nm)+'」 고객 자료를 찾지 못했습니다.</p><p class="kh-src">고객 자료는 기기마다 따로 저장됩니다. 다른 PC에서 만들었다면 「내 정보 · 자료 보관」에서 파일로 불러오세요.</p>',[{l:'내 정보 · 자료 보관',x:{k:'go',to:{p:'me'}}}]);return;}
    var h='<p>「'+esc(nm)+'」 검색 결과입니다. (이 기기 저장분)</p><ul>';var acts=[];
    L.slice(0,5).forEach(function(c){h+='<li><b>'+esc(c.name)+'</b> · '+(c.src==='basic'?'기본형':'고급형')+(c.birth?' · '+esc(c.birth):'')+'<br><span class="kh-src">기존 계약 '+c.k+'건'+(c.nk?' · 신계약 '+c.nk+'건':'')+(c.prem?' · 기존 월 보험료 합계 '+won(c.prem):'')+(c.files!=null?' · 자료 '+c.files+'개'+(c.bad?' (못 읽은 자료 '+c.bad+'개)':''):'')+(c.logs?' · 상담 기록 '+c.logs+'건':'')+(c.upd?' · 최근 수정 '+esc(c.upd):'')+'</span></li>';
      acts.push({l:c.name+' '+(c.src==='basic'?'기본형에서 열기':'고급형에서 열기'),x:{k:'cust',src:c.src,id:c.id},s:acts.length?'':'p'});});
    h+='</ul>';
    if(A.length){A.sort(function(a,b){return String(b.at).localeCompare(String(a.at));});h+='<p>내 자료함 보관본 '+A.length+'건</p><ul>'+A.slice(0,4).map(function(x){return '<li>'+esc(x.title||x.kind||'보관본')+' <span class="kh-src">'+esc(String(x.at||'').slice(0,16))+'</span></li>';}).join('')+'</ul>';
      A.slice(0,2).forEach(function(x){acts.push({l:'열기·인쇄: '+String(x.title||x.kind||'보관본').slice(0,18),x:{k:'arc',id:x.id}});});}
    bot(h,acts);});
}
function openCust(x){
  if(x.src==='basic'){
    if(PID==='portal'&&inPortal()){if(curScr()!=='ai')KIFNAV.go('ai');setTimeout(function(){if(window.AIMOD&&AIMOD.helper){AIMOD.helper.pick(x.id);bot('<p>고객을 열었습니다. ① 고객 정보 화면입니다.</p>');where();}},120);return;}
    ss(GK,{p:'ai',cust:x.id});location.href=ROOT+'index.html';return;}
  /* 고급형 고객: 고급형이 열릴 때 그 고객을 고르게 한다 */
  try{var a=JSON.parse(localStorage.getItem('cov-planner-v1')||'null');if(a){a.currentId=x.id;localStorage.setItem('cov-planner-v1',JSON.stringify(a));}}catch(e){}
  goTo({p:'ai2'});
}

/* ---------- 오늘 할 일 ---------- */
function today(){
  var out=[],acts=[];
  var C=custAll().filter(function(c){return c.src==='basic';});
  var bad=C.filter(function(c){return c.bad;});if(bad.length){out.push('못 읽은 자료가 있는 고객 '+bad.length+'명: '+bad.slice(0,3).map(function(c){return c.name;}).join(', '));acts.push({l:bad[0].name+' 열기',x:{k:'cust',src:'basic',id:bad[0].id}});}
  var old=C.filter(function(c){return c.upd&&(Date.now()-new Date(String(c.upd).replace(/\./g,'-')).getTime())>60*864e5;});if(old.length)out.push('두 달 넘게 손대지 않은 고객 '+old.length+'명 (다시 연락해 볼 만한 고객)');
  var p=window.KIFARC?KIFARC.list().catch(function(){return [];}):Promise.resolve([]);
  p.then(function(A){
    if(A&&A.length){var o=A.filter(function(x){return x.at&&(Date.now()-new Date(String(x.at).slice(0,10).replace(/\./g,'-')).getTime())>90*864e5;});if(o.length)out.push('석 달 지난 자료함 보관본 '+o.length+'건 (최신 설계로 다시 만들지 확인)');}
    out.push('상품 개정 일정에서 이번 달 바뀌는 상품을 확인하세요.');acts.push({l:'상품 개정 일정',x:{k:'go',to:{p:'sched'}}});
    acts.push({l:'은퇴자금 계산기',x:{k:'go',to:{p:'calc',calc:'retire',name:'은퇴자금 계산기'}}});
    bot('<p>오늘 챙길 일입니다.</p><ul>'+out.map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ul>',acts);});
}

/* ---------- 관리자에게 알리기 (화면 이름·단계·오류 문구·파일 형식만) ---------- */
function notify(x){
  var i=window.AIMOD&&AIMOD.helper&&curScr()==='ai'?AIMOD.helper.info():null;
  var lines=['[한보금on 도우미 문의]','화면: '+scrName(curScr())+(i&&i.stepName?' · '+i.stepName:''),'오류 문구: '+String(x.err||(screenErrors()[0]||{}).t||'(없음)').replace(/[가-힣]{2,4}님|\d{6}-?\d{7}|01\d-?\d{3,4}-?\d{4}/g,'(가림)').slice(0,200),'파일 형식: '+(x.fmt||'-'),'규칙: '+(x.rule||'-'),'브라우저: '+(/Edg\//.test(navigator.userAgent)?'엣지':/Chrome\//.test(navigator.userAgent)?'크롬':/Safari\//.test(navigator.userAgent)?'사파리':'기타')+(/Mobi/.test(navigator.userAgent)?' (휴대폰)':' (PC)'),'시각: '+new Date().toLocaleString('ko-KR')];
  var t=lines.join('\n');
  bot('<p>관리자에게 보낼 내용입니다. 고객 이름·파일 내용은 넣지 않았습니다.</p><div class="kh-err" style="white-space:pre-wrap;color:#18202E;border-left-color:#CD9B34">'+esc(t)+'</div><p>「복사」를 누른 뒤 관리자 카톡방에 붙여넣어 주세요.</p>',[{l:'복사',x:{k:'copy',t:t},s:'p'}]);
}
function copy(t){var ok=function(){bot('<p>복사했습니다. 붙여넣기(Ctrl+V)만 하시면 됩니다.</p>');};
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(ok,function(){fallback();});else fallback();
  function fallback(){var a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;left:-9999px';document.body.appendChild(a);a.select();try{document.execCommand('copy');ok();}catch(e){}a.remove();}}

/* ---------- 말로 묻기 (브라우저 음성 인식) ---------- */
var REC=null;
function listen(){
  var SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR)return;
  if(REC){try{REC.stop();}catch(e){}return;}
  REC=new SR();REC.lang='ko-KR';REC.interimResults=true;REC.maxAlternatives=1;
  W.mic.classList.add('on');W.mic.setAttribute('aria-label','듣는 중. 누르면 멈춤');W.ta.placeholder='듣고 있습니다. 말씀하세요…';
  var fin='';
  REC.onresult=function(e){var t='';for(var i=e.resultIndex;i<e.results.length;i++){t+=e.results[i][0].transcript;if(e.results[i].isFinal)fin=t;}W.ta.value=t;};
  REC.onerror=function(e){if(e.error==='not-allowed')bot('<p>마이크 사용이 막혀 있습니다. 주소창 왼쪽 자물쇠 › 마이크 › 허용으로 바꿔 주세요.</p>');};
  REC.onend=function(){W.mic.classList.remove('on');W.mic.setAttribute('aria-label','말로 묻기');W.ta.placeholder='예: 달러 관련 자료 찾아줘';REC=null;var q=(fin||W.ta.value).trim();if(q){W.ta.value='';ask(q);}};
  try{REC.start();}catch(e){REC=null;W.mic.classList.remove('on');}
}

/* ---------- 포털: 화면 바뀜 따라가기 · 로그인 뒤 이어 가기 ---------- */
var lastScr='';
function tick(){
  var id=curScr();
  if(id!==lastScr){var first=!lastScr;lastScr=id;if(!first&&S.open&&!S.arrive&&!S.wait&&!(Date.now()-(S.navAt||0)<4000))sep(scrName(id)+' 화면');where();quick();}
  else if(S.open)where();
  /* 로그인 전에 맡긴 이동 */
  var g=ss(GK);if(g&&PID==='portal'&&inPortal()){ss(GK,null);
    if(g.cust){KIFNAV.go('ai');setTimeout(function(){if(window.AIMOD&&AIMOD.helper){AIMOD.helper.pick(g.cust);bot('<p>고객을 열었습니다. ① 고객 정보 화면입니다.</p>');}},200);}
    else{ss(PK,{t:g,at:Date.now()});if(g.tool)KIFNAV.cmp(g.tool);else if(g.p)KIFNAV.go(g.p);setTimeout(arrive,60);}}
}
function start(){
  if(document.getElementById('kifHelper'))return;
  build();
  if(S.arrive&&PID!=='portal'){setTimeout(function(){arrive();applyPreset();},50);}
  else if(S.arrive&&PID==='portal'&&!ss(GK)){if(Date.now()-S.arrive.at>15000){delete S.arrive;save();}}
  tick();setInterval(tick,700);
}

window.KIFHELPER={manFill:manFill,manVer:manVer,version:VER,open:function(){open();},close:close,ask:ask,
  content:function(c){if(c&&typeof c==='object')setContent(c);if(c&&Array.isArray(c.helperRules)){loadRules(c.helperRules);try{localStorage.setItem(RK,JSON.stringify(c.helperRules));}catch(e){}}},
  rules:function(){return RULES.slice();}};
if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
})();
