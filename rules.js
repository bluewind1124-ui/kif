/* =====================================================================
   규칙 관리 v1.0 (2026-12-18, 사용자 요청 「포털 전체 규칙을 메뉴별로 보고 코드까지 확인·수정」)
   window.KIFRULE — 관리자 메뉴 id 'rules'
   - 분야(메뉴)별 카드 → 분야 안에서 ① 말로 된 규칙 ② 코드 규칙 ③ 관리 화면·자료 ④ 수정 요청
   - 말로 된 규칙: AI 기본 규칙(content.json aiRules), 프로그램 고정 규칙(AIMOD PROG_RULES)의 문장 고치기·끄기,
     사용자가 정한 원칙(아래 DEC), 관리자가 더한 규칙 → content.json rules{ovr,add,req,at}에 저장
     「AI에도 보내기」를 켠 추가 규칙은 그 분야의 AI 질문에 붙어 바로 적용된다(aiText).
   - 코드 규칙: 사이트에 올라간 코드 파일을 그대로 읽어 설명 주석(규칙·결정)을 찾아 보여 준다. 코드가 바뀌면 목록도 저절로 바뀐다.
     코드 자체를 바꾸는 일은 「수정 요청」으로 남겨 Claude에게 보내거나, GitHub에서 직접 고친다.
   ===================================================================== */
(function(){
'use strict';
var VER='v1.0',VDATE='2026-12-18';
var REPO='https://github.com/bluewind1124-ui/kif';
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function today(){var d=new Date(),z=function(n){return (n<10?'0':'')+n;};return d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate());}
function uid(){return 'r'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);}
function clone(o){return JSON.parse(JSON.stringify(o));}
function hkey(p,s){var h=0;s=String(s||'').slice(0,60);for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return p+(h>>>0).toString(36);}

/* ---------------- 분야(메뉴) ----------------
   ai: 이 분야 AI 질문에 관리자 추가 규칙을 붙일 수 있음 · go: 「이 메뉴 열기」 · links: 값을 고치는 관리 화면 [이름, 메뉴 id, 관리자 페이지 탭, 설명] */
var AREAS=[
  {id:'common',name:'포털 공통 · 모든 AI',ai:true,desc:'AI 연결 방식, AI 답 정리, 개인정보 가리기, 다시 묻기 등 모든 메뉴에 함께 쓰는 규칙',
    links:[['AI 기본 모델 · 회사 AI','admin','cms','개인 API 키를 쓰는 FC의 기본 모델, 회사 AI 주소와 쓸 수 있는 사람'],['AI 사용 기록','admin','stat','누가 언제 어떤 AI로 보장분석을 했는지']]},
  {id:'ai',name:'AI보장분석 기본형',go:'ai',ai:true,desc:'보장 판정 기준, 계약 구분, 보장기간·보험료 계산, 부족한 보장 비판, 출력물 규칙',
    links:[['보장분석 샘플 · 출력물 관리','refadmin','','AI가 따라 쓰는 샘플, 제안서에 붙는 참고자료, 출력물 형태(장 구성)'],['담보 사전','covdict','','담보 이름 ↔ 보장 영역·보장 치료·묶음 담보'],['스크립트 자료실','scriptlib','','담보별 설명 블록과 금지 화법'],['분석 옵션','ai','','AI보장분석 기본형 › 옵션 관리 (중심 영역·설명)'],['AI 사용 기록','admin','stat','FC별 AI보장분석 사용 횟수']]},
  {id:'ai2',name:'AI보장분석 고급형',go:'ai2',desc:'고급형 계산 규칙(보장·연금·자산), 리포트 범위',links:[]},
  {id:'compare',name:'상품 비교',go:'compare',ai:true,desc:'원픽·비교 도구 표, 월간 비교자료를 AI로 읽어 표로 바꾸는 규칙',
    links:[['자료 관리 › 상품 비교 · 비교자료 업로드','cadmin','','도구 켜기·끄기, 이번 달 비교자료 올리기'],['자료 관리 › 원본 자료 보기','cadmin','','도구별 원본 파일과 가져온 표']]},
  {id:'policy',name:'약관 분석',go:'policy',ai:true,desc:'약관을 빠짐없이 읽는 방법, 보고서 순서, 공시실 약관 찾기',links:[['약관 분석 화면','policy','','약관 올리기·공시실에서 찾기']]},
  {id:'uw',name:'언더라이팅 인수기준',go:'uw',desc:'질병·회사·담보로 찾는 인수기준 표',links:[['자료 관리 › 언더라이팅','cadmin','','프로그램 자료(uwdata)·원본 자료']]},
  {id:'calc',name:'금융계산기',go:'calc',desc:'세율·공제 한도 등 계산 기준값',links:[['금융계산기 기준값','calcadmin','','법이 바뀌면 숫자만 고쳐 저장 (1월·7월 점검)']]},
  {id:'claim',name:'보험금 계산기 · 청구서',go:'claimform',desc:'실손·자동차·산재 보험금 계산 기준, 보험사별 청구서 자동 채움',links:[['보험금 계산 기준값','claimadmin','','산재 보상기준·최저임금·일용근로자 임금'],['보험금 청구서','claimform','','보험사별 양식 출력']]},
  {id:'helper',name:'도우미 (챗봇)',ai:true,desc:'말로 화면 열기, 올라온 자료 찾기, 가장 싼 진단비 답, 최근 업데이트 답하는 규칙',links:[]},
  {id:'covdict',name:'담보 사전',go:'covdict',ai:true,desc:'담보 사전 표, 약관에서 담보별 보장 치료를 AI로 정리하는 규칙',links:[['담보 사전','covdict','','표 보기·엑셀 올리기·AI 정리']]},
  {id:'scriptlib',name:'스크립트 자료실',go:'scriptlib',ai:true,desc:'설명 블록·금지 화법, 자료를 AI로 블록으로 나누는 규칙',links:[['스크립트 자료실','scriptlib','','블록·금지 화법·원본 파일']]},
  {id:'arcbox',name:'내 자료함',go:'arcbox',desc:'인쇄·PDF·AI 결과 보관 규칙(고객·종류별 개수)',links:[['내 자료함','arcbox','','보관한 자료 보기']]},
  {id:'content',name:'홈 · 공지 · 자료 올리기',ai:true,desc:'홈 화면, 소식지·시상·공지, 자료 올리기(덮어쓰기·첫 장 미리보기), 개정 일정',
    links:[['자료 올리기','admin','up','파일을 골라 메뉴별로 올리기'],['콘텐츠 관리','admin','cms','공지·소식지·시상·가설·컨셉·배너 글'],['자료 관리','cadmin','','메뉴별 자료 켜기·끄기·고치기·지우기']]},
  {id:'account',name:'계정 · 로그인 · 보안',desc:'FC 계정 신청·승인, 사번·이름 명단 확인, 자료 잠금, 활용도',
    links:[['FC 계정 관리','admin','acct','승인·잠금·비밀번호 초기화·회사 명단'],['FC 활용도','admin','stat','월별 메뉴 사용']]}
];
function area(id){for(var i=0;i<AREAS.length;i++)if(AREAS[i].id===id)return AREAS[i];return null;}

/* ---------------- 사용자가 정한 원칙 · 결정 기록 (처음 들어 있는 것, 관리자가 고치거나 끌 수 있음) ---------------- */
var DEC=[
  ['ai','2026-11-09','고객 정보는 이름·생년월일·성별·시/구/동만 둔다. AI에 보내기 전에 개인정보를 가린다.'],
  ['ai','2026-11-24','출력물 구성은 고정하지 않고 관리자가 바꿀 수 있게 한다(설명 스크립트도 따라감). 기본형은 한 화면 한 단계(마법사형)로 간다.'],
  ['ai','2026-11-30','보장분석에 대해 말한 것은 한 고객 수정이 아니라 모든 FC에게 자동 적용되는 프로그램 규칙으로 만든다: 실제 가입 담보만 근거로 유리·불리 코멘트, 고른 옵션에 맞춘 설명, 담보별 표시(합산 금지), 세일즈북·스크립트 자료는 설명 참고용만, 자료 삭제·수정 시 계약 연동.'],
  ['ai','2026-11-30','보장분석 샘플 고르기는 고급 설정에 숨기지 않고 ③④·⑦⑧ 옵션·샘플 화면에서 바로 보이게 한다.'],
  ['ai','2026-12-07','계약 구분은 회사+상품명이 1차 기준이고, 가입시기·증권번호·발행번호·가입설계 번호 중 하나라도 다르면 다른 계약이다. 가입설계서를 여러 개 올리면 각각 신규 계약. 보장기간은 보장이 끝나는 시점, 갱신형은 「N년 갱신」. 담보별 보험료가 없으면 빈칸, 일부 담보만 정리하면 보험료 미반영 알림.'],
  ['ai','2026-12-14','AI보장분석은 반드시 관리자 「담보 사전」을 확인해서 작성한다. 여러 항목을 포함하는 담보(주요치료비 등)는 진단비·수술비·통원비 등으로 나누고, 암·뇌혈관·심혈관 수술은 일반 수술비와 별도 칸, 나눈 항목은 원래 한 담보임을 다른 색으로 표시한다.'],
  ['ai','2026-12-18','모든 출력물은 객관적 분석과 함께 부족한 점을 비판적으로 말한다. 진단비보다 주요치료비, 일회성보다 반복지급, 한 부분보다 복합 치료 보장을 중시한다(수술비·항암·뇌심혈관 재발·간병/요양).'],
  ['common','2026-10-24','FC는 회사 API를 쓰지 않는다. FC 보장분석은 개인 AI·개인 API 키로만 한다.'],
  ['common','2026-11-02','AI 기능은 개인 API 키 등록 자동 방식이 기본이고 복사·붙여넣기는 예비다. 특정 AI를 강제하지 않는다.'],
  ['common','2026-11-02','API 키가 등록돼 있으면 모든 AI 기능은 최종 결과가 나올 때까지 스스로 단계를 반복한다(형식이 틀리면 자동 재질문, 반복 상한 있음).'],
  ['common','2026-11-02','AI 답은 어떤 모양으로 오든 읽기 쉽게 정리해 보여 준다(요약 → 항목별 표 → 주의사항). 원문 JSON은 「원문 보기」로 접는다.'],
  ['common','2026-11-09','검색칸은 한글을 입력하는 중에 칸을 다시 그리지 않는다(글자가 끊기지 않게).'],
  ['content','2026-11-02','포털에 올라온 모든 자료는 어느 메뉴든 목록·카드에 첫 장 미리보기가 보여야 한다(빈 칸 금지).'],
  ['content','2026-11-09','자료 올리기는 같은 제목이면 덮어쓴다. 약관 분석·내 자료함·금융계산기만 추가로 쌓는다.'],
  ['content','2026-11-09','고칠 때는 새 파일을 만들지 않고 기존 것에 덮어쓰며, 버전 번호·날짜를 넣는다.'],
  ['policy','2026-11-09','약관은 빠짐없이 전부 읽는다. 읽지 못한 쪽은 답마다 표시한다.'],
  ['compare','2026-11-06','상품비교는 매월 PDF/PPT를 올리면 표를 만들어 반영한다(PPT가 가장 정확).'],
  ['compare','2026-12-31','상품 비교 자료는 다운로드(PDF) 후 출력할 수 있게 A4에 맞춘다. 가로가 긴 표는 가로 모드, 세로가 맞으면 세로 모드로 자동 선택한다(classic/print.js).'],
  ['helper','2026-12-14','가장 싼 진단비 같은 가격 답은 올라온 자료에서만 찾고 출처·기준일을 함께 보여 준다.'],
  ['helper','2026-12-31','포털 사용 매뉴얼(풀버전·요약본)은 포털 버전과 맞춘다: 매뉴얼에 기준 포털 버전을 적고, 그 뒤 업데이트는 매뉴얼 맨 앞에 version.json 기록으로 자동 표시한다. 포털 기능을 바꾸는 작업은 매뉴얼의 해당 장도 함께 고치고 버전을 올려 kif-data files/manual/과 PC 바탕 화면에 덮어쓴다.'],
  ['helper','2026-12-29','포털의 모든 업그레이드·변동사항은 도우미가 답할 수 있어야 한다. 기능을 바꿀 때 version.json 업데이트 기록에 적고(도우미가 그대로 찾아 답함), 새 메뉴·새 사용법은 도우미의 화면 설명·사용 방법에도 함께 더한다.'],
  ['account','2026-10-24','회사 AI는 관리자만 쓴다(aiProxyFor=admin).'],
  ['account','2026-11-24','계정 승인 때 사번+이름을 회사 FC 명단과 맞춰 본다. 이름은 관리자만 본다.']
].map(function(d){return {key:hkey('d',d[2]),area:d[0],date:d[1],text:d[2]};});

/* ---------------- 저장된 규칙 (content.json rules) ---------------- */
var SAVED={ovr:{},add:[],req:[]};
var W=null; /* 고치는 중인 사본 {ovr,add,req,aiRules} */
var DIRTY=0,MSG='';
function norm(r){r=r&&typeof r==='object'?r:{};return {ovr:r.ovr&&typeof r.ovr==='object'?r.ovr:{},add:Array.isArray(r.add)?r.add:[],req:Array.isArray(r.req)?r.req:[],at:r.at||''};}
function content(c){SAVED=norm(c&&c.rules);if(!dcount())W=null;}
function work(){if(!W){W=clone(SAVED);W.aiRules=aimod('getRules')||'';W.aiRules0=W.aiRules;}return W;}
function aimod(f){try{return window.AIMOD&&AIMOD[f]?AIMOD[f]():null;}catch(e){return null;}}
function ovrOf(k){return (work().ovr||{})[k]||{};}

/* AI에 붙이는 관리자 추가 규칙: 공통 + 그 분야, 켜져 있고 「AI에도 보내기」인 것만 */
function aiText(ar){
  var cur=ar||pageArea(),L=(SAVED.add||[]).filter(function(r){return r&&r.on!==false&&r.ai&&String(r.text||'').trim()&&(r.area==='common'||r.area===cur);});
  if(!L.length)return '';
  return '[관리자 추가 규칙 — 반드시 지킨다]\n'+L.map(function(r,i){return (i+1)+'. '+(r.title?r.title+': ':'')+String(r.text).trim();}).join('\n');
}
var PAGE_AREA={ai:'ai',ai2:'ai2',policy:'policy',covdict:'covdict',scriptlib:'scriptlib',cadmin:'compare',compare:'compare',admin:'content',calc:'calc',calcadmin:'calc',claimadmin:'claim',claimform:'claim',uw:'uw',arcbox:'arcbox'};
function pageArea(){try{var c=window.KIFNAV&&KIFNAV.cur?KIFNAV.cur():'';return PAGE_AREA[c]||'common';}catch(e){return 'common';}}

/* ---------------- 코드 읽기: 사이트에 올라간 파일에서 설명 주석(규칙·결정)을 찾는다 ---------------- */
var FILES=['index.html','ai-connect.js','policy.js','kif-helper.js','covdict.js','scriptlib.js','archive.js','cmp-ai.js','advanced/index.html','calc/index.html','calc/claim.html','claim/index.html','uw/index.html','classic/kif.js','classic/cmpdata.js','auth-server/worker.js','ai-relay/worker.js','sw.js'];
var FILE_AREA={'ai-connect.js':'common','ai-relay/worker.js':'common','sw.js':'common','policy.js':'policy','kif-helper.js':'helper','covdict.js':'covdict','scriptlib.js':'scriptlib','archive.js':'arcbox','cmp-ai.js':'compare','classic/kif.js':'compare','classic/cmpdata.js':'compare','classic/print.js':'compare','advanced/index.html':'ai2','calc/index.html':'calc','calc/claim.html':'claim','claim/index.html':'claim','uw/index.html':'uw','auth-server/worker.js':'account'};
/* index.html 포털 부분(AI보장분석 모듈 밖)은 주석 낱말로 분야를 고른다 */
var KW=[[/고급형|advanced\//,'ai2'],[/약관/,'policy'],[/언더라이팅|인수기준/,'uw'],[/청구서|보험금 계산/,'claim'],[/금융계산기|calcRules|계산기 기준/,'calc'],[/스크립트 자료실/,'scriptlib'],[/담보 사전/,'covdict'],[/도우미|챗봇/,'helper'],[/자료함/,'arcbox'],
  [/계정|로그인|명단|사번|비밀번호|활용도|잠금|토큰|승인/,'account'],[/상품 ?비교|원픽|비교 도구|비교자료|cmp/,'compare'],[/보장분석|샘플|출력물|담보/,'ai'],[/AI|KIFAI/,'common']];
var CODE={state:'',items:[],src:{},err:[]};
var RULE_RX=/규칙|원칙|결정|사용자|금지|반드시|항상|하지 않|않는다|기준/;
function hangul(s){return (String(s).match(/[가-힣]/g)||[]).length;}
async function loadCode(){
  if(CODE.state==='ok'||CODE.state==='busy')return;CODE.state='busy';CODE.items=[];CODE.err=[];
  var base=new URL('./',location.href).href;
  await Promise.all(FILES.map(async function(f){
    try{var r=await fetch(base+f+'?t='+Date.now(),{cache:'no-store'});if(!r.ok)throw new Error(r.status);var t=await r.text();CODE.src[f]=t.split('\n');}
    catch(e){CODE.err.push(f);}
  }));
  FILES.forEach(function(f){if(CODE.src[f])parse(f,CODE.src[f]);});
  CODE.state='ok';
}
function parse(f,L){
  var html=/\.html$/.test(f),inS=!html,aiA=-1,aiB=-1;
  if(f==='index.html'){for(var i=0;i<L.length;i++){if(aiA<0&&/AI 보장분석 모듈 =+/.test(L[i]))aiA=i;else if(aiA>=0&&/<\/script>/.test(L[i])){aiB=i;break;}}}
  for(var j=0;j<L.length;j++){
    var ln=L[j];
    if(html){if(/<script\b[^>]*>/i.test(ln)&&!/<script\b[^>]*\bsrc=/i.test(ln)&&!/<\/script>/i.test(ln)){inS=true;continue;}if(/<\/script>/i.test(ln)){inS=false;continue;}if(!inS)continue;}
    if(!/^\s*\/\*/.test(ln))continue;
    var k=j,txt=ln;while(txt.indexOf('*/')<0&&k<L.length-1&&k-j<40){k++;txt+='\n'+L[k];}
    var body=txt.slice(txt.indexOf('/*')+2,txt.indexOf('*/')>-1?txt.indexOf('*/'):txt.length).replace(/^\s*\*+/mg,'').replace(/[ \t]+/g,' ').trim();
    if(hangul(body)<8){j=k;continue;}
    var ar=FILE_AREA[f]||'content';
    if(f==='index.html'){if(j>aiA&&j<aiB)ar='ai';else{ar='content';for(var q=0;q<KW.length;q++)if(KW[q][0].test(body)){ar=KW[q][1];break;}}}
    var one=body.replace(/\s*\n\s*/g,' ');
    var title=one.replace(/^[-=\s]+|[-=\s]+$/g,'');if(title.length>90)title=title.slice(0,88)+'…';
    CODE.items.push({id:f+':'+(j+1),file:f,line:j+1,cend:k+1,text:body,title:title,area:ar,rule:RULE_RX.test(body)});
    j=k;
  }
}
/* 주석 아래 코드: 괄호가 닫힐 때까지(최대 30줄) */
function snippet(it){
  var L=CODE.src[it.file]||[],a=it.line-1,b=it.cend-1,d=0,opened=false,end=b;
  for(var i=b+1;i<L.length&&i<=b+30;i++){var s=L[i];if(/^\s*\/\*/.test(s)&&!opened)break;
    for(var c=0;c<s.length;c++){var ch=s[c];if(ch==='{'||ch==='['||ch==='('){d++;opened=true;}else if(ch==='}'||ch===']'||ch===')')d--;}
    end=i;if(opened&&d<=0)break;}
  var out=[];for(var x=a;x<=end;x++){var t=L[x]||'';out.push({n:x+1,t:t.length>700?t.slice(0,700)+' … (줄이 길어 여기까지 보여 줌 — 전체는 GitHub에서)':t});}
  return {a:a+1,b:end+1,lines:out};
}
function ghLink(it,sn){return REPO+'/blob/main/'+it.file.split('/').map(encodeURIComponent).join('/')+'#L'+sn.a+'-L'+sn.b;}

/* ---------------- 화면 ---------------- */
var UI={area:'',tab:'text',q:'',all:false,open:{},edit:{},ev:{},req:{}};
var CTX={go:function(){},toast:function(){},save:null,ready:function(){return false;},admTab:function(){}};
var ROOT=null;
function init(o){for(var k in o)CTX[k]=o[k];}
function adminHtml(){return '<div id="rlRoot" class="rl"></div>';}
function bindAdmin(root,o){if(o)init(o);ROOT=root;if(!ROOT)return;render();loadCode().then(function(){if(ROOT&&document.body.contains(ROOT))render(true);});}

function progList(){var L=aimod('progList');return Array.isArray(L)?L:[];}
function decOf(ar){return DEC.filter(function(d){return d.area===ar;});}
function addOf(ar){return (work().add||[]).filter(function(r){return r.area===ar;});}
function reqOf(ar){return (work().req||[]).filter(function(r){return !ar||r.area===ar;});}
function codeOf(ar){return CODE.items.filter(function(it){return it.area===ar;});}
function textCount(ar){return (ar==='ai'?1+progList().length:0)+decOf(ar).length+addOf(ar).length;}

function render(keepScroll){
  if(!ROOT)return;var y=window.scrollY;
  ROOT.innerHTML=UI.area?areaHtml(area(UI.area)):homeHtml();
  bind();if(keepScroll)window.scrollTo(0,y);
}
function dcount(){return DIRTY+(W&&W.aiRules!==W.aiRules0?1:0);}
function saveBar(){
  var n=dcount();
  return '<div class="rl-save'+(n?' on':'')+'"><span class="note" id="rlMsg" role="status">'+(MSG||(n?'고친 내용 <b>'+n+'건</b>이 아직 이 화면에만 있습니다. 「저장」을 누르면 모든 FC에게 반영됩니다(1~2분).':'저장된 규칙 그대로입니다.'+(SAVED.at?' 마지막 저장 '+esc(SAVED.at):'')))+'</span>'+
    (n?'<button class="btn ghost sm" type="button" data-rl="undo">고친 것 취소</button>':'')+'<button class="btn" type="button" data-rl="save"'+(n?'':' disabled')+'>저장 (모든 FC에게 반영)</button></div>';
}
function homeHtml(){
  var h='<div class="ph"><div class="kicker">관리자</div><h1>규칙 관리 <span class="pill new">'+VER+' · '+VDATE.replace(/-/g,'.')+'</span></h1><p>포털이 따르는 규칙을 메뉴(분야)별로 모아 봅니다. 말로 정한 규칙은 여기서 바로 고치고, 코드에 들어 있는 규칙은 코드를 그대로 보여 주고 수정 요청을 남깁니다.</p></div>';
  h+='<div class="panel rl-legend"><div><b>말로 된 규칙</b><span class="note">AI 기본 규칙, 프로그램 고정 규칙 문장, 사용자가 정한 원칙, 관리자가 더한 규칙. 여기서 고치고 저장하면 바로 적용됩니다.</span></div>'+
    '<div><b>코드 규칙</b><span class="note">프로그램 코드 안에 들어 있는 규칙. 사이트의 코드를 그대로 읽어 보여 주므로 항상 최신입니다. 바꾸려면 「수정 요청」을 남깁니다.</span></div>'+
    '<div><b>관리 화면 · 자료</b><span class="note">숫자·표·샘플처럼 값으로 정하는 규칙. 그 값을 고치는 관리자 화면으로 바로 갑니다.</span></div></div>';
  h+='<div class="panel"><label class="f"><b>규칙 찾기</b> <span class="note">낱말을 넣으면 모든 분야의 말로 된 규칙과 코드 규칙에서 찾습니다 (예: 수술비, 덮어쓰기, 갱신형)</span><input class="in" id="rlQ" type="search" autocomplete="off" value="'+esc(UI.q)+'" placeholder="찾을 낱말"></label><div id="rlRes"></div></div>';
  h+='<div class="rl-grid">'+AREAS.map(function(a){
    var ct=CODE.state==='ok'?codeOf(a.id):null,cr=ct?ct.filter(function(x){return x.rule;}).length:0,rq=reqOf(a.id).filter(function(r){return !r.done;}).length;
    return '<button type="button" class="rl-card" data-rlarea="'+a.id+'"><b>'+esc(a.name)+(a.ai?' <span class="pill">AI</span>':'')+'</b><span class="d">'+esc(a.desc)+'</span>'+
      '<span class="rl-cnt"><span>말로 된 규칙 <b>'+textCount(a.id)+'</b></span><span>코드 규칙 <b>'+(ct?cr:'…')+'</b></span><span>관리 화면 <b>'+(a.links||[]).length+'</b></span>'+(rq?'<span class="warn">수정 요청 <b>'+rq+'</b></span>':'')+'</span><em>열기 ›</em></button>';}).join('')+'</div>';
  var open=reqOf('').filter(function(r){return !r.done;});
  if(open.length)h+='<div class="panel"><h3>아직 처리하지 않은 수정 요청 '+open.length+'건</h3>'+reqList(open,true)+'</div>';
  if(CODE.state==='busy')h+='<p class="note">코드 파일을 읽는 중입니다…</p>';
  if(CODE.err.length)h+='<p class="note">읽지 못한 파일: '+CODE.err.map(esc).join(', ')+'</p>';
  return h+saveBar();
}
function tabs(a){
  var ct=codeOf(a.id),T=[['text','말로 된 규칙',textCount(a.id)],['code','코드 규칙',CODE.state==='ok'?ct.filter(function(x){return x.rule;}).length:'…'],['data','관리 화면 · 자료',(a.links||[]).length],['req','수정 요청',reqOf(a.id).filter(function(r){return !r.done;}).length]];
  return '<div class="nchips rl-tabs" role="tablist">'+T.map(function(t){return '<button type="button" role="tab" class="tg'+(UI.tab===t[0]?' on':'')+'" aria-selected="'+(UI.tab===t[0])+'" data-rltab="'+t[0]+'">'+t[1]+' <span class="note">'+t[2]+'</span></button>';}).join('')+'</div>';
}
function areaHtml(a){
  if(!a){UI.area='';return homeHtml();}
  var h='<div class="ph"><div class="kicker"><button type="button" class="tg" data-rl="home">규칙 관리</button> › '+esc(a.name)+'</div><h1>'+esc(a.name)+'</h1><p>'+esc(a.desc)+'</p>'+
    '<div class="row" style="gap:8px;flex-wrap:wrap"><button type="button" class="btn sm ghost" data-rl="home">← 분야 목록</button>'+(a.go?'<button type="button" class="btn sm ghost" data-rlgo="'+a.go+'">이 메뉴 열기 ›</button>':'')+'</div></div>';
  h+=tabs(a);
  if(UI.tab==='code')h+=codeTab(a);else if(UI.tab==='data')h+=dataTab(a);else if(UI.tab==='req')h+=reqTab(a);else h+=textTab(a);
  return h+saveBar();
}
/* ① 말로 된 규칙 */
function ruleRow(o){ /* o:{key,no,text,base,badges,canOff,off,edited,kind} */
  var ed=UI.edit[o.key];
  return '<li class="rl-rule'+(o.off?' off':'')+'" data-rlkey="'+esc(o.key)+'"><div class="rl-rt">'+(o.no?'<span class="rl-no">'+o.no+'</span>':'')+'<div class="rl-tx">'+
    (ed?'<textarea class="in" rows="4" data-rlta="'+esc(o.key)+'">'+esc(UI.ev[o.key]!=null?UI.ev[o.key]:o.text)+'</textarea>':esc(o.text))+
    '<div class="rl-bd">'+(o.badges||'')+(o.edited?' <span class="pill new">관리자 수정</span>':'')+(o.off?' <span class="pill warn">꺼짐</span>':'')+'</div>'+
    (o.edited&&o.base&&!ed?'<details class="note"><summary>원래 문장 보기</summary>'+esc(o.base)+'</details>':'')+'</div></div>'+
    '<div class="rl-act">'+(ed?'<button type="button" class="btn sm" data-rl="edok" data-k="'+esc(o.key)+'">고치기 끝</button>':'<button type="button" class="btn sm ghost" data-rl="ed" data-k="'+esc(o.key)+'">고치기</button>')+
    (o.canOff!==false?'<button type="button" class="btn sm ghost" data-rl="off" data-k="'+esc(o.key)+'">'+(o.off?'켜기':'끄기')+'</button>':'')+
    (o.edited?'<button type="button" class="btn sm ghost" data-rl="reset" data-k="'+esc(o.key)+'">원래대로</button>':'')+
    (o.kind==='add'?'<button type="button" class="btn sm ghost" data-rl="del" data-k="'+esc(o.key)+'">지우기</button>':'')+'</div></li>';
}
function textTab(a){
  var h='',w=work();
  if(a.id==='ai'){
    h+='<div class="panel"><h3>AI 기본 규칙 <span class="note">모든 FC의 AI(ChatGPT·Claude·Gemini·회사 AI)에 똑같이 보내는 글 · 관리자 페이지 › 콘텐츠 관리의 「AI 보장분석 규칙」과 같은 내용</span></h3>'+
      '<textarea class="in" id="rlAiRules" rows="10">'+esc(w.aiRules)+'</textarea><div class="row" style="gap:8px;margin-top:6px"><button type="button" class="btn sm ghost" data-rl="aidef">처음 기본값으로</button><span class="note">유리·불리 기준, 문장 표현, 금지 표현을 바꿉니다. 숫자와 출력물 모양은 포털이 정합니다.</span></div></div>';
    var P=progList();
    h+='<div class="panel"><h3>프로그램 고정 규칙 '+P.length+'개 <span class="note">관리자 규칙과 상관없이 모든 FC 분석에 항상 적용되고 AI에도 항상 보냅니다</span></h3>'+
      '<p class="note">문장을 고치거나 끄면 <b>AI에게 보내는 글</b>이 바뀝니다. 「자동」 표시가 있는 규칙은 AI 답과 상관없이 <b>프로그램이 직접</b> 지키는 부분이 있어서, 그 동작까지 바꾸려면 「코드 규칙」 탭에서 수정 요청을 남겨 주세요.</p><ol class="rl-list">'+
      P.map(function(r){var o=ovrOf(r.key);return ruleRow({key:r.key,no:r.no,text:o.t||r.base,base:r.base,edited:!!o.t,off:!!o.off,badges:r.auto?'<span class="pill ok" title="AI 답과 상관없이 프로그램이 직접 지킵니다">자동 · '+esc(r.auto)+'</span>':'<span class="pill">AI에 보냄</span>'});}).join('')+'</ol></div>';
  }
  var D=decOf(a.id);
  if(D.length)h+='<div class="panel"><h3>사용자가 정한 원칙 · 결정 기록 '+D.length+'개 <span class="note">대화로 정한 원칙을 날짜와 함께 모아 둔 것 · 이미 프로그램에 반영됨</span></h3><ol class="rl-list">'+
    D.map(function(d){var o=ovrOf(d.key);return ruleRow({key:d.key,text:o.t||d.text,base:d.text,edited:!!o.t,off:!!o.off,badges:'<span class="pill">'+esc(d.date.replace(/-/g,'.'))+'</span>'});}).join('')+'</ol>'+
    '<p class="note">이 기록을 고치거나 끄는 것은 기록만 바뀝니다. 프로그램 동작을 바꾸려면 「수정 요청」을 남겨 주세요.</p></div>';
  var A=addOf(a.id);
  h+='<div class="panel"><h3>관리자가 더한 규칙 '+A.length+'개</h3>'+(a.ai?'<p class="note">「AI에도 보내기」를 켠 규칙은 저장한 뒤부터 <b>'+esc(a.name)+'</b>'+(a.id==='common'?'를 포함한 모든 메뉴':'')+'의 AI 질문에 붙어 바로 적용됩니다.</p>':'<p class="note">이 분야는 AI에 보내는 글이 없어 <b>기록용</b>입니다. 프로그램에 넣으려면 「수정 요청」도 함께 남겨 주세요.</p>')+
    (A.length?'<ol class="rl-list">'+A.map(function(r){return ruleRow({key:r.id,kind:'add',text:(r.title?r.title+' — ':'')+r.text,edited:false,off:r.on===false,badges:(r.ai&&a.ai?'<span class="pill ok">AI에도 보냄</span>':'<span class="pill">기록용</span>')+' <span class="pill">'+esc(String(r.at||'').replace(/-/g,'.'))+'</span>'});}).join('')+'</ol>':'<p class="note">아직 없습니다.</p>')+
    '<div class="rl-addf"><b>새 규칙 더하기</b><input class="in" id="rlAT" placeholder="제목 (예: 실손 4세대 설명)" autocomplete="off"><textarea class="in" id="rlAX" rows="3" placeholder="규칙 내용을 문장으로 (예: 실손 4세대는 비급여 사용량에 따라 보험료가 달라진다는 점을 꼭 함께 설명한다.)"></textarea>'+
    '<div class="row" style="gap:10px;flex-wrap:wrap">'+(a.ai?'<label class="row" style="gap:6px"><input type="checkbox" id="rlAI" checked> AI에도 보내기</label>':'')+'<button type="button" class="btn sm" data-rl="add">규칙 더하기</button></div></div></div>';
  return h;
}
/* ② 코드 규칙 */
function codeTab(a){
  if(CODE.state!=='ok')return '<div class="panel"><p class="note">코드 파일을 읽는 중입니다…</p></div>';
  var L=codeOf(a.id),R=L.filter(function(x){return x.rule;}),S=UI.all?L:R;
  var files={};L.forEach(function(x){files[x.file]=1;});
  var h='<div class="panel"><p class="note">사이트에 올라간 코드 <b>'+Object.keys(files).map(esc).join(', ')+'</b>에서 설명이 달린 곳을 찾았습니다. 「코드 보기」를 누르면 그 규칙의 실제 코드가 줄 번호와 함께 나옵니다. 코드를 바꾸려면 「수정 요청」을 남기세요. 요청은 저장되어 Claude에게 그대로 보낼 수 있습니다.</p>'+
    '<div class="nchips"><button type="button" class="tg'+(UI.all?'':' on')+'" data-rl="call0">규칙 · 결정만 <span class="note">'+R.length+'</span></button><button type="button" class="tg'+(UI.all?' on':'')+'" data-rl="call1">모든 코드 설명 <span class="note">'+L.length+'</span></button></div>'+
    '<input class="in" id="rlCQ" type="search" autocomplete="off" placeholder="이 분야 코드에서 찾기"></div>';
  h+='<ol class="rl-code" id="rlCL">'+S.map(codeRow).join('')+'</ol>';
  if(!S.length)h+='<p class="note">이 분야는 코드 안 설명이 없습니다.</p>';
  return h;
}
function codeRow(it){
  var op=UI.open[it.id],rq=UI.req[it.id],h='<li class="rl-ci" data-rlci="'+esc(it.id)+'" data-txt="'+esc((it.text+' '+it.file).toLowerCase())+'"><div class="rl-ch"><div><b>'+esc(it.title)+'</b><span class="note">'+esc(it.file)+' · '+it.line+'번째 줄'+(it.rule?' · <span class="pill">규칙</span>':'')+'</span></div>'+
    '<div class="rl-act"><button type="button" class="btn sm ghost" data-rl="code" data-k="'+esc(it.id)+'">'+(op?'코드 닫기':'코드 보기')+'</button><button type="button" class="btn sm ghost" data-rl="rq" data-k="'+esc(it.id)+'">수정 요청</button></div></div>';
  if(op){var sn=snippet(it);
    h+=(it.text.length>it.title.length?'<p class="rl-full">'+esc(it.text)+'</p>':'')+'<pre class="rl-pre">'+sn.lines.map(function(l){return '<span class="ln">'+l.n+'</span>'+esc(l.t);}).join('\n')+'</pre>'+
      '<div class="row" style="gap:8px;flex-wrap:wrap"><a class="btn sm ghost" style="text-decoration:none" target="_blank" rel="noopener" href="'+ghLink(it,sn)+'">GitHub에서 이 줄 보기 ↗</a><a class="btn sm ghost" style="text-decoration:none" target="_blank" rel="noopener" href="'+REPO+'/edit/main/'+it.file.split('/').map(encodeURIComponent).join('/')+'">GitHub에서 직접 고치기 (전문가용) ↗</a></div>';}
  if(rq)h+=reqForm(it.id,it.area,it.file+' '+it.line+'번째 줄 — '+it.title);
  return h+'</li>';
}
function reqForm(k,ar,ref){return '<div class="rl-rqf"><b>수정 요청</b> <span class="note">대상: '+esc(ref)+'</span><textarea class="in" rows="3" data-rqta="'+esc(k)+'" data-ref="'+esc(ref)+'" data-ar="'+esc(ar)+'" placeholder="어떻게 바꾸고 싶은지 말로 적어 주세요 (예: 수술비 판정에서 1~5종 수술비만 있어도 충분으로 봐 주세요)"></textarea>'+
  '<div class="row" style="gap:8px"><button type="button" class="btn sm" data-rl="rqok" data-k="'+esc(k)+'">요청 남기기</button><button type="button" class="btn sm ghost" data-rl="rqx" data-k="'+esc(k)+'">닫기</button></div></div>';}
/* ③ 관리 화면 */
function dataTab(a){
  var L=a.links||[];
  if(!L.length)return '<div class="panel"><p class="note">이 분야는 값으로 정하는 별도 관리 화면이 없습니다. 규칙은 「말로 된 규칙」과 「코드 규칙」에서 봅니다.</p></div>';
  return '<div class="rl-grid">'+L.map(function(l){return '<button type="button" class="rl-card" data-rlgo="'+l[1]+'" data-rltabgo="'+(l[2]||'')+'"><b>'+esc(l[0])+'</b><span class="d">'+esc(l[3]||'')+'</span><em>열기 ›</em></button>';}).join('')+'</div>';
}
/* ④ 수정 요청 */
function reqTab(a){
  var L=reqOf(a.id);
  return '<div class="panel"><p class="note">코드를 바꿔야 하는 규칙은 요청으로 남깁니다. 「Claude에게 보낼 글 복사」를 눌러 대화창에 붙여 넣으면 Claude가 코드를 고쳐 반영합니다. 반영되면 「처리 완료」를 누르세요.</p>'+
    (L.length?reqList(L,false):'<p class="note">아직 요청이 없습니다. 「코드 규칙」 탭에서 규칙마다 「수정 요청」을 누르거나 아래에 바로 적으세요.</p>')+reqForm('area:'+a.id,a.id,a.name+' 전체')+'</div>';
}
function reqList(L,withArea){
  return '<ul class="rl-req">'+L.map(function(r){var a=area(r.area);return '<li class="'+(r.done?'done':'')+'"><div><b>'+esc(r.text)+'</b><span class="note">'+(withArea&&a?esc(a.name)+' · ':'')+esc(r.ref||'')+' · '+esc(String(r.at||'').replace(/-/g,'.'))+(r.done?' · 처리 완료':'')+'</span></div>'+
    '<div class="rl-act"><button type="button" class="btn sm ghost" data-rl="rqcp" data-k="'+esc(r.id)+'">Claude에게 보낼 글 복사</button><button type="button" class="btn sm ghost" data-rl="rqdone" data-k="'+esc(r.id)+'">'+(r.done?'다시 열기':'처리 완료')+'</button><button type="button" class="btn sm ghost" data-rl="rqdel" data-k="'+esc(r.id)+'">지우기</button></div></li>';}).join('')+'</ul>';
}
function reqText(r){var a=area(r.area);return '[한보금on 규칙 수정 요청]\n분야: '+(a?a.name:r.area)+'\n대상: '+(r.ref||'')+'\n요청 내용: '+r.text+'\n요청일: '+r.at+'\n(관리자 › 규칙 관리에서 보냄)';}

/* 찾기 (한글 입력 중에는 입력칸을 다시 그리지 않고 결과 칸만 바꾼다) */
function search(q){
  var el=ROOT&&ROOT.querySelector('#rlRes');if(!el)return;q=String(q||'').trim().toLowerCase();UI.q=q;
  if(!q){el.innerHTML='';return;}
  var out=[];
  var push=function(ar,kind,txt,k){out.push({ar:ar,kind:kind,txt:txt,k:k});};
  progList().forEach(function(r){var o=ovrOf(r.key),t=o.t||r.base;if(t.toLowerCase().indexOf(q)>-1)push('ai','프로그램 고정 규칙 '+r.no,t,'text');});
  if(String(work().aiRules||'').toLowerCase().indexOf(q)>-1)push('ai','AI 기본 규칙',(work().aiRules.split('\n').filter(function(l){return l.toLowerCase().indexOf(q)>-1;})[0]||''),'text');
  DEC.forEach(function(d){var t=ovrOf(d.key).t||d.text;if(t.toLowerCase().indexOf(q)>-1)push(d.area,'원칙 '+d.date,t,'text');});
  (work().add||[]).forEach(function(r){var t=(r.title||'')+' '+r.text;if(t.toLowerCase().indexOf(q)>-1)push(r.area,'관리자 규칙',t,'text');});
  CODE.items.forEach(function(it){if((it.text+' '+it.file).toLowerCase().indexOf(q)>-1)push(it.area,'코드 · '+it.file+' '+it.line,it.title,'code:'+it.id);});
  el.innerHTML='<p class="note" style="margin:8px 0 4px">「'+esc(q)+'」 '+out.length+'건'+(CODE.state!=='ok'?' (코드는 읽는 중)':'')+'</p><ul class="rl-res">'+out.slice(0,60).map(function(x){var a=area(x.ar);
    return '<li><button type="button" data-rlfind="'+esc(x.ar)+'" data-k="'+esc(x.k)+'"><span class="pill">'+esc(a?a.name:x.ar)+'</span> <b>'+esc(x.kind)+'</b> <span>'+esc(x.txt.length>140?x.txt.slice(0,138)+'…':x.txt)+'</span></button></li>';}).join('')+'</ul>'+(out.length>60?'<p class="note">앞 60건만 보입니다. 낱말을 더 넣어 좁혀 보세요.</p>':'');
}

function refreshBar(){MSG='';var m=ROOT&&ROOT.querySelector('.rl-save');if(m){var n=document.createElement('div');n.innerHTML=saveBar();m.replaceWith(n.firstChild);}}
function setOvr(k,patch){var w=work();w.ovr=w.ovr||{};var o=Object.assign({},w.ovr[k]||{},patch);if(!o.t)delete o.t;if(!o.off)delete o.off;if(Object.keys(o).length){o.at=today();w.ovr[k]=o;}else delete w.ovr[k];}
function findAdd(k){return (work().add||[]).filter(function(r){return r.id===k;})[0];}

function bind(){
  var q=ROOT.querySelector('#rlQ');
  if(q){var comp=false;q.addEventListener('compositionstart',function(){comp=true;});q.addEventListener('compositionend',function(){comp=false;search(q.value);});q.addEventListener('input',function(){if(!comp)search(q.value);});if(UI.q)search(UI.q);}
  var cq=ROOT.querySelector('#rlCQ');
  if(cq)cq.addEventListener('input',function(){var v=cq.value.trim().toLowerCase();Array.prototype.forEach.call(ROOT.querySelectorAll('#rlCL .rl-ci'),function(li){li.hidden=!!v&&li.getAttribute('data-txt').indexOf(v)<0;});});
  var ar=ROOT.querySelector('#rlAiRules');
  if(ar)ar.addEventListener('input',function(){var w=work(),was=dcount();w.aiRules=ar.value;if(dcount()!==was)refreshBar();});
  Array.prototype.forEach.call(ROOT.querySelectorAll('[data-rlta]'),function(t){t.addEventListener('input',function(){UI.ev[t.getAttribute('data-rlta')]=t.value;});});
}
function finishEdit(k){
  var ta=ROOT.querySelector('[data-rlta="'+(window.CSS&&CSS.escape?CSS.escape(k):k)+'"]');var v=ta?String(ta.value).trim():String(UI.ev[k]!=null?UI.ev[k]:'').trim();delete UI.edit[k];delete UI.ev[k];
  var ad=findAdd(k);
  if(ad){if(v&&v!==((ad.title?ad.title+' — ':'')+ad.text)){var m=v.split(' — ');if(ad.title&&m.length>1&&m[0]===ad.title){ad.text=m.slice(1).join(' — ');}else{ad.title='';ad.text=v;}ad.at=today();DIRTY++;}return;}
  var base='';progList().forEach(function(r){if(r.key===k)base=r.base;});DEC.forEach(function(d){if(d.key===k)base=d.text;});
  var cur=ovrOf(k).t||base;if(v&&v!==cur){setOvr(k,{t:v===base?'':v});DIRTY++;}
}
async function save(){
  if(!CTX.save){MSG='저장 도구를 찾지 못했습니다. 새로고침해 주세요.';render(true);return;}
  if(!CTX.ready()){MSG='⚠ GitHub 연결이 아직 없습니다. 관리자 페이지 › 자료 올리기 › GitHub 연결 설정에서 먼저 연결해 주세요.';render(true);return;}
  Object.keys(UI.edit).forEach(finishEdit);
  var w=work(),rules={ovr:w.ovr||{},add:w.add||[],req:w.req||[],at:new Date().toLocaleString('ko-KR'),v:VER};
  var aiCh=w.aiRules!==w.aiRules0,def=aimod('defRules')||'',aiNew=String(w.aiRules||'').trim();
  MSG='저장하는 중…';render(true);
  try{
    await CTX.save(function(cur){cur.rules=rules;if(aiCh){if(!aiNew||aiNew===String(def).trim())delete cur.aiRules;else cur.aiRules=aiNew;}},'규칙 관리: '+dcount()+'건 수정');
    DIRTY=0;W=null;MSG='저장했습니다. 1~2분 뒤 모든 FC 화면에 반영됩니다.';CTX.toast('규칙을 저장했습니다');
  }catch(e){MSG='⚠ 저장하지 못했습니다: '+esc(e&&e.message||e);}
  render(true);
}
function copy(t){try{navigator.clipboard.writeText(t).then(function(){CTX.toast('복사했습니다. Claude 대화창에 붙여 넣으세요');},function(){prompt('아래 글을 복사하세요',t);});}catch(e){prompt('아래 글을 복사하세요',t);}}

document.addEventListener('click',function(e){
  if(!ROOT||!document.body.contains(ROOT)||!ROOT.contains(e.target))return;
  var t=e.target.closest('[data-rlarea],[data-rltab],[data-rlgo],[data-rlfind],[data-rl]');if(!t)return;
  if(t.hasAttribute('data-rlarea')){UI.area=t.getAttribute('data-rlarea');UI.tab='text';UI.open={};render();window.scrollTo(0,0);return;}
  if(t.hasAttribute('data-rltab')){UI.tab=t.getAttribute('data-rltab');render(true);return;}
  if(t.hasAttribute('data-rlgo')){var g=t.getAttribute('data-rlgo'),tb=t.getAttribute('data-rltabgo')||'';if(dcount()&&!confirm('저장하지 않은 규칙 수정이 '+dcount()+'건 있습니다. 이 화면을 떠나도 이 기기에서 고친 내용은 남아 있습니다. 이동할까요?'))return;if(tb)CTX.admTab(tb);CTX.go(g);return;}
  if(t.hasAttribute('data-rlfind')){var fa=t.getAttribute('data-rlfind'),fk=t.getAttribute('data-k')||'';UI.area=fa;UI.open={};
    if(fk.indexOf('code:')===0){UI.tab='code';var id=fk.slice(5);UI.open[id]=1;var it=CODE.items.filter(function(x){return x.id===id;})[0];UI.all=!!(it&&!it.rule);render();var el=ROOT.querySelector('[data-rlci="'+(window.CSS&&CSS.escape?CSS.escape(id):id)+'"]');if(el)el.scrollIntoView({block:'start'});}
    else{UI.tab='text';render();window.scrollTo(0,0);}return;}
  var a=t.getAttribute('data-rl'),k=t.getAttribute('data-k');
  if(a==='home'){UI.area='';render();window.scrollTo(0,0);}
  else if(a==='ed'){UI.edit[k]=1;render(true);}
  else if(a==='edok'){finishEdit(k);render(true);}
  else if(a==='off'){var ad=findAdd(k);if(ad){ad.on=ad.on===false;ad.at=today();}else setOvr(k,{off:!ovrOf(k).off});DIRTY++;render(true);}
  else if(a==='reset'){setOvr(k,{t:''});DIRTY++;render(true);}
  else if(a==='del'){var w=work();if(!confirm('이 규칙을 지울까요? (저장해야 모든 FC에게 반영)'))return;w.add=(w.add||[]).filter(function(r){return r.id!==k;});DIRTY++;render(true);}
  else if(a==='add'){var ti=ROOT.querySelector('#rlAT'),tx=ROOT.querySelector('#rlAX'),ai=ROOT.querySelector('#rlAI');var text=tx?tx.value.trim():'';if(!text){CTX.toast('규칙 내용을 적어 주세요');if(tx)tx.focus();return;}
    var w2=work();w2.add=w2.add||[];w2.add.push({id:uid(),area:UI.area,title:ti?ti.value.trim():'',text:text,ai:!!(ai&&ai.checked&&area(UI.area).ai),on:true,at:today()});DIRTY++;render(true);}
  else if(a==='aidef'){var d=aimod('defRules');var el2=ROOT.querySelector('#rlAiRules');if(d!=null&&el2&&confirm('AI 기본 규칙을 처음 기본값으로 되돌릴까요?')){el2.value=d;el2.dispatchEvent(new Event('input'));}}
  else if(a==='call0'||a==='call1'){UI.all=a==='call1';render(true);}
  else if(a==='code'){if(UI.open[k])delete UI.open[k];else UI.open[k]=1;render(true);}
  else if(a==='rq'){UI.req[k]=1;render(true);var ta=ROOT.querySelector('[data-rqta="'+(window.CSS&&CSS.escape?CSS.escape(k):k)+'"]');if(ta)ta.focus();}
  else if(a==='rqx'){delete UI.req[k];var ta3=ROOT.querySelector('[data-rqta="'+(window.CSS&&CSS.escape?CSS.escape(k):k)+'"]');if(ta3)ta3.value='';render(true);}
  else if(a==='rqok'){var ta2=ROOT.querySelector('[data-rqta="'+(window.CSS&&CSS.escape?CSS.escape(k):k)+'"]');var v=ta2?ta2.value.trim():'';if(!v){CTX.toast('바꾸고 싶은 내용을 적어 주세요');return;}
    var w3=work();w3.req=w3.req||[];var r={id:uid(),area:ta2.getAttribute('data-ar'),ref:ta2.getAttribute('data-ref'),text:v,at:today(),done:false};w3.req.unshift(r);delete UI.req[k];DIRTY++;render(true);copy(reqText(r));}
  else if(a==='rqcp'){var r2=(work().req||[]).filter(function(x){return x.id===k;})[0];if(r2)copy(reqText(r2));}
  else if(a==='rqdone'){var r3=(work().req||[]).filter(function(x){return x.id===k;})[0];if(r3){r3.done=!r3.done;DIRTY++;render(true);}}
  else if(a==='rqdel'){var w4=work();if(!confirm('이 요청을 지울까요?'))return;w4.req=(w4.req||[]).filter(function(x){return x.id!==k;});DIRTY++;render(true);}
  else if(a==='undo'){if(!confirm('저장하지 않은 수정 '+dcount()+'건을 모두 취소할까요?'))return;DIRTY=0;W=null;UI.edit={};UI.ev={};MSG='';render(true);}
  else if(a==='save')save();
});

/* 스타일 (어두운 화면에서도 글자가 보이게 색 변수 사용) */
(function(){var s=document.createElement('style');s.textContent=
'.rl-legend{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px}.rl-legend>div{display:flex;flex-direction:column;gap:2px;border-left:3px solid var(--kgold,#cb9c3a);padding-left:10px}'+
'.rl-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px;margin:0 0 16px}'+
'.rl-card{display:flex;flex-direction:column;gap:6px;text-align:left;background:var(--surface);color:var(--ink);border:1px solid var(--line);border-top:3px solid var(--navy,#0f2240);border-radius:4px;padding:14px;font:inherit;cursor:pointer}'+
'.rl-card:hover{border-color:var(--kgold,#cb9c3a)}.rl-card b{font-size:1.02rem}.rl-card .d{color:var(--muted);font-size:.86rem;line-height:1.5}.rl-card em{font-style:normal;color:var(--kgold,#cb9c3a);font-weight:700;font-size:.86rem;margin-top:auto}'+
'.rl-cnt{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:.82rem;color:var(--muted)}.rl-cnt b{color:var(--ink)}.rl-cnt .warn b,.rl-cnt .warn{color:var(--warn,#b3261e)}'+
'.rl-list{list-style:none;margin:8px 0 0;padding:0;display:flex;flex-direction:column;gap:8px}'+
'.rl-rule{display:flex;gap:10px;justify-content:space-between;align-items:flex-start;border:1px solid var(--line);border-radius:4px;padding:10px 12px;background:var(--surface-2)}.rl-rule.off{opacity:.55}.rl-rule.off .rl-tx{text-decoration:line-through}'+
'.rl-rt{display:flex;gap:10px;flex:1;min-width:0}.rl-no{flex:none;width:26px;height:26px;border-radius:50%;background:var(--navy,#0f2240);color:#fff;font-size:.8rem;font-weight:700;display:flex;align-items:center;justify-content:center}'+
'.rl-tx{flex:1;min-width:0;line-height:1.6;font-size:.92rem;word-break:keep-all;overflow-wrap:anywhere}.rl-tx textarea{width:100%}.rl-bd{margin-top:4px;display:flex;gap:4px;flex-wrap:wrap}'+
'.rl-act{display:flex;gap:6px;flex-wrap:wrap;flex:none;justify-content:flex-end}'+
'.rl-addf{display:flex;flex-direction:column;gap:8px;margin-top:12px;border-top:1px dashed var(--line);padding-top:12px}'+
'.rl-code{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}.rl-ci{border:1px solid var(--line);border-radius:4px;padding:10px 12px;background:var(--surface)}'+
'.rl-ch{display:flex;gap:10px;justify-content:space-between;align-items:flex-start}.rl-ch>div:first-child{display:flex;flex-direction:column;gap:2px;min-width:0}.rl-ch b{font-weight:600;font-size:.92rem;word-break:keep-all;overflow-wrap:anywhere}'+
'.rl-full{white-space:pre-wrap;font-size:.88rem;color:var(--ink);background:var(--surface-2);padding:8px 10px;border-radius:3px;margin:8px 0}'+
'.rl-pre{margin:8px 0;max-height:420px;overflow:auto;background:#0f1a2e;color:#e6edf7;border-radius:4px;padding:10px 12px;font:12px/1.55 ui-monospace,Consolas,monospace;white-space:pre-wrap;word-break:break-all}'+
'.rl-pre .ln{display:inline-block;min-width:3.6em;color:#8da2c0;user-select:none;margin-right:8px;text-align:right}'+
'.rl-rqf{display:flex;flex-direction:column;gap:6px;margin-top:10px;border-top:1px dashed var(--line);padding-top:10px}'+
'.rl-req{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}.rl-req li{display:flex;gap:10px;justify-content:space-between;align-items:flex-start;border:1px solid var(--line);border-left:3px solid var(--warn,#b3261e);border-radius:4px;padding:10px 12px}'+
'.rl-req li.done{border-left-color:var(--good,#2e7d32);opacity:.7}.rl-req li>div:first-child{display:flex;flex-direction:column;gap:2px}'+
'.rl-res{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:4px}.rl-res button{width:100%;text-align:left;background:var(--surface-2);color:var(--ink);border:1px solid var(--line);border-radius:3px;padding:8px 10px;font:inherit;font-size:.88rem;cursor:pointer;display:flex;gap:6px;flex-wrap:wrap;align-items:baseline}'+
'.rl-save{position:static;z-index:20;display:flex;gap:10px;align-items:center;flex-wrap:wrap;background:var(--surface);border:1px solid var(--line);border-top:3px solid var(--line);padding:10px 12px;margin-top:16px;box-shadow:0 -4px 12px rgba(0,0,0,.06)}.rl-save.on{position:sticky;bottom:0;border-top-color:var(--kgold,#cb9c3a)}.rl-save .note{flex:1 1 240px}'+
'@media (max-width:760px){.rl-rule,.rl-ch,.rl-req li{flex-direction:column}.rl-act{justify-content:flex-start}.rl-grid{grid-template-columns:1fr}.rl-save{padding-bottom:calc(10px + env(safe-area-inset-bottom,0px))}}';
document.head.appendChild(s);})();

window.KIFRULE={ver:VER,content:content,init:init,adminHtml:adminHtml,bindAdmin:bindAdmin,aiText:aiText,areas:function(){return AREAS.map(function(a){return {id:a.id,name:a.name};});},
  dirty:function(){return dcount();},count:function(){return (SAVED.req||[]).filter(function(r){return !r.done;}).length;}};
})();
