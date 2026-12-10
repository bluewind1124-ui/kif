/* 한보금on 도우미 v1.0 (2026-12-10)
   화면 오른쪽 아래 엠블럼 버튼으로 여는 「한보금on 도우미」 챗봇. 모든 화면에 이 파일 하나를 넣는다.
   - 화면을 옮겨도 대화·창 열림 상태가 이어진다(sessionStorage, 이 탭 안에서만).
   - 말뜻 풀이·문제 해결은 AI 없이 규칙표로 한다. 그래서 FC가 어떤 AI를 쓰든 같은 답이 나간다.
   - 고객 자료·파일 내용은 이 기기 밖으로 보내지 않는다. 고객 찾기도 이 브라우저에 저장된 자료만 본다.
   - 관리자는 content.json의 helperRules로 문제 해결 규칙을 더하거나 고칠 수 있다(같은 id면 바꾸기).
   - 포털 안 틀(iframe)로 열린 비교 도구·계산기·고급형에서는 버튼을 띄우지 않고, 도우미가 맡긴 조건(정렬·탭)만 맞춘다.
   window.KIFHELPER = { open, close, ask, content, version } */
(function(){
'use strict';
if(window.KIFHELPER)return;
var VER='1.0';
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
function won(n){return n==null||isNaN(n)?'—':Math.round(n).toLocaleString('ko-KR')+'원';}

/* ---------------- 화면 목록 · 설명 ----------------
   p: 포털 메뉴 id, tool: 상품 비교 도구(classic/), calc: 계산기 id, adv: 고급형 탭 */
var SCR={
  home:{n:'홈',w:'공지·소식지·시상과 자주 쓰는 메뉴 바로가기가 있는 첫 화면입니다.',nx:'하고 싶은 일을 말씀해 주시면 해당 화면으로 바로 옮겨 드립니다.'},
  compare:{n:'상품 비교',w:'비교 도구 6종(이번 달의 원픽, 생명보험 가이드북, 담보별 비교견적, 단기납 종신, 3대질병 진단비, 경영인 정기)을 고르는 화면입니다.',nx:'비교할 상품군을 누르거나 「제일 싼 종신보험」처럼 말씀해 주세요.'},
  ai:{n:'AI보장분석 기본형',w:'고객 증권·가입설계서를 올리면 AI가 담보를 읽어 기존 계약을 분석하고 제안서를 만듭니다.',st:['① 고객 정보','② 기존 계약 입력(증권·설계서 첨부)','③④ 옵션·샘플','⑤ 기계약 분석','⑥ 제안안 입력','⑦⑧ 제안서 옵션·샘플','⑨ 제안서'],nx:'자료를 못 읽거나 막히면 「문제 해결」을 눌러 주세요. 화면의 빨간 안내를 읽고 대처법을 알려 드립니다.'},
  ai2:{n:'AI보장분석 고급형',w:'보장·연금·자산 상담 설계, 제안서(시뮬레이션·발표 노트), 고객 리포트, 세법 기준표까지 다루는 깊은 분석 화면입니다.',st:['상담 설계','제안서','고객 리포트'],nx:'위쪽 탭(상담 설계 · 고객 리포트 · 자가진단 · 요청함 · 기준 설정)으로 단계를 옮깁니다.'},
  arcbox:{n:'내 자료함',w:'기본형·고급형에서 만든 리포트·제안서를 고객별·날짜별로 다시 보고 인쇄합니다. 이 기기에만 보관됩니다.',nx:'고객 이름을 말씀하시면 보관본을 찾아 드립니다.'},
  hypo:{n:'대표 상품 가설',w:'고객 유형별 대표 상품과 첫 화법을 모아 둔 화면입니다.'},
  concept:{n:'이달의 컨셉',w:'이번 달 영업 컨셉과 자료입니다.'},
  claimform:{n:'보험금 청구서',w:'보험사 41곳 청구서 양식을 보고 출력합니다. 주요 회사는 공통 칸에 한 번 입력하면 회사 양식에 자동으로 채웁니다.',nx:'고객 입력값은 저장하지 않고 화면을 떠나면 지웁니다.'},
  news:{n:'보험사 소식지',w:'보험사별 소식지를 최신순으로 봅니다.'},
  sched:{n:'상품 개정 일정',w:'소식지에서 뽑은 상품 개정·판매 중지 일정을 날짜순으로 봅니다.'},
  award:{n:'시상 공지',w:'진행 중인 시상·캠페인과 발표입니다.'},
  edu:{n:'온라인 교육센터',w:'교육센터 강의 목록과 새 강의입니다.'},
  policy:{n:'약관 분석',w:'약관 PDF를 올려 보장 범위·면책·감액 조항을 찾아 읽습니다.'},
  calc:{n:'금융계산기',w:'보험금 계산기(실손·자동차·산재)와 보장·노후·저축·세금·법인 상담 계산기입니다.',nx:'「상속세 계산기」처럼 말씀하시면 그 계산기를 바로 엽니다.'},
  uw:{n:'언더라이팅 인수기준',w:'병력·직업별 보험사 인수 기준을 찾는 화면입니다.'},
  car:{n:'자동차 비교견적',w:'자동차보험 비교견적 요청 화면입니다.'},
  sangjo:{n:'상조 서비스',w:'제휴 상조 서비스 안내입니다.'},
  me:{n:'내 정보 · 자료 보관',w:'비밀번호 변경과 고객 자료 보관(내 PC·내 클라우드에 파일로 저장·불러오기)을 합니다.'},
  admin:{n:'관리자 페이지',w:'공지·소식지·시상 등 사이트 내용과 FC 계정을 관리합니다.'},
  cadmin:{n:'자료 관리',w:'자료 올리기와 비교자료 업로드를 합니다.'},
  wholelife:{n:'단기납 종신보험 비교',w:'가입금액·납입기간·심사방식을 고르고 정렬 기준(월 보험료·환급률·사망보장·환급금)을 누르면 유리한 상품 3가지를 보여 줍니다.',st:['1 조건','2 정렬 기준','3 전체 상품 비교'],nx:'「7년납으로」, 「환급률 높은 순」처럼 말씀하시면 조건을 바꿔 드립니다.'},
  critical3:{n:'3대질병 진단비 비교',w:'암·뇌·심장 진단비 담보를 보험사별로 비교합니다.'},
  ceoterm:{n:'경영인 정기보험 비교',w:'경영인 정기보험 보험료·환급률을 비교합니다.'},
  nonlife:{n:'담보별 비교견적',w:'손해보험 담보별 보험료를 회사별로 비교합니다.'},
  life:{n:'생명보험 가이드북 비교',w:'종신·정기·연금·CI 등 18개 구분으로 생명보험 상품을 비교합니다.'},
  onepick:{n:'이번 달의 원픽',w:'상품군을 고르면 선정 상품의 타사 비교표와 선정 이유를 보여 줍니다.'},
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
  ['retire','은퇴자금 계산기',/은퇴자금|노후자금.*얼마|은퇴.*계산/],['annuity','연금 수령액 계산기',/연금.*수령액|연금.*얼마/],['draw','노후자금 인출 기간 계산기',/인출/],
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
  {id:'wl_cheap',re:/(종신|단기납).*(싼|저렴|최저|가성비|보험료.*(낮|적|싸)|제일.*낮)|(싼|저렴|최저).*(종신|단기납)/,go:function(q){var s=slots(q);return {tool:'wholelife',clicks:s.clicks.concat(['월 보험료']),sum:'wl',why:'월 보험료 낮은 순'};}},
  {id:'wl_rr',re:/(종신|단기납).*(환급률|환급.*(높|좋|많))|(환급률|환급.*높).*(종신|단기납)/,go:function(q){var s=slots(q);return {tool:'wholelife',clicks:s.clicks.concat(['환급률']),sum:'wl',why:'환급률 높은 순'};}},
  {id:'wl_death',re:/(종신|단기납).*사망.*(높|많|큰)/,go:function(q){var s=slots(q);if(!s.amount)s.clicks.unshift('5천만원');return {tool:'wholelife',clicks:s.clicks.concat(['사망보장금']),sum:'wl',why:'사망보장금 높은 순'};}},
  {id:'wholelife',re:/단기납|종신/,go:function(q){var s=slots(q);return {tool:'wholelife',clicks:s.clicks,sum:s.clicks.length?'wl':''};}},
  {id:'critical3',re:/3대|삼대|암뇌심|진단비/,go:{tool:'critical3'}},
  {id:'ceoterm',re:/경영인|ceo|대표.*정기|법인.*정기/,go:{tool:'ceoterm'}},
  {id:'nonlife',re:/담보별|손해보험|손보|비교견적(?!.*자동차)/,go:{tool:'nonlife'}},
  {id:'life',re:/생명보험|가이드북|생보/,go:{tool:'life'}},
  {id:'onepick',re:/원픽|이번달.*(추천|상품)|추천상품/,go:{tool:'onepick'}},
  {id:'calc',re:/계산/,go:function(q){var c=CALCS.filter(function(x){return x[2].test(q);})[0];return c?{p:'calc',calc:c[0],name:c[1]}:{p:'calc'};}},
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
  {id:'me',re:/내정보|비밀번호변경|백업|자료보관/,go:{p:'me'}},
  {id:'compare',re:/상품비교|비교/,go:{p:'compare'}},
  {id:'home',re:/^홈$|홈으로|첫화면|처음화면/,go:{p:'home'}}
];
function tName(t){if(!t)return '';if(t.name)return t.name;if(t.tool)return SCR[t.tool].n;if(t.adv)return '고급형 · '+(ADV_TABS[t.adv]||'');return (SCR[t.p]||{}).n||'';}

/* ---------------- 문제 해결 규칙표 ----------------
   m: 화면 안내 문구나 FC 말에 맞는지 보는 규칙, c: 원인, f: 할 일(순서), a: 바로 할 수 있는 버튼 */
var RULES_DEF=[
  {id:'scan',t:'글자 없는 스캔본 PDF',m:'스캔|글자 정보가 없|글자 정보 없이|그림으로 (된|읽)|글자를 (거의 )?읽지 못|글자 없는|사진으로 찍은 pdf',c:'종이를 스캔하거나 사진으로 만든 PDF라 안에 글자 정보가 없습니다. 포털은 쪽을 그림으로 바꿔 AI에 보내는데, AI가 그림 속 표를 놓치거나 그림을 받지 못하는 경우가 있습니다.',f:['「문자 인식으로 다시 읽기」를 누르면 이 컴퓨터 안에서 글자를 읽어 낸 뒤(OCR) 그 글을 AI에 보냅니다. 파일은 밖으로 나가지 않습니다.','그래도 안 되면 보험사 앱·홈페이지에서 PDF 원본을 다시 받거나, 표가 보이게 밝고 반듯하게 사진을 찍어 올리세요.'],a:['ocr']},
  {id:'garbled',t:'글자가 깨진 PDF',m:'깨진|깨져|글자가 깨',c:'PDF 안의 글꼴 정보가 특이해서 글자가 기호로 깨져 나옵니다.',f:['「문자 인식으로 다시 읽기」로 그림에서 글자를 다시 읽습니다.','원본(PPT·엑셀·워드)이 있으면 원본을 올리는 편이 가장 정확합니다.'],a:['ocr']},
  {id:'empty',t:'계약·담보를 찾지 못함',m:'계약·담보를 찾지 못|기존 계약을 찾지 못|담보 표|empty_doc|글자나 표가 없',c:'자료에서 계약별 담보 표(담보명·가입금액)를 찾지 못했습니다. 영역별 합계만 있는 요약 자료이거나, 스캔본이라 표를 못 본 경우가 많습니다.',f:['자료에 계약별 담보 표가 있는지 확인하세요. 요약 보장분석만 있으면 증권이나 「계약별 보장내역」 쪽을 함께 올리세요.','스캔본이면 「문자 인식으로 다시 읽기」를 눌러 보세요.','그래도 안 되면 「엑셀 입력 양식」으로 직접 넣을 수 있습니다.'],a:['ocr','reread']},
  {id:'pdf_pw',t:'비밀번호가 걸린 PDF',m:'비밀번호가 걸린|암호',c:'보험사가 보낸 증권·설계서 PDF에 비밀번호가 걸려 있습니다.',f:['보통 고객 생년월일 6자리(예: 840520)입니다. 고객 정보에 생년월일을 넣으면 먼저 그 번호로 열어 봅니다.','비밀번호를 모르면 보험사 앱·홈페이지에서 PDF를 다시 받거나, 화면을 사진으로 찍어 올려도 됩니다.'],a:['reread']},
  {id:'pdf_bad',t:'손상된 파일',m:'손상|열 수 없는 파일|끝까지 받지 못',c:'파일이 손상되었거나 끝까지 내려받지 못한 파일입니다.',f:['카톡·메일에서 다시 내려받아 올리세요.','그래도 안 되면 PDF를 열어 화면을 사진(캡처)으로 올리세요.']},
  {id:'old_office',t:'옛 형식 파일(.hwp · .doc · .ppt)',m:'옛 형식|\\.hwp|\\.doc\\b|\\.ppt\\b|한글\\(\\.hwp\\)',c:'브라우저는 옛 형식 파일을 열지 못합니다.',f:['한글·워드·파워포인트에서 「다른 이름으로 저장 › PDF」(또는 .hwpx · .docx · .pptx)로 저장해 올리세요.']},
  {id:'too_big',t:'파일이 너무 큼',m:'너무 큽|60mb|너무 커서',c:'파일이 60MB를 넘거나 한 번에 보내기에 너무 큽니다.',f:['담보 표가 있는 쪽만 PDF로 따로 저장하거나, 해당 쪽을 사진으로 찍어 올리세요.']},
  {id:'heic',t:'아이폰 사진(HEIC)',m:'heic|아이폰 사진',c:'아이폰 기본 사진 형식(HEIC)을 이 브라우저가 바꾸지 못했습니다.',f:['아이폰 설정 › 카메라 › 포맷 › 「높은 호환성」으로 바꿔 다시 찍으세요.','또는 사진을 카톡으로 보내 받은 JPG를 올리세요.']},
  {id:'fmt',t:'읽을 수 없는 파일 형식',m:'unknown_fmt|tiff|그림 파일을 열지 못|형식이 맞지',c:'포털이 읽는 형식이 아닙니다.',f:['PDF · 엑셀 · 워드(.docx) · 한글(.hwpx) · 사진(JPG·PNG·HEIC) 중 하나로 저장해 올리세요.']},
  {id:'img_off',t:'지금 AI 연결로는 그림을 못 보냄',m:'그림\\(스캔 pdf·사진\\)을 보낼 수 없|사진·스캔 pdf를 ai에 보낼 수 없|images_unavailable',c:'지금 연결된 AI 방식으로는 그림(스캔 PDF·사진)을 보낼 수 없습니다.',f:['「문자 인식으로 다시 읽기」를 누르면 그림 대신 글자로 바꿔 보냅니다.','「내 AI 등록」에서 내 AI 키(Claude·ChatGPT·Gemini)를 등록하면 그림도 바로 읽습니다.'],a:['ocr','aiset']},
  {id:'bad_key',t:'AI 키가 맞지 않거나 만료됨',m:'키가 맞지|키가 없|사용 권한이 없|bad_key|no_key|만료된 키|키.*만료|만료.*키|api.?key',c:'「내 AI」에 넣은 키가 틀렸거나, 기간이 끝났거나, 결제·사용 권한이 꺼졌습니다.',f:'KEY',a:['aiset','paste']},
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
  '.kh-fab{position:fixed;right:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:2147483000;width:60px;height:60px;border-radius:50%;padding:0;cursor:pointer;background:radial-gradient(circle at 35% 30%,var(--kh-navy2),var(--kh-navy) 70%);border:2px solid var(--kh-gold);box-shadow:0 6px 18px rgba(15,35,64,.35);display:grid;place-items:center;transition:transform .18s ease,box-shadow .18s ease,bottom .2s ease}',
  '.kh-fab img{width:44px;height:44px;display:block;pointer-events:none}',
  '.kh-fab:hover{transform:translateY(-3px) scale(1.04);box-shadow:0 10px 24px rgba(15,35,64,.42)}',
  '.kh-fab:focus-visible{outline:3px solid var(--kh-gold);outline-offset:3px}',
  '.kh-tip{position:fixed;z-index:2147483000;right:86px;background:var(--kh-navy);color:#fff;font:500 13px/1.4 var(--kh-f);padding:8px 12px;border-radius:4px;white-space:nowrap;opacity:0;transform:translateX(6px);pointer-events:none;transition:opacity .15s ease,transform .15s ease}',
  '.kh-fab:hover+.kh-tip,.kh-fab:focus-visible+.kh-tip{opacity:1;transform:none}',
  '.kh-fab[aria-expanded="true"]+.kh-tip{display:none}',
  '.kh-pn{position:fixed;right:16px;z-index:2147483001;width:min(392px,calc(100vw - 24px));height:min(620px,calc(100vh - 120px));background:#fff;border:1px solid var(--kh-line);border-radius:8px;box-shadow:0 18px 48px rgba(15,35,64,.28);display:flex;flex-direction:column;overflow:hidden;font:400 14px/1.6 var(--kh-f);color:var(--kh-ink)}',
  '.kh-pn[hidden]{display:none}',
  '.kh-hd{background:var(--kh-navy);color:#fff;display:flex;align-items:center;gap:10px;padding:10px 12px;border-bottom:3px solid var(--kh-gold)}',
  '.kh-hd img{width:34px;height:34px}',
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
  '@media (max-width:640px){.kh-fab{width:52px;height:52px;right:12px}.kh-fab img{width:38px;height:38px}.kh-tip{display:none}.kh-pn{right:0;left:0;width:auto;bottom:0!important;height:min(78vh,620px);border-radius:12px 12px 0 0}}',
  '@media (prefers-reduced-motion:reduce){.kh-fab,.kh-tip{transition:none}.kh-fab:hover{transform:none}}',
  '@media print{.kh-fab,.kh-tip,.kh-pn{display:none!important}}'
  ].join('\n');
  document.head.appendChild(s);
}

/* ---------- 화면 만들기 ---------- */
var W={};
var MIC='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
function build(){
  css();
  var box=document.createElement('div');box.className='kh';box.id='kifHelper';
  var em=ROOT+'emblem.png?v=5';
  box.innerHTML='<button type="button" class="kh-fab" aria-label="한보금on 도우미 열기" aria-expanded="false" aria-controls="khPn"><img src="'+em+'" alt=""></button><span class="kh-tip" aria-hidden="true">무엇을 도와드릴까요?</span>'+
    '<section class="kh-pn" id="khPn" role="dialog" aria-label="한보금on 도우미" hidden>'+
    '<div class="kh-hd"><img src="'+em+'" alt="한국보험금융 엠블럼"><div><b>한보금on 도우미</b><small>말로 찾기 · 문제 해결 · 입력 점검</small></div><button type="button" class="kh-new" title="대화를 비우고 새로 시작">새 대화</button><button type="button" class="kh-x" aria-label="도우미 닫기">✕</button></div>'+
    '<div class="kh-where" aria-live="polite"></div>'+
    '<div class="kh-log" role="log" aria-live="polite"></div>'+
    '<div class="kh-quick"></div>'+
    '<form class="kh-in"><textarea rows="1" placeholder="예: 제일 싼 종신보험 뭐야?" aria-label="도우미에게 물어보기"></textarea>'+
    ((window.SpeechRecognition||window.webkitSpeechRecognition)?'<button type="button" class="kh-mic" aria-label="말로 묻기" title="말로 묻기">'+MIC+'</button>':'')+
    '<button type="submit" class="kh-send">보내기</button></form>'+
    '<div class="kh-note">고객 자료와 파일은 이 기기 밖으로 보내지 않습니다.</div></section>';
  document.body.appendChild(box);
  W.box=box;W.fab=box.querySelector('.kh-fab');W.tip=box.querySelector('.kh-tip');W.pn=box.querySelector('.kh-pn');W.log=box.querySelector('.kh-log');W.where=box.querySelector('.kh-where');
  W.quick=box.querySelector('.kh-quick');W.form=box.querySelector('form');W.ta=box.querySelector('textarea');W.mic=box.querySelector('.kh-mic');
  W.fab.addEventListener('click',function(){S.open?close():open();});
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
function open(silent){S.open=true;save();W.pn.hidden=false;W.fab.setAttribute('aria-expanded','true');W.fab.setAttribute('aria-label','한보금on 도우미 닫기');where();quick();place();
  if(!S.m.length)greet();scrollEnd();if(!silent)setTimeout(function(){W.ta.focus();},30);}
function close(){S.open=false;save();W.pn.hidden=true;W.fab.setAttribute('aria-expanded','false');W.fab.setAttribute('aria-label','한보금on 도우미 열기');W.fab.focus();}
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
  W.tip.style.bottom='calc('+(b+18)+'px + env(safe-area-inset-bottom,0px))';
  if(innerWidth>640)W.pn.style.bottom='calc('+(b+72)+'px + env(safe-area-inset-bottom,0px))';else W.pn.style.bottom='';
}
function where(){
  var id=curScr(),h='지금 화면: <b>'+esc(scrName(id))+'</b>';
  if(id==='ai'&&window.AIMOD&&AIMOD.helper){var i=AIMOD.helper.info();if(i){h+=i.stepName?' · '+esc(i.stepName):'';h+=i.cust?' · 고객 '+esc(i.cust.name||'(이름 없음)'):'';}}
  if(W.where)W.where.innerHTML=h;}
function quick(){
  var id=curScr(),Q=[];
  if(id==='ai'||id==='ai2'||id==='adv')Q.push(['문제 해결',{k:'scan'}],['입력 점검',{k:'check'}],['다음에 할 일',{k:'next'}]);
  else if(TOOLS[id])Q.push(['이 화면 설명',{k:'help'}],['제일 싼 종신보험',{k:'say',q:'제일 싼 종신보험'}]);
  else Q.push(['제일 싼 종신보험',{k:'say',q:'제일 싼 종신보험 뭐야?'}],['보장분석 하기',{k:'say',q:'보장분석'}],['문제 해결',{k:'scan'}]);
  Q.push(['이 화면 설명',{k:'help'}],['고객 찾기',{k:'custask'}],['오늘 할 일',{k:'today'}],['전체 메뉴',{k:'menu'}]);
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
function greet(fresh){
  bot('<p>부장님, 한보금on 도우미입니다.</p><p>하고 싶은 일을 말씀하시면 그 화면으로 옮겨 드리고, 보장분석이 막히면 원인과 할 일을 알려 드립니다.</p><p class="kh-src">예: 「제일 싼 종신보험 뭐야?」, 「상속세 계산기」, 「자료를 못 읽어」, 「김민준 고객」</p>');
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
    case 'aiset':openAiSet();return;
    case 'paste':bot('<p>「내 AI 등록」을 열고 맨 아래 <b>복사·붙여넣기</b>를 고르세요. 키 없이 ChatGPT·Gemini·Claude 사이트에 질문을 붙여넣고, 받은 답을 다시 가져오는 방식입니다.</p>',[{l:'내 AI 등록 열기',x:{k:'aiset'},s:'p'}]);return;
    case 'focus':focusEl(x);return;
    case 'cust':openCust(x);return;
    case 'arc':if(window.KIFARC)KIFARC.open(x.id);else goTo({p:'arcbox'});return;
    case 'notify':notify(x);return;
    case 'copy':copy(x.t);return;
    case 'step2':goStep(2);return;
  }
}

/* ---------- 말 알아듣기 ---------- */
function ask(q){
  q=String(q||'').trim();if(!q)return;if(!S.open)open(true);
  user(q);W.ta.placeholder='예: 제일 싼 종신보험 뭐야?';
  var n=norm(q);
  /* 초성만 쓴 경우: 메뉴 이름 초성과 맞춰 본다 */
  if(onlyCho(q)){var c=n,hit=menuList().filter(function(m){return cho(norm(m[1])).indexOf(c)===0||cho(norm(m[1])).indexOf(c)>=0;});
    if(hit.length===1){goTo(hit[0][2]);return;}if(hit.length){bot('<p>「'+esc(q)+'」 초성에 맞는 메뉴입니다.</p>',hit.slice(0,4).map(function(m){return {l:m[1],x:{k:'go',to:m[2]}};}));return;}}
  /* 1) 고객 찾기 */
  var cm=q.match(/([가-힣]{2,4})\s*(고객|님|씨)(?![가-힣]*(정보|찾기))/)||q.match(/고객\s*(찾|검색)?[^가-힣]*([가-힣]{2,4})/);
  if(cm){var nm=cm[1]&&!/^(고객|찾기|검색)$/.test(cm[1])?cm[1]:cm[2];if(nm&&!/^(고객|찾기|검색|어떤|우리)$/.test(nm)){custFind(nm);return;}}
  /* 2) 문제 해결 */
  if(/(못\s*읽|안\s*읽|안\s*돼|안돼|안\s*되|오류|에러|실패|막혔|멈췄|이상해|문제|왜\s*안|해결|만료|한도|깨져|깨진|비밀번호.*pdf|pdf.*비밀번호|스캔|암호|중복|잘렸)/.test(q)){
    var rs=RULES.filter(function(r){var re=ruleRe(r);return re&&re.test(q);});
    var sc=screenErrors();
    if(sc.length){scan(false,rs.length?rs[0].id:'');return;}
    if(rs.length){showRule(rs[0].id);if(rs.length>1)bot('<p>이런 경우일 수도 있습니다.</p>',rs.slice(1,4).map(function(r){return {l:r.t,x:{k:'rule',id:r.id}};}));return;}
    scan(true);return;}
  /* 3) 점검 · 설명 · 다음 */
  if(/점검|빠진|빈\s*칸|입력.*확인|확인해\s*줘/.test(q)){check();return;}
  if(/전체\s*메뉴|메뉴\s*(뭐|목록|전체)|무슨\s*메뉴/.test(q)){menu();return;}
  if(/(이|지금|여기)\s*(화면|메뉴|페이지).*(뭐|설명|어떻게)|설명해|사용법|어떻게\s*(써|사용)/.test(q)&&!NAV.some(function(r){return r.id!=='home'&&r.re.test(n);})){help();return;}
  if(/다음.*(뭐|할\s*일|단계)|이제\s*뭐|뭐\s*하면/.test(q)){next();return;}
  if(/오늘.*할\s*일|할\s*일/.test(q)){today();return;}
  if(/관리자.*(알려|알리|신고|문의)/.test(q)){notify({});return;}
  /* 4) 화면 이동 */
  for(var i=0;i<NAV.length;i++){var r=NAV[i];if(r.re.test(n)||r.re.test(q)){var t=typeof r.go==='function'?r.go(q):JSON.parse(JSON.stringify(r.go));
    /* 지금 보고 있는 비교 화면에서 조건만 바꾸는 경우 */
    goTo(t);return;}}
  /* 5) 지금 단기납 종신 화면이면 조건 말만으로도 */
  if(curScr()==='wholelife'){var s=slots(q),cl=s.clicks.slice();if(/보험료|싼/.test(q))cl.push('월 보험료');if(/환급률/.test(q))cl.push('환급률');if(cl.length){goTo({tool:'wholelife',clicks:cl,sum:'wl'});return;}}
  /* 6) 못 알아들음: 비슷한 메뉴 2~3개 */
  var cand=guess(q);
  bot('<p>말씀을 정확히 알아듣지 못했습니다. 이 중에 찾으시는 화면이 있나요?</p>',cand.map(function(m){return {l:m[1],x:{k:'go',to:m[2]}};}).concat([{l:'전체 메뉴 보기',x:{k:'menu'}}]));
}
function menuList(){return [
  ['home','홈',{p:'home'}],['compare','상품 비교',{p:'compare'}],['wholelife','단기납 종신보험 비교',{tool:'wholelife'}],['critical3','3대질병 진단비 비교',{tool:'critical3'}],['ceoterm','경영인 정기보험 비교',{tool:'ceoterm'}],
  ['nonlife','담보별 비교견적',{tool:'nonlife'}],['life','생명보험 가이드북 비교',{tool:'life'}],['onepick','이번 달의 원픽',{tool:'onepick'}],['ai','AI보장분석 기본형',{p:'ai'}],['ai2','AI보장분석 고급형',{p:'ai2'}],
  ['arcbox','내 자료함',{p:'arcbox'}],['hypo','대표 상품 가설',{p:'hypo'}],['concept','이달의 컨셉',{p:'concept'}],['claimform','보험금 청구서',{p:'claimform'}],['news','보험사 소식지',{p:'news'}],
  ['sched','상품 개정 일정',{p:'sched'}],['award','시상 공지',{p:'award'}],['edu','온라인 교육센터',{p:'edu'}],['policy','약관 분석',{p:'policy'}],['calc','금융계산기',{p:'calc'}],
  ['uw','언더라이팅 인수기준',{p:'uw'}],['car','자동차 비교견적',{p:'car'}],['sangjo','상조 서비스',{p:'sangjo'}],['me','내 정보 · 자료 보관',{p:'me'}]];}
function guess(q){var n=norm(q),c=cho(n),L=menuList().map(function(m){var nm=norm(m[1]),s=0;
    for(var i=0;i<n.length-1;i++){if(nm.indexOf(n.substr(i,2))>=0)s+=2;}
    if(cho(nm).indexOf(c.slice(0,2))>=0)s+=1;if(SCR[m[0]]&&norm(SCR[m[0]].w).indexOf(n.slice(0,2))>=0)s+=1;return [s,m];});
  L.sort(function(a,b){return b[0]-a[0];});var top=L.filter(function(x){return x[0]>0;}).slice(0,3).map(function(x){return x[1];});
  return top.length?top:menuList().filter(function(m){return /^(compare|ai|calc)$/.test(m[0]);});}

/* ---------- 화면 옮기기 ---------- */
function goTo(t){
  if(!t)return;var name=tName(t);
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
  var G=[['영업 도구',['compare','ai','ai2','arcbox','hypo','concept','claimform']],['공지 · 시상',['news','sched','award']],['교육 · 연계',['edu','policy','calc','uw','car','sangjo']]];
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
    if(a==='check')A.push({l:'입력 점검',x:{k:'check'},s:'p'});
    if(a==='step2')A.push({l:'② 기존 계약 입력으로',x:{k:'step2'},s:'p'});
    if(a==='arcbox')A.push({l:'내 자료함 열기',x:{k:'go',to:{p:'arcbox'}}});
  });
  if(file&&!file.mem&&/보관만/.test(file.read||''))h+='<p class="kh-src">원본 파일이 이 화면에 남아 있지 않아(새로고침) 다시 읽으려면 같은 파일을 한 번 더 첨부해야 합니다.</p>';
  A.push({l:'그래도 안 되면 관리자에게 알리기',x:{k:'notify',rule:r.id,err:errTxt||'',fmt:file?file.fmt:''},s:'g'});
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
  REC.onend=function(){W.mic.classList.remove('on');W.mic.setAttribute('aria-label','말로 묻기');W.ta.placeholder='예: 제일 싼 종신보험 뭐야?';REC=null;var q=(fin||W.ta.value).trim();if(q){W.ta.value='';ask(q);}};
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

window.KIFHELPER={version:VER,open:function(){open();},close:close,ask:ask,
  content:function(c){if(c&&Array.isArray(c.helperRules)){loadRules(c.helperRules);try{localStorage.setItem(RK,JSON.stringify(c.helperRules));}catch(e){}}},
  rules:function(){return RULES.slice();}};
if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
})();
