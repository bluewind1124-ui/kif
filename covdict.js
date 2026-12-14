/* 한보금on 「담보 사전」 v1.3 (2026-12-14)
   - v1.3 묶음 담보(2026-12-14 사용자 규칙): 한 담보에 진단·수술·입원·통원·치료 등 여러 보장이 묶여 있으면 나눠서 「담보명 ▸ 수술」처럼 표시. split(name,ins,ar)
   - 보험사마다 같은 보장을 다른 이름으로 부르므로, 담보 이름 ↔ 보장 영역·보장하는 치료(수술·중환자실·항암방사선·항암약물·표적·면역 등)를
     관리자가 표로 정리해 두는 곳. 저장하면 비공개 저장소(kif-data) content.json 의 covdict 에 올라간다.
   - 관리자: ① 대응표 엑셀 올리기  ② 약관·상품요약서를 AI로 읽어 초안 만들기  ③ 직접 한 줄씩 쓰기·고치기
   - FC: AI보장분석이 담보를 읽을 때 사전을 먼저 찾아 보장 영역을 정하고, 담보마다 「보장 치료」 꼬리표를 붙인다.
     사전에 없으면 담보 이름 글자로 짐작하고, 이름만으로 모르면 「확인 필요」로 표시한다.
   - 사전에는 「어떤 치료를 보장하는가」만 넣는다. 금액은 넣지 않는다(실제 가입 금액은 고객 자료에서만 읽음).
   window.KIFCOV = { content(c), find(name,ins), area(name,ins), tr(name,ins), steps(area), adminHtml(), bindAdmin(root), V, TR, ver() } */
(function(){
'use strict';
if(window.KIFCOV)return;
var V='v1.5 (2026-12-14)';
function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function uid(){return 'd'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);}
function today(){var d=new Date(),z=function(n){return (n<10?'0':'')+n;};return d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate());}
function clone(x){return JSON.parse(JSON.stringify(x));}

/* AI보장분석 기본형과 같은 보장 영역 이름 */
var AREAS=['사망·후유장해','암 진단비','암 주요치료비','항암 치료비','뇌·심장 진단비','순환계 주요치료비','수술비','암 수술비','뇌·심장 수술비','입원·격리실','간호·간병','장기요양·치매','실손의료비','납입면제','기타'];
/* 보장하는 치료 (꼬리표). [이름, 담보 이름에서 찾는 글자] */
var TR=[['수술',/수술/],['중환자실',/중환자실/],['항암방사선',/방사선/],['항암약물',/약물/],['표적항암',/표적/],['면역항암',/면역/],['호르몬',/호르몬/],['양성자',/양성자/],['중입자',/중입자/],['로봇수술',/다빈치|로봇/],['혈전용해',/혈전\s*용해/],['혈전제거',/혈전\s*제거/]];
var TRN=TR.map(function(t){return t[0];});
/* v1.3 묶음 구성: 치료 꼬리표 말고 한 담보에 함께 묶이는 보장 (사전 칸 parts) */
var PARTS=['진단','검사','입원','통원','재활','간병','생활비','통증완화','호스피스','특정치료','사망','후유장해'];
/* 나눠 보기 묶음: 치료 꼬리표는 큰 갈래로 모음 (로봇수술은 수술 안, 양성자·중입자는 항암방사선 안, 표적·면역·호르몬은 항암약물 안) */
var GRP_OF={'로봇수술':'수술','양성자':'항암방사선','중입자':'항암방사선','표적항암':'항암약물','면역항암':'항암약물','호르몬':'항암약물'};
var GRP_ORD=['진단','검사','수술','중환자실','항암방사선','항암약물','혈전용해','혈전제거','특정치료','입원','통원','재활','통증완화','호스피스','간병','생활비','사망','후유장해'];
/* 영역별로 점검하는 치료 단계 (화면의 「치료별 보장」 줄) */
var STEPS={'암 주요치료비':['수술','중환자실','항암방사선','항암약물'],'항암 치료비':['항암방사선','항암약물','표적항암','면역항암','호르몬','양성자','중입자'],'순환계 주요치료비':['수술','중환자실','혈전용해','혈전제거']};
var YN=['포함','제외','별도담보','확인필요'];
var GB=['급여','비급여','구분없음','확인필요'];

/* ---------- 자료 (content.json covdict) ---------- */
var D={rows:[],at:'',v:1};
var W=null,DIRTY=false;
function key(s){return String(s||'').replace(/[\s·・]/g,'').replace(/[（]/g,'(').replace(/[）]/g,')').replace(/[Ⅰ]/g,'I').replace(/[Ⅱ]/g,'II').replace(/[Ⅲ]/g,'III').replace(/[Ⅳ]/g,'IV').toLowerCase();}
function insKey(s){s=String(s||'');var k=s.replace(/\s|주식회사|\(주\)|㈜|보험|손해|손보|생명|화재|해상|라이프/g,'').replace(/^디비/,'db').toLowerCase();return k?k+(/생명|라이프/.test(s)?'#생명':''):'';}
function splitPj(a){var o=[];a.forEach(function(x){x=String(x).trim();if(/양성자.*중입자|중입자.*양성자/.test(x)){o.push('양성자','중입자');}else o.push(x);});return o;}
function normRow(r){r=r&&typeof r==='object'?r:{};var tr=splitPj(Array.isArray(r.tr)?r.tr:String(r.tr||'').split(/[,\/]/)).map(function(x){return String(x).trim();}).filter(function(x){return TRN.indexOf(x)>-1;});
  var chk=splitPj(Array.isArray(r.chk)?r.chk:[]).filter(function(x){return TRN.indexOf(x)>-1&&tr.indexOf(x)<0;});
  var parts=(Array.isArray(r.parts)?r.parts:String(r.parts||'').split(/[,\/·]/)).map(function(x){return String(x).trim();}).filter(function(x,i,a){return PARTS.indexOf(x)>-1&&a.indexOf(x)===i;});
  return {id:r.id||uid(),ins:String(r.ins||'').trim(),name:String(r.name||'').trim(),area:AREAS.indexOf(r.area)>-1?r.area:'',tr:tr,chk:chk,parts:parts,
    yu:YN.indexOf(r.yu)>-1?r.yu:'',meta:YN.indexOf(r.meta)>-1?r.meta:'',gb:GB.indexOf(r.gb)>-1?r.gb:'',pay:String(r.pay||'').trim(),lim:String(r.lim||'').trim(),src:String(r.src||'').trim(),note:String(r.note||'').trim(),at:r.at||today()};}
function norm(x){x=x&&typeof x==='object'?x:{};return {rows:(Array.isArray(x.rows)?x.rows:[]).map(normRow).filter(function(r){return r.name;}),at:x.at||'',v:1};}
function content(c){D=norm(c&&c.covdict);if(!DIRTY)W=null;IDX=null;}
function cur(){if(!W)W=clone(D);return W;}
function ver(){return (D.at||'')+'#'+D.rows.length;}

/* ---------- 찾기 ---------- */
var IDX=null,BIDX=null,CIDX=null;
/* 가입설계서마다 붙는 일반 조건 괄호(연간1회한·유사암제외·10년지급대상·갱신형 등)를 뺀 이름 — 사전과 이름이 조금 달라도 찾게 함. 치료 종류 괄호(수술시 등)는 남김 */
var GEN=/연간|회한|유사암|지급대상|갱신|감액|최초|무배당|무해지|이내|한도|세부보장별|간편|\d+년|\d+세|만기|보장형|기본형|일반형|고급형/;
function base(s){var k=key(s).replace(/\[[^\]]*\]/g,'');var prev;do{prev=k;k=k.replace(/\(([^()]*)\)/g,function(m,x){return GEN.test(x)?'':m;});}while(k!==prev);return k.replace(/^\(무\)|^무배당/,'');}
/* 괄호를 모두 빼되, 치료 종류가 적힌 괄호(수술시·약물 등)는 남긴다 — 세부 담보가 묶음 전체 줄로 잘못 찾아지지 않게 */
function core(s){return base(s).replace(/\(([^()]*)\)/g,function(m,x){return /수술|약물|방사선|중환자|호르몬|표적|면역|혈전|다빈치|로봇|양성자|중입자|입원|통원|진단|검사/.test(x)?m:'';}).replace(/^\(무\)/,'');}
function index(){if(IDX)return IDX;IDX={};BIDX={};CIDX={};D.rows.forEach(function(r){var k=key(r.name);(IDX[k]=IDX[k]||[]).push(r);var b=base(r.name);(BIDX[b]=BIDX[b]||[]).push(r);var c=core(r.name);if(c)(CIDX[c]=CIDX[c]||[]).push(r);});return IDX;}
/* 사전에서 담보 찾기: 이름이 같은 줄 중 보험사가 같은 줄 → 보험사 칸이 빈 줄 → 아무 줄 */
function find(name,ins,ar){var L=look(name);
  /* 「주요치료비Ⅱ(중환자실입원시)」처럼 병 이름이 빠진 이름은 정해진 보장 영역(묶음 제목)으로 앞말을 붙여 한 번 더 찾는다 */
  if((!L||!L.length)&&/^\s*주요치료/.test(String(name||''))){var pre=ar==='암 주요치료비'?['암']:ar==='순환계 주요치료비'?['순환계질환','순환계질환(3-5종)']:[];for(var i=0;i<pre.length&&(!L||!L.length);i++)L=look(pre[i]+String(name).trim());}
  var ik=insKey(ins);
  function pick(L){if(!L||!L.length)return null;
    if(ik){var a=L.filter(function(r){return sameIns(insKey(r.ins),ik);})[0];if(a)return a;}
    /* 보험사가 다르면 이름이 같아도 보장 내용이 다를 수 있어 쓰지 않는다(보험사를 모를 때만 다른 회사 줄을 씀) */
    return L.filter(function(r){return !r.ins;})[0]||(ik?null:L[0]);}
  var r=pick(L);if(r)return r;
  /* v1.3 면밀히 찾기: 괄호를 모두 뺀 이름이 같고, 그 회사(또는 모든 회사 공통) 사전에 그런 담보가 하나뿐이면 같은 담보로 본다.
     v1.5: 이름이 같은 줄이 다른 회사 것뿐일 때도 이 단계로 공통 줄을 찾고, 후보가 여럿이어도 보장 영역·치료가 모두 같으면 그 줄을 씀 */
  index();var C=(CIDX[core(name)]||[]).filter(function(r){return !r.ins||!ik||sameIns(insKey(r.ins),ik);});
  if(C.length>1){var same=C.filter(function(r){return sameIns(insKey(r.ins),ik);});if(same.length===1)C=same;}
  if(C.length>1){var sg=function(r){return r.area+'|'+r.tr.join(',')+'|'+(r.parts||[]).join(',');};if(C.every(function(r){return sg(r)===sg(C[0]);}))C=[C[0]];}
  return C.length===1?C[0]:null;}
function sameIns(a,b){if(!a||!b)return false;var x=a.split('#'),y=b.split('#');return (x[1]||'')===(y[1]||'')&&(x[0]===y[0]||x[0].indexOf(y[0])>-1||y[0].indexOf(x[0])>-1);}
function look(name){var L=index()[key(name)];if(!L||!L.length)L=BIDX[base(name)];return L;}
function area(name,ins){var r=find(name,ins);return r&&r.area||'';}
/* v1.5 「확인 필요」 = 치료 확인이 남은 줄, 또는 치료비 영역(암·항암·순환계)인데 보장 치료가 비어 있는 줄. 진단비·입원비·운전자 등 치료 구분이 없는 담보는 넣지 않음 */
function needChk(r){return !!(r.chk.length||(!r.tr.length&&/^(암 주요치료비|항암 치료비|순환계 주요치료비)$/.test(r.area)));}
/* 담보가 보장하는 치료: 사전 → 이름 글자 → 모름(확인 필요) */
function tr(name,ins,ar){var r=find(name,ins,ar);
  /* 사전에 있는 담보는 사전 그대로 (치료 칸이 비어 있으면 치료 보장 없음 — 이름 글자로 짐작하지 않음) */
  if(r)return {tr:r.tr.slice(),chk:r.chk.slice(),src:'사전',row:r};
  var t=String(name||''),g=[];TR.forEach(function(x){if(x[1].test(t))g.push(x[0]);});
  /* 「항암방사선약물치료비」처럼 둘 다 적힌 것은 둘 다. 「다빈치로봇수술」은 수술+로봇 */
  if(g.indexOf('로봇수술')>-1&&g.indexOf('수술')<0)g.push('수술');
  if(g.length)return {tr:g,chk:[],src:'이름',row:r};
  return {tr:[],chk:[],src:'',row:r,unknown:/치료비/.test(t)};}
function steps(a){return STEPS[a]||null;}
/* v1.3 묶음 담보 나눠 보기: 사전(parts + 치료) → 없으면 담보 이름 글자로 짐작(확인 필요).
   돌려줌 {groups:[{g:'수술',sub:['로봇수술'],q}], bundle: 큰 갈래 2개 이상, src:'사전'|'이름', row, labels:['담보명 ▸ 수술', …]} */
function partsFromName(t){t=String(t||'').replace(/중환자실\s*입원/g,'중환자실').replace(/진단\s*(후|시|확정\s*시)/g,'');var g=[];
  [['진단',/진단/],['입원',/입원/],['통원',/통원/],['간병',/간병/],['생활비',/생활비|생활자금/],['사망',/사망/],['후유장해',/후유장해/]].forEach(function(x){if(x[1].test(t))g.push(x[0]);});return g;}
function split(name,ins,ar){var r=find(name,ins,ar),t=tr(name,ins,ar),P=r&&r.parts&&r.parts.length?r.parts.slice():(r?[]:partsFromName(name)),G={},chk={};
  P.forEach(function(p){G[p]=G[p]||[];});
  t.tr.forEach(function(x){var g=GRP_OF[x]||x;G[g]=G[g]||[];if(g!==x)G[g].push(x);});
  t.chk.forEach(function(x){var g=GRP_OF[x]||x;if(!G[g]){G[g]=[];chk[g]=1;}});
  var groups=GRP_ORD.filter(function(g){return G[g];}).map(function(g){return {g:g,sub:G[g],q:!!chk[g]};});
  var nm=String(name||'').trim();
  return {groups:groups,bundle:groups.length>=2,src:r?'사전':'이름',row:r,labels:groups.map(function(x){return nm+' ▸ '+x.g+(x.sub.length?'('+x.sub.join('·')+' 포함)':'')+(x.q?' ?':'');})};}

/* ---------- 엑셀 대응표 읽기 ---------- */
var HEAD={parts:/묶음/,ins:/보험사|회사/,name:/담보명|담보 ?이름|특약명/,area:/분류|영역/,yu:/유사암/,meta:/전이|재발/,gb:/급여/,pay:/지급 ?방식|지급주기/,lim:/한도/,src:/근거|출처/,note:/비고|메모/};
function yes(v){v=String(v==null?'':v).trim();return /^(○|o|O|●|◯|y|Y|yes|예|보장|✓|✔|v|V|1)$/.test(v);}
function isChk(v){return /확인/.test(String(v||''));}
function readSheet(rows){
  /* 머리글 줄 = 짧은 「담보명」 칸 + 치료 칸(수술·항암약물 등)이 하나 이상 있는 줄 (설명 시트·다른 표는 건너뜀) */
  var trH=function(c){c=String(c||'').replace(/\s/g,'');return TRN.some(function(t){return c===t.replace(/\s/g,'');})||/^(양성자|중입자)/.test(c);};
  var hi=-1;for(var i=0;i<Math.min(rows.length,15);i++){if(rows[i].some(function(c){c=String(c||'');return c.length<=20&&HEAD.name.test(c);})&&rows[i].some(trH)){hi=i;break;}}
  if(hi<0)return {rows:[],why:'머리글에 「담보명」과 치료 칸(수술·항암약물 등)이 있는 표를 찾지 못했습니다.'};
  var H=rows[hi].map(function(c){return String(c||'').replace(/\s/g,'');}),col={},tcol={};
  H.forEach(function(h,j){Object.keys(HEAD).forEach(function(k){if(col[k]===undefined&&HEAD[k].test(h))col[k]=j;});
    TRN.forEach(function(t){var tk=t.replace(/\s|·/g,'');if(tcol[t]===undefined&&(h===tk||h===t.replace(/\s/g,'')||((t==='양성자'||t==='중입자')&&/양성자/.test(h)&&/중입자/.test(h))))tcol[t]=j;});});
  var out=[];
  rows.slice(hi+1).forEach(function(R){var nm=String(R[col.name]==null?'':R[col.name]).trim();if(!nm||/^\(.*(설계서|그대로|담보명).*\)$/.test(nm))return;
    var o={ins:col.ins!==undefined?String(R[col.ins]||'').trim():'',name:nm,tr:[],chk:[]};if(/^\(.*\)$/.test(o.ins))o.ins='';
    if(col.area!==undefined){var a=String(R[col.area]||'').trim(),hit=AREAS.filter(function(x){return x===a||x.replace(/[·\s]/g,'')===a.replace(/[·\s]/g,'');})[0];o.area=hit||'';}
    TRN.forEach(function(t){var j=tcol[t];if(j===undefined)return;if(yes(R[j]))o.tr.push(t);else if(isChk(R[j]))o.chk.push(t);});
    ['yu','meta'].forEach(function(k){if(col[k]!==undefined){var v=String(R[col[k]]||'').trim();o[k]=YN.filter(function(y){return v.replace(/\s/g,'')===y;})[0]||(/포함|○/.test(v)?'포함':/제외/.test(v)?'제외':isChk(v)?'확인필요':'');}});
    if(col.gb!==undefined){var g=String(R[col.gb]||'').trim();o.gb=GB.filter(function(y){return g.replace(/\s/g,'')===y;})[0]||(/비급여/.test(g)?'비급여':/급여/.test(g)?'급여':isChk(g)?'확인필요':'');}
    ['pay','lim','src','note','parts'].forEach(function(k){if(col[k]!==undefined)o[k]=String(R[col[k]]==null?'':R[col[k]]).trim();});
    out.push(normRow(o));});
  return {rows:out,why:out.length?'':'담보명이 적힌 줄이 없습니다.'};
}
async function readXlsx(file){
  if(!window.XLSX)throw new Error('엑셀 읽기 도구를 불러오지 못했습니다. 새로고침해 주세요.');
  var buf=await file.arrayBuffer(),wb=XLSX.read(new Uint8Array(buf),{type:'array'}),all=[],why='';
  wb.SheetNames.forEach(function(sn){var rows=XLSX.utils.sheet_to_json(wb.Sheets[sn],{header:1,defval:'',raw:false});var r=readSheet(rows);if(r.rows.length)all=all.concat(r.rows);else if(!why)why=r.why;});
  return {rows:all,why:all.length?'':why||'읽을 줄이 없습니다.'};
}
var XH=['보험사','담보명(설계서 그대로)','분류'].concat(TRN).concat(['묶음 구성(진단·입원·통원 등)','유사암 포함','전이·재발암 포함','급여/비급여','지급 방식','1회 지급 한도','근거(문서·쪽)','비고']);
function download(){
  if(!window.XLSX){alert('엑셀 도구를 불러오지 못했습니다. 새로고침해 주세요.');return;}
  var X=cur(),aoa=[XH].concat(X.rows.map(function(r){return [r.ins,r.name,r.area].concat(TRN.map(function(t){return r.tr.indexOf(t)>-1?'○':r.chk.indexOf(t)>-1?'확인필요':'';})).concat([(r.parts||[]).join(','),r.yu,r.meta,r.gb,r.pay,r.lim,r.src,r.note]);}));
  if(!X.rows.length)aoa.push(['DB손해보험','암주요치료비Ⅱ(수술시)(유사암제외)(연간1회한)','암 주요치료비'].concat(TRN.map(function(t){return t==='수술'?'○':'';})).concat(['','제외','','','연간1회(매년)','','가입설계서','(보기 줄 — 지우고 쓰세요)']));
  var ws=XLSX.utils.aoa_to_sheet(aoa);ws['!cols']=XH.map(function(h,i){return {wch:i===1?40:i===2?14:i<3+TRN.length?8:14};});
  var wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'대응표');XLSX.writeFile(wb,'담보사전_대응표_'+today()+'.xlsx');
}

/* ---------- 관리자 화면 ---------- */
var UI={q:'',f:'all',edit:'',draft:[],why:'',raw:'',msg:'',busy:false,files:[],test:'',testIns:''};
function isAdmin(){return !!(window.KIFPUB&&KIFPUB.admin&&KIFPUB.admin());}
function aiOk(){return !!(window.KIFAI&&KIFAI.chosen&&KIFAI.chosen()&&KIFAI.cfg().mode==='ai');}
var CSS='.cvd .cvd-t{width:100%;border-collapse:collapse;font-size:.84rem}.cvd .cvd-t th,.cvd .cvd-t td{border:1px solid var(--line);padding:4px 6px;vertical-align:middle;white-space:normal}.cvd .cvd-t th{background:var(--navy,#1f2a44);color:#fff;font-weight:600}'+
'.cvd .cvd-t td.c{text-align:center}.cvd .cvd-t td.a{white-space:nowrap}.cvd .cvd-res div{margin:3px 0}.cvd .tg2{display:inline-block;border-radius:10px;padding:1px 8px;margin:1px 2px;font-size:.78rem;background:#e8eef9;color:#1f2a44;border:1px solid #c7d3ea}.cvd .tg2.q{background:#fff6e0;border-color:#e8c36a;color:#7a5600}'+
'.cvd .cvd-how{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;margin-top:8px}.cvd .cvd-how div{border:1px solid var(--line);border-radius:8px;padding:10px;background:var(--surface)}.cvd .cvd-how b{display:block;margin-bottom:4px}'+
'.cvd .cvd-f{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px}.cvd .cvd-f label{display:flex;flex-direction:column;gap:3px;font-size:.84rem;font-weight:600}.cvd .cvd-f .wide{grid-column:1/-1}'+
'.cvd .chk{display:flex;flex-wrap:wrap;gap:6px}.cvd .chk label{display:inline-flex;flex-direction:row;align-items:center;gap:4px;font-weight:500;border:1px solid var(--line);border-radius:14px;padding:3px 10px;background:var(--surface);cursor:pointer;font-size:.84rem}.cvd .chk input{margin:0}'+
'.cvd .chk label:has(input:checked){background:var(--navy,#1f2a44);color:#fff;border-color:var(--navy,#1f2a44)}.cvd .wrap{overflow-x:auto}.cvd .ver{font-size:.75rem;color:var(--muted,#888);text-align:right;margin-top:12px}'+
'.cvd .cvd-res{border:1px solid var(--line);border-radius:8px;padding:10px;margin-top:8px;background:var(--surface)}@media(max-width:640px){.cvd .cvd-t{font-size:.78rem}.cvd .hidem{display:none}}';
function addCss(){if(document.getElementById('kifCovCss'))return;var s=document.createElement('style');s.id='kifCovCss';s.textContent=CSS;document.head.appendChild(s);}
function trTags(r){return (r.parts||[]).map(function(t){return '<span class="tg2" style="background:#f6efd9;border-color:#d9c27a">'+esc(t)+'</span>';}).join('')+r.tr.map(function(t){return '<span class="tg2">'+esc(t)+'</span>';}).join('')+r.chk.map(function(t){return '<span class="tg2 q">'+esc(t)+'?</span>';}).join('')||'<span class="note">—</span>';}
function sel(k,list,v){return '<select class="in" data-k="'+k+'"><option value="">—</option>'+list.map(function(x){return '<option'+(x===v?' selected':'')+'>'+esc(x)+'</option>';}).join('')+'</select>';}
function form(r,pre){r=r||{tr:[],chk:[]};
  return '<div class="cvd-f" data-form="'+pre+'">'+
    '<label>보험사<input class="in" data-k="ins" value="'+esc(r.ins||'')+'" placeholder="비우면 모든 회사"></label>'+
    '<label class="wide">담보명 (가입설계서에 적힌 그대로)<input class="in" data-k="name" value="'+esc(r.name||'')+'" placeholder="예: 암주요치료비Ⅱ(수술시)(유사암제외)(연간1회한)"></label>'+
    '<label>보장 영역'+sel('area',AREAS,r.area)+'</label>'+
    '<div class="wide"><span class="note">보장하는 치료 — 한 번 누르면 ○(보장), 「확인 필요」는 아래 줄에서</span><div class="chk">'+TRN.map(function(t){return '<label><input type="checkbox" name="'+pre+'_t" value="'+esc(t)+'"'+(r.tr.indexOf(t)>-1?' checked':'')+'>'+esc(t)+'</label>';}).join('')+'</div>'+
      '<div class="chk" style="margin-top:4px">'+TRN.map(function(t){return '<label><input type="checkbox" name="'+pre+'_q" value="'+esc(t)+'"'+(r.chk.indexOf(t)>-1?' checked':'')+'>'+esc(t)+' 확인 필요</label>';}).join('')+'</div></div>'+
    '<div class="wide"><span class="note">묶음 구성 — 이 담보 하나에 함께 묶인 보장(진단·입원·통원 등). 치료(수술 등)는 위에서 고릅니다</span><div class="chk">'+PARTS.map(function(t){return '<label><input type="checkbox" name="'+pre+'_p" value="'+esc(t)+'"'+((r.parts||[]).indexOf(t)>-1?' checked':'')+'>'+esc(t)+'</label>';}).join('')+'</div></div>'+
    '<label>유사암 포함'+sel('yu',YN,r.yu)+'</label><label>전이·재발암 포함'+sel('meta',YN,r.meta)+'</label><label>급여/비급여'+sel('gb',GB,r.gb)+'</label>'+
    '<label>지급 방식<input class="in" data-k="pay" value="'+esc(r.pay||'')+'" placeholder="연간1회 / 최초1회 / 10년"></label><label>1회 지급 한도<input class="in" data-k="lim" value="'+esc(r.lim||'')+'"></label>'+
    '<label>근거 (문서·쪽)<input class="in" data-k="src" value="'+esc(r.src||'')+'" placeholder="예: DB 상품요약서 12쪽"></label><label class="wide">비고<input class="in" data-k="note" value="'+esc(r.note||'')+'"></label>'+
  '</div>';}
function readForm(root,pre,base){var f=root.querySelector('[data-form="'+pre+'"]');if(!f)return null;var o=Object.assign({},base||{});
  Array.prototype.forEach.call(f.querySelectorAll('[data-k]'),function(e){o[e.getAttribute('data-k')]=e.value.trim();});
  o.tr=Array.prototype.map.call(f.querySelectorAll('input[name="'+pre+'_t"]:checked'),function(e){return e.value;});
  o.chk=Array.prototype.map.call(f.querySelectorAll('input[name="'+pre+'_q"]:checked'),function(e){return e.value;});
  o.parts=Array.prototype.map.call(f.querySelectorAll('input[name="'+pre+'_p"]:checked'),function(e){return e.value;});o.at=today();return normRow(o);}
function upsert(X,r){var j=-1;X.rows.forEach(function(x,k){if(key(x.name)===key(r.name)&&insKey(x.ins)===insKey(r.ins))j=k;});if(j>-1){r.id=X.rows[j].id;X.rows[j]=r;return 'upd';}X.rows.push(r);return 'add';}
function testHtml(){if(!UI.test)return '';var keep=D,keepI=IDX;D=cur();IDX=null;
  try{var r=find(UI.test,UI.testIns),t=tr(UI.test,UI.testIns),a=r&&r.area||(window.KIFCOV_classify?KIFCOV_classify(UI.test):'');
    return '<div class="cvd-res"><div><b>'+esc(UI.test)+'</b>'+(UI.testIns?' <span class="note">('+esc(UI.testIns)+')</span>':'')+'</div><div>보장 영역: <b>'+esc(a||'—')+'</b> <span class="note">'+(r&&r.area?'· 사전에서 찾음':'· 사전에 없음 → 이름 글자로 짐작')+'</span></div><div>보장 치료: '+
      (t.tr.length||t.chk.length?trTags({tr:t.tr,chk:t.chk}):'<span class="tg2 q">확인 필요</span>')+' <span class="note">'+(t.src==='사전'?'· 사전':t.src==='이름'?'· 담보 이름 글자로 짐작':'· 이름만으로는 알 수 없음 — 사전에 넣어 주세요')+'</span></div>'+
      (function(){var sp=split(UI.test,UI.testIns,a);return sp.bundle?'<div>묶음 담보 — 나눠 보기: '+sp.labels.map(function(l){return '<span class="tg2">'+esc(l)+'</span>';}).join('')+(sp.src==='이름'?' <span class="note">· 이름으로 짐작(확인 필요)</span>':'')+'</div>':'';})()+
      (r?'<div class="note">유사암 '+esc(r.yu||'—')+' · 전이·재발 '+esc(r.meta||'—')+' · '+esc(r.gb||'')+' '+esc(r.pay||'')+(r.src?' · 근거 '+esc(r.src):'')+'</div>':'')+'</div>';}
  finally{D=keep;IDX=keepI;}}
function adminHtml(){
  addCss();
  if(!isAdmin())return '<div class="ph"><div class="kicker">관리자</div><h1>접근 권한 없음</h1><p>관리자 계정으로 로그인해야 볼 수 있습니다.</p></div>';
  var X=cur(),q=key(UI.q);
  var h='<div class="cvd"><div class="ph"><div class="kicker">관리자</div><h1>담보 사전</h1><p>보험사마다 다른 담보 이름을 <b>보장 영역</b>과 <b>보장하는 치료</b>(수술·중환자실·항암방사선·항암약물·표적·면역 등)로 정리해 두는 곳입니다. 저장하면 모든 FC의 AI보장분석이 담보를 읽을 때 이 사전을 먼저 찾아 구분합니다.</p></div>';
  h+='<div class="panel"><div class="row" style="gap:10px;flex-wrap:wrap"><b>저장 상태</b><span class="note" id="cvdMsg" role="status" style="flex:1 1 240px">'+(UI.msg||(DIRTY?'<b>저장하지 않은 변경이 있습니다.</b> 「저장」을 눌러야 모든 FC에게 반영됩니다.':'사전 '+X.rows.length+'줄'+(D.at?' · 마지막 저장 '+esc(D.at):'')))+'</span>'+
    '<button class="btn" type="button" data-cvd="save"'+(UI.busy||!DIRTY?' disabled':'')+'>저장 (모든 FC에게 올리기)</button></div>'+
    '<div class="cvd-how"><div><b>① 대응표 엑셀 올리기</b>양식을 내려받아 한 줄에 담보 하나씩 채워 올립니다. 같은 보험사·같은 담보명은 덮어씁니다.</div><div><b>② 약관·상품요약서로 만들기</b>특약의 「보험금 지급사유」 쪽을 올리면 AI가 초안을 만듭니다. 확인 후 넣습니다.</div><div><b>③ FC 보장분석에 자동 적용</b>담보마다 보장 치료 꼬리표가 붙고, 암 주요치료비·항암 치료비는 「치료별 보장」 줄로 빠진 치료가 보입니다.</div></div>'+
    '<p class="note" style="margin-top:8px">사전에는 금액을 넣지 않습니다. 세일즈북·교육자료의 예시 금액은 고객 분석에 쓰지 않습니다.</p></div>';
  /* 1. 엑셀 */
  h+='<div class="panel"><h3>1. 대응표 엑셀 올리기</h3><div class="row" style="gap:8px;flex-wrap:wrap"><label class="btn" style="cursor:pointer">엑셀 파일 고르기<input type="file" id="cvdXls" accept=".xlsx,.xls,.csv" hidden></label><button class="btn ghost" type="button" data-cvd="dl">'+(X.rows.length?'지금 사전을 엑셀로 내려받기 (양식 겸용)':'빈 양식 내려받기')+'</button></div>'+
    '<p class="note">머리글에 「담보명」이 있는 줄을 찾아 읽습니다. 치료 칸은 ○이면 보장, 「확인필요」면 확인 필요로 넣습니다. 바탕 화면 AI제작물의 「암주요치료비_담보대응표.xlsx」도 그대로 올릴 수 있습니다.</p></div>';
  /* 2. AI */
  h+='<div class="panel"><h3>2. 약관·상품요약서로 초안 만들기 <span class="note">PDF·그림·워드·글</span></h3>'+
    '<div class="row" style="gap:8px;flex-wrap:wrap"><span class="note">'+(aiOk()?'✓ AI 연결됨':'⚠ AI가 연결되어 있지 않습니다')+'</span>'+(aiOk()?'':'<button class="btn sm ghost" type="button" data-kai-open>AI 연결하기</button>')+
    '<label class="btn ghost" style="cursor:pointer">자료 파일 고르기<input type="file" id="cvdDoc" multiple hidden accept=".pdf,.png,.jpg,.jpeg,.docx,.hwpx,.txt,.xlsx"></label>'+
    (UI.files.length?'<span class="note">고른 파일: '+UI.files.map(function(f){return '<b>'+esc(f.name)+'</b>';}).join(', ')+' <button class="btn sm ghost" type="button" data-cvd="clrf">비우기</button></span>':'')+
    '<button class="btn" type="button" data-cvd="ai"'+(UI.busy?' disabled':'')+'>'+(UI.busy?'AI가 읽는 중…':'AI로 담보 뽑기')+'</button></div>'+
    '<p class="note">약관 전체보다 해당 특약의 「보험금 지급사유」·「용어 정의」 쪽만 올리면 빠르고 정확합니다. 긴 약관은 약관 분석 메뉴에서 찾은 쪽을 붙여도 됩니다.</p><p class="note" id="cvdAiMsg" role="status">'+(UI.why?esc(UI.why):'')+'</p></div>';
  /* 3. 초안 */
  if(UI.draft.length){
    h+='<div class="panel"><h3>3. 넣기 전 확인 <span class="note">'+UI.draft.length+'줄 · 넣지 않을 줄은 체크를 끄세요</span></h3><div class="wrap"><table class="cvd-t"><thead><tr><th>넣기</th><th>보험사</th><th>담보명</th><th>영역</th><th>보장 치료</th><th class="hidem">유사암</th><th class="hidem">지급</th><th class="hidem">근거</th><th>상태</th></tr></thead><tbody>'+
      UI.draft.map(function(r,i){var ex=X.rows.some(function(x){return key(x.name)===key(r.name)&&insKey(x.ins)===insKey(r.ins);});
        return '<tr><td class="c"><input type="checkbox" data-dpick="'+i+'"'+(r._pick!==false?' checked':'')+'></td><td>'+esc(r.ins)+'</td><td>'+esc(r.name)+'</td><td class="a">'+esc(r.area||'—')+'</td><td>'+trTags(r)+'</td><td class="hidem">'+esc(r.yu)+'</td><td class="hidem">'+esc(r.pay)+'</td><td class="hidem">'+esc(r.src)+'</td><td>'+(ex?'<span class="note">덮어씀</span>':'새 줄')+'</td></tr>';}).join('')+
      '</tbody></table></div><div class="row" style="gap:8px;margin-top:8px;flex-wrap:wrap"><button class="btn" type="button" data-cvd="take">고른 줄 사전에 넣기</button><button class="btn ghost" type="button" data-cvd="drop">초안 버리기</button></div>'+
      (UI.raw?'<details style="margin-top:8px"><summary class="note">AI 답 원문 보기</summary><pre style="white-space:pre-wrap;font-size:.75rem;max-height:240px;overflow:auto">'+esc(UI.raw)+'</pre></details>':'')+'</div>';
  }
  /* 4. 시험 */
  h+='<div class="panel"><h3>4. 담보 이름 시험해 보기 <span class="note">저장 전 사전으로 결과를 보여 줍니다</span></h3><div class="row" style="gap:8px;flex-wrap:wrap"><input class="in" id="cvdTest" style="flex:2 1 260px" placeholder="담보명 (예: 하이클래스암주요치료비Ⅱ(연간1회한))" value="'+esc(UI.test)+'"><input class="in" id="cvdTestIns" style="flex:1 1 120px" placeholder="보험사 (선택)" value="'+esc(UI.testIns)+'"><button class="btn sm" type="button" data-cvd="test">확인</button></div>'+testHtml()+'</div>';
  /* 5. 목록 */
  var L=X.rows.filter(function(r){if(UI.f==='chk')return needChk(r);if(UI.f!=='all')return r.area===UI.f;return true;});
  var cnt={};X.rows.forEach(function(r){cnt[r.area||'—']=(cnt[r.area||'—']||0)+1;});
  h+='<div class="panel"><h3>5. 사전 목록 <span class="note">'+X.rows.length+'줄</span></h3><div class="row" style="gap:8px;flex-wrap:wrap"><input class="in" id="cvdQ" style="flex:1 1 220px" placeholder="담보명·보험사로 찾기" value="'+esc(UI.q)+'"><button class="btn sm ghost" type="button" data-cvd="new">＋ 한 줄 직접 쓰기</button></div>'+
    '<div class="nchips cm-tabs" style="margin-top:6px">'+[['all','전체',X.rows.length],['chk','확인 필요',X.rows.filter(needChk).length]].concat(AREAS.filter(function(a){return cnt[a];}).map(function(a){return [a,a,cnt[a]];})).map(function(t){return '<button type="button" class="tg'+(t[0]===UI.f?' on':'')+'" data-cvdf="'+esc(t[0])+'">'+esc(t[1])+' <span class="note">'+t[2]+'</span></button>';}).join('')+'</div>'+
    (UI.edit==='new'?'<div class="cvd-res">'+form(null,'n')+'<div class="row" style="gap:8px;margin-top:8px"><button class="btn sm" type="button" data-cvd="addnew">사전에 넣기</button><button class="btn sm ghost" type="button" data-cvd="cancel">취소</button></div></div>':'')+
    (L.length?'<div class="wrap" style="margin-top:8px"><table class="cvd-t"><thead><tr><th>보험사</th><th>담보명</th><th>영역</th><th>보장 치료</th><th class="hidem">유사암</th><th class="hidem">전이·재발</th><th class="hidem">지급</th><th class="hidem">근거</th><th style="width:120px"></th></tr></thead><tbody>'+
      L.slice(0,300).map(function(r){var i=X.rows.indexOf(r);
        if(UI.edit===r.id)return '<tr><td colspan="9">'+form(r,'e')+'<div class="row" style="gap:8px;margin-top:8px"><button class="btn sm" type="button" data-cvd="upd" data-i="'+i+'">고친 내용 넣기</button><button class="btn sm ghost" type="button" data-cvd="cancel">취소</button></div></td></tr>';
        return '<tr data-s="'+esc(key(r.name+r.ins))+'"'+(q&&key(r.name+r.ins).indexOf(q)<0?' style="display:none"':'')+'><td>'+esc(r.ins||'(모든 회사)')+'</td><td>'+esc(r.name)+(r.note?'<br><span class="note">'+esc(r.note)+'</span>':'')+'</td><td class="a">'+esc(r.area||'—')+'</td><td>'+trTags(r)+'</td><td class="hidem">'+esc(r.yu)+'</td><td class="hidem">'+esc(r.meta)+'</td><td class="hidem">'+esc(r.pay)+'</td><td class="hidem">'+esc(r.src)+'</td><td><button class="btn sm ghost" type="button" data-cvd="edit" data-i="'+i+'">고치기</button> <button class="btn sm ghost" type="button" data-cvd="del" data-i="'+i+'">지우기</button></td></tr>';}).join('')+
      '</tbody></table></div>'+(L.length>300?'<p class="note">앞 300줄만 보입니다. 찾기 칸으로 좁혀 보세요.</p>':''):'<p class="note" style="margin-top:8px">'+(X.rows.length?'찾는 줄이 없습니다.':'아직 사전이 비어 있습니다. 1번에서 대응표 엑셀을 올리거나 2번에서 약관으로 만들어 보세요.')+'</p>')+'</div>';
  h+='<p class="ver">담보 사전 '+V+'</p></div>';
  return h;
}
function aiPrompt(){
  return '너는 보험 약관·상품요약서에서 담보(특약)별로 「어떤 치료를 보장하는지」를 표로 정리하는 도우미다. 아래 [자료]만 읽고 정리한다.\n'+
    '규칙:\n1) 자료에 있는 담보만 쓴다. 담보명은 자료에 적힌 그대로(띄어쓰기·괄호·Ⅱ 같은 기호 포함) 쓴다. 자료에 없는 담보·내용은 만들지 않는다.\n'+
    '2) area = 보장 영역. 다음 중에서만: '+AREAS.join(', ')+'.\n'+
    '3) tr = 보험금 지급사유에 적힌 치료 중 보장하는 것. 다음 이름 중에서만: '+TRN.join(', ')+'. 「항암약물치료」 정의에 표적·면역·호르몬이 포함된다고 약관에 적혀 있으면 그것도 넣는다.\n'+
    '4) chk = 자료만으로 보장 여부를 확실히 알 수 없는 치료(위 이름 중). 짐작해서 tr 에 넣지 말고 chk 에 넣는다.\n'+
    '4-1) parts = 이 담보 하나에 치료 말고 함께 묶인 보장. 다음 이름 중에서만: '+PARTS.join(', ')+'. 예: 「암 통합보장(진단·입원·통원)」 → ["진단","입원","통원"]. 없으면 [].\n'+
    '5) yu(유사암 포함)·meta(전이·재발암 포함) = "포함"·"제외"·"별도담보"·"확인필요" 중 하나. gb = "급여"·"비급여"·"구분없음"·"확인필요" 중 하나. pay = 지급 방식(예: 연간1회, 최초1회, 10년 한도). lim = 1회 지급 한도(자료에 있으면). src = 자료 이름과 쪽. note = 꼭 알아야 할 조건 한 줄.\n'+
    '6) 금액(가입금액·보험료)은 쓰지 않는다.\n'+
    '\n답은 설명 없이 JSON 하나로만: {"rows":[{"ins":"보험사","name":"담보명","area":"","tr":[""],"chk":[""],"parts":[""],"yu":"","meta":"","gb":"","pay":"","lim":"","src":"","note":""}],"why":"담보를 못 찾았으면 이유 한 줄"}';
}
async function runAi(root){
  var say=function(t){var m=root.querySelector('#cvdAiMsg');if(m)m.innerHTML=t;};
  if(!UI.files.length){say('먼저 약관·상품요약서 파일을 골라 주세요.');return;}
  if(!aiOk()){say('AI가 연결되어 있지 않습니다. 「AI 연결하기」로 먼저 연결해 주세요.');if(window.KIFAI&&KIFAI.open)KIFAI.open();return;}
  UI.busy=true;UI.why='';rerender(root);say('자료를 읽는 중…');
  try{
    var mat=await KIFAI.read(UI.files);say('AI가 담보별 보장 치료를 정리하는 중… (30초~2분)');
    var r=await KIFAI.ask(aiPrompt(),{text:mat.text,images:mat.images||[],scanned:mat.scanned||[],check:function(x){return x&&Array.isArray(x.rows);},want:'{"rows":[…]}',step:'담보 사전 — 약관에서 담보별 보장 치료 정리'});
    UI.raw=typeof r==='string'?r:JSON.stringify(r,null,1);
    UI.draft=(r.rows||[]).map(function(x){return normRow(x);}).filter(function(x){return x.name;});UI.files=[];
    UI.why=UI.draft.length?'✓ 담보 '+UI.draft.length+'줄을 찾았습니다. 아래 3번에서 확인해 주세요.':'⚠ 담보를 찾지 못했습니다'+(r.why?': '+r.why:'')+'. 특약의 「보험금 지급사유」 쪽이 들어 있는지 확인해 주세요.';
  }catch(e){UI.why='⚠ '+((window.KIFAI&&KIFAI.err)?KIFAI.err(e):(e&&e.message)||String(e));}
  UI.busy=false;rerender(root);
}
function touch(m){DIRTY=true;IDX=null;UI.msg=m||'';if(window.KSAVE&&KSAVE.pend)KSAVE.pend('cvd','담보 사전',save);}
async function save(){
  if(UI.busy)return false;var X=cur(),KS=window.KSAVE;
  if(!(window.KIFPUB&&KIFPUB.covdict)){UI.msg='⚠ 저장 기능을 불러오지 못했습니다. 새로고침해 주세요.';rerender();return false;}
  UI.busy=true;UI.msg='저장 중… 모든 FC에게 올리는 중입니다.';rerender();if(KS&&KS.start)KS.start('담보 사전');
  try{var data={v:1,at:new Date().toLocaleString('ko-KR'),rows:X.rows.map(function(r){var o=Object.assign({},r);delete o._pick;return o;})};
    var c2=await KIFPUB.covdict(data);DIRTY=false;D=norm(c2&&c2.covdict);W=null;IDX=null;
    UI.msg='✓ 저장 완료 ('+new Date().toLocaleTimeString('ko-KR')+') · 모든 FC 화면에는 1~2분 뒤 보입니다.';if(KS&&KS.done)KS.done('담보 사전',c2);if(KS&&KS.unpend)KS.unpend('cvd');
  }catch(e){UI.msg='⚠ 저장하지 못했습니다: '+esc(e&&e.message||String(e))+' · 바꾼 내용은 이 화면에 남아 있습니다. 다시 「저장」을 눌러 주세요.';if(KS&&KS.fail)KS.fail('담보 사전',e);UI.busy=false;rerender();return false;}
  UI.busy=false;rerender();return true;
}
var ROOT=null;
function rerender(root){root=root||ROOT;if(!root||!document.body.contains(root))return;var y=window.scrollY;root.innerHTML=adminHtml();window.scrollTo(0,y);}
function bindAdmin(root){
  if(!root)return;ROOT=root;if(root._cvdBound)return;root._cvdBound=true;
  root.addEventListener('click',function(e){
    var t=e.target.closest&&e.target.closest('[data-cvd],[data-cvdf]');if(!t||!root.contains(t))return;
    var f=t.getAttribute('data-cvdf');if(f){UI.f=f;rerender(root);return;}
    var a=t.getAttribute('data-cvd'),i=+t.getAttribute('data-i'),X=cur();
    if(a==='save'){save();return;}
    if(a==='dl'){download();return;}
    if(a==='ai'){runAi(root);return;}
    if(a==='clrf'){UI.files=[];rerender(root);return;}
    if(a==='test'){UI.test=(root.querySelector('#cvdTest')||{}).value.trim();UI.testIns=(root.querySelector('#cvdTestIns')||{}).value.trim();rerender(root);return;}
    if(a==='new'){UI.edit='new';rerender(root);var n=root.querySelector('[data-form="n"] [data-k="name"]');if(n)n.focus();return;}
    if(a==='cancel'){UI.edit='';rerender(root);return;}
    if(a==='addnew'){var nr=readForm(root,'n');if(!nr.name){UI.msg='담보명을 적어 주세요.';rerender(root);return;}var how=upsert(X,nr);UI.edit='';touch('✓ 「'+esc(nr.name)+'」을 '+(how==='upd'?'고쳤습니다':'넣었습니다')+'. 「저장」을 눌러야 모든 FC에게 반영됩니다.');rerender(root);return;}
    if(a==='edit'){UI.edit=X.rows[i].id;rerender(root);return;}
    if(a==='upd'){X.rows[i]=readForm(root,'e',X.rows[i]);UI.edit='';touch('✓ 고쳤습니다. 「저장」을 눌러야 반영됩니다.');rerender(root);return;}
    if(a==='del'){if(t.getAttribute('data-ok')!=='1'){t.setAttribute('data-ok','1');t.textContent='한 번 더 누르면 지웁니다';return;}var dn=X.rows[i].name;X.rows.splice(i,1);touch('「'+esc(dn)+'」을 지웠습니다.');rerender(root);return;}
    if(a==='take'){var nA=0,nU=0;UI.draft.forEach(function(r,j){var ck=root.querySelector('[data-dpick="'+j+'"]');if(ck&&!ck.checked)return;var o=Object.assign({},r);delete o._pick;if(upsert(X,o)==='upd')nU++;else nA++;});
      UI.draft=[];UI.raw='';UI.why='';touch('✓ 새 줄 '+nA+'개'+(nU?' · 덮어쓴 줄 '+nU+'개':'')+'를 사전에 넣었습니다. 「저장」을 눌러야 모든 FC에게 반영됩니다.');rerender(root);return;}
    if(a==='drop'){UI.draft=[];UI.raw='';UI.why='';rerender(root);return;}
  });
  root.addEventListener('change',async function(e){var t=e.target;
    if(t.id==='cvdXls'&&t.files&&t.files[0]){var f=t.files[0];t.value='';UI.why='';
      try{var r=await readXlsx(f);UI.draft=r.rows;UI.raw='';UI.why=r.rows.length?'✓ 「'+f.name+'」에서 '+r.rows.length+'줄을 읽었습니다. 아래에서 확인 후 넣어 주세요.':'⚠ 「'+f.name+'」에서 읽을 줄이 없습니다: '+r.why;}
      catch(err){UI.why='⚠ 엑셀을 읽지 못했습니다: '+(err&&err.message||err);}
      rerender(root);var m=root.querySelector('#cvdAiMsg');if(m)m.textContent=UI.why;var p=root.querySelector('[data-dpick]');if(p&&p.scrollIntoView)p.scrollIntoView({block:'center'});return;}
    if(t.id==='cvdDoc'&&t.files){Array.prototype.forEach.call(t.files,function(f){if(f.size>50*1048576)return;if(!UI.files.some(function(x){return x.name===f.name;}))UI.files.push(f);});t.value='';rerender(root);return;}
  });
  /* 찾기 칸: 한글 입력 중에 화면을 다시 그리지 않고 줄만 숨긴다 */
  root.addEventListener('input',function(e){var t=e.target;if(t.id!=='cvdQ')return;UI.q=t.value;var q=key(t.value);
    Array.prototype.forEach.call(root.querySelectorAll('tr[data-s]'),function(tr){tr.style.display=!q||tr.getAttribute('data-s').indexOf(q)>-1?'':'none';});});
}

window.KIFCOV={content:content,find:find,area:area,tr:tr,steps:steps,split:split,PARTS:PARTS,adminHtml:adminHtml,bindAdmin:bindAdmin,V:V,TR:TRN,ver:ver,count:function(){return D.rows.length;},_readSheet:readSheet};
})();
