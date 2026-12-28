/* 한보금on 「스크립트 자료실」 v1.0 (2026-11-30)
   - 관리자: 상품설명서·약관 요약·회사 공식 화법·근거 자료(통계·기사)·금지 화법을 올리면
     등록된 AI(window.KIFAI)가 근거 블록 틀(핵심 한 줄 · 근거 숫자 · FC 말하기 · 주의할 점 · 출처)로 정리한다.
     관리자가 확인·수정한 뒤 「자료실에 넣기」 → 「저장」하면 비공개 저장소(kif-data) content.json 의 scriptlib 에 올라간다.
   - 블록마다 꼬리표: 붙는 담보(보장 영역) · 붙는 판정(공백·부족·충분) · 상담 차수(1차·2차) · 분석 관점(옵션).
   - FC: AI보장분석 기본형 ⑤·⑨ 출력 화면의 「🗣 설명 스크립트」 탭에서, 고객 분석 결과(담보별 판정)에 맞는 블록이 자동으로 붙는다.
   - 같은 제목의 블록을 다시 넣으면 덮어쓴다(새로 쌓지 않음).
   window.KIFSCR = { content(c), adminHtml(), bindAdmin(root), match(area,tag,stage,opts), script(ctx), tag(label), V } */
(function(){
'use strict';
if(window.KIFSCR)return;
var V='v1.0 (2026-11-30)';
function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function uid(){return 's'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);}
function today(){var d=new Date(),z=function(n){return (n<10?'0':'')+n;};return d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate());}
function clone(x){return JSON.parse(JSON.stringify(x));}
function man(v){return Math.round(+v||0).toLocaleString('ko-KR')+'만원';}

/* AI보장분석 기본형과 같은 보장 영역 이름(기타 제외) + 어디에나 붙는 「공통」 */
var AREAS=['사망·후유장해','암 진단비','암 주요치료비','항암 치료비','뇌·심장 진단비','순환계 주요치료비','수술비','입원·격리실','간호·간병','장기요양·치매','실손의료비','납입면제'];
var TAGS=['공백','부족','충분'];
var KINDS=['근거 자료','상품설명서','약관 요약','회사 공식 화법','금지 화법'];
var OPTS=[['o1','암 주요치료비'],['o2','순환계'],['o3','수술비'],['o4','실손 보완'],['o5','간호·간병'],['o6','장기요양'],['o7','가족 보장'],['o8','유병자·간편'],['o9','보험료 효율'],['o10','3대 진단비']];
/* 판정 이름(기본형 verdict) → 꼬리표 */
function tag(label){label=String(label||'');if(/없음|공백/.test(label))return '공백';if(/부족/.test(label))return '부족';return '충분';}

/* 자료실 기본 금지 화법 (관리자가 지우거나 고칠 수 있음) — 1차 상담 스크립트 샘플 v1.1 의 「이렇게 말하지 마세요」 */
var DEF_BANNED=[
  ['이 보험은 잘못 드셨어요.','그때 기준으로는 맞는 선택이었고, 지금은 치료 방식이 바뀌어서 보완이 필요해요.'],
  ['이거 해지하고 새로 드세요.','유지를 기본으로, 비어 있는 곳만 채우는 방법을 보여 드릴게요.'],
  ['암 걸리면 무조건 1억 넘게 들어요.','자료(출처)를 보면 치료 기간이 길어지는 경우가 많습니다.'],
  ['이 상품이 제일 좋아요.','고객님 상황에서는 이런 장단점이 있습니다.'],
  ['무조건 나옵니다 / 100% 보장됩니다.','약관에 정한 조건에 해당하면 지급됩니다. 조건은 약관에서 함께 확인해 드릴게요.']
];

/* ---------- 자료 (content.json scriptlib) ---------- */
var D={blocks:[],banned:[],files:[],at:''};
var W=null;          /* 관리자 화면에서 고치는 중인 사본 */
var DIRTY=false, ADD=[], DEL=[];   /* 저장할 원본 파일 / 지울 원본 파일 */
function norm(x){x=x&&typeof x==='object'?x:{};return {blocks:Array.isArray(x.blocks)?x.blocks:[],banned:Array.isArray(x.banned)?x.banned:DEF_BANNED.map(function(r){return {bad:r[0],good:r[1]};}),files:Array.isArray(x.files)?x.files:[],at:x.at||'',v:1};}
D=norm(null);
function content(c){D=norm(c&&c.scriptlib);if(!DIRTY)W=null;}
function cur(){if(!W)W=clone(D);return W;}

/* ---------- 고객 분석에 블록 붙이기 ---------- */
function bOn(b){return b&&b.on!==false&&b.kind!=='금지 화법';}
function stOk(b,stage){var s=String(b.stage||'all');return s==='all'||!stage||s===String(stage);}
function match(area,tg,stage,opts){
  return D.blocks.filter(function(b){
    if(!bOn(b)||!stOk(b,stage))return false;
    var A=b.areas||[];if(A.indexOf(area)<0)return false;
    var T=b.verdicts||[];if(T.length&&T.indexOf('all')<0&&T.indexOf(tg)<0)return false;
    return true;
  }).sort(function(a,b){return optHit(b,opts)-optHit(a,opts);});
}
function optHit(b,opts){return (b.opts||[]).some(function(o){return (opts||[]).indexOf(o)>-1;})?1:0;}
function common(stage,opts){return D.blocks.filter(function(b){if(!bOn(b)||!stOk(b,stage))return false;if((b.areas||[]).indexOf('공통')>-1)return true;return (b.opts||[]).some(function(o){return (opts||[]).indexOf(o)>-1;})&&!(b.areas||[]).length;});}
function old(d){if(!/^\d{4}-\d{2}-\d{2}$/.test(String(d||'')))return false;return (Date.now()-new Date(d).getTime())>365*864e5;}

/* 블록 한 개 (FC 스크립트·관리자 화면 공통 모양) */
function blockHtml(b,o){o=o||{};
  var nums=(b.nums||[]).filter(Boolean);
  return '<div class="scb'+(b.on===false?' off':'')+'">'+
    '<div class="scb-h"><span class="scb-k">'+esc(b.kind||'근거 자료')+'</span><b>'+esc(b.title||'(제목 없음)')+'</b>'+(old(b.srcDate)?'<span class="pill warn" title="출처 날짜가 1년이 지났습니다">다시 확인</span>':'')+(o.tags?tagLine(b):'')+'</div>'+
    (b.core?'<div class="scb-r"><span>핵심 한 줄</span><p><b>'+esc(b.core)+'</b></p></div>':'')+
    (nums.length?'<div class="scb-r"><span>근거 숫자</span><ul>'+nums.map(function(n){return '<li>'+esc(n)+'</li>';}).join('')+'</ul></div>':'')+
    (b.say?'<div class="scb-r say"><span>FC 말하기</span><p>「'+esc(b.say).replace(/\n/g,'<br>')+'」</p></div>':'')+
    (b.caution?'<div class="scb-r warn"><span>주의할 점</span><p>'+esc(b.caution)+'</p></div>':'')+
    (b.src||b.srcDate?'<div class="scb-r src"><span>출처·기준일</span><p>'+esc(b.src||'')+(b.srcDate?' · '+esc(b.srcDate):'')+'</p></div>':'')+
  '</div>';
}
function tagLine(b){
  var A=(b.areas||[]),T=(b.verdicts||[]),O=(b.opts||[]);
  return '<span class="scb-tags">'+(A.length?A.map(function(a){return '<i class="ta">'+esc(a)+'</i>';}).join(''):'<i class="tx">담보 미지정</i>')+
    (T.length&&T.indexOf('all')<0?T.map(function(t){return '<i class="tt t-'+esc(t)+'">'+esc(t)+'</i>';}).join(''):'<i class="tt">모든 판정</i>')+
    (b.stage&&b.stage!=='all'?'<i class="ts">'+esc(b.stage)+'차</i>':'')+
    O.map(function(x){var n=OPTS.filter(function(p){return p[0]===x;})[0];return '<i class="to">관점: '+esc(n?n[1]:x)+'</i>';}).join('')+'</span>';
}

/* ---------- FC 설명 스크립트 (기본형 ⑤·⑨ 「🗣 설명 스크립트」 탭) ----------
   ctx = {name, stage:1|2, title(관점 이름), focus:[영역], opts:[o1..], prem:{old,neu}, rows:[{area,old,neu,base,label}] } */
/* 받침에 따라 은/는 */
function ar(w){var c=String(w).charCodeAt(String(w).length-1);return '「'+w+'」'+((c>=0xAC00&&c<=0xD7A3&&(c-0xAC00)%28)?'은':'는');}
function say(r,stage){
  var t=tag(r.label),tot=(+r.old||0)+(+r.neu||0),b=+r.base||0;
  if(stage===2){
    if(r.neu&&t==='충분')return ar(r.area)+' 기존 '+man(r.old)+'에 이번에 '+man(r.neu)+'을 더해 '+man(tot)+'이 됩니다'+(b?'. 기준 '+man(b)+'을 채웠어요.':'.');
    if(r.neu)return ar(r.area)+' 기존 '+man(r.old)+'에 '+man(r.neu)+'을 더해 '+man(tot)+'입니다'+(b?'. 기준 '+man(b)+'까지는 '+man(b-tot)+'이 남아 있어, 다음에 더 보완할 수 있습니다.':'.');
    if(t==='공백')return ar(r.area)+' 이번 제안에도 들어 있지 않습니다. 필요하시면 따로 보여 드릴게요.';
    if(t==='부족')return ar(r.area)+' 그대로 '+man(r.old)+'으로 기준 '+man(b)+'보다 적습니다. 이번에는 우선순위가 높은 곳부터 채웠어요.';
    return ar(r.area)+' 지금 계약으로 충분해서 그대로 유지합니다.';
  }
  if(t==='공백')return ar(r.area)+' 지금 가입된 보장이 없습니다(0원)'+(b?'. 권장 기준은 '+man(b)+'이에요':'')+'. 이 일이 생기면 받으실 돈이 없다는 뜻이라, 2차 상담 때 채우는 방법을 보험료와 함께 보여 드릴게요.';
  if(t==='부족')return ar(r.area)+' 지금 '+man(r.old)+'으로, 기준 '+man(b)+'보다 '+man(b-r.old)+' 적습니다. 있긴 하지만 실제로 쓰기에는 얇은 편이에요.';
  if(!b)return ar(r.area)+' 가입되어 있어 잘 준비해 두셨습니다. 그대로 유지하시면 됩니다.';
  return ar(r.area)+' '+man(r.old)+'으로 기준 '+man(b)+'을 채우고 있어 잘 준비해 두셨습니다. 그대로 유지하시면 됩니다.';
}
function script(ctx){
  ctx=ctx||{};var stage=ctx.stage===2?2:1,opts=ctx.opts||[],focus=ctx.focus||[];
  var rk={'공백':0,'부족':1,'충분':2};
  var fm=ctx.fmt||null;
  var rows=(ctx.rows||[]).filter(function(r){return !(fm&&fm.brief)||focus.indexOf(r.area)>-1||tag(r.label)!=='충분';}).slice().sort(function(a,b){var fa=focus.indexOf(a.area)>-1?0:1,fb=focus.indexOf(b.area)>-1?0:1;return fa-fb||rk[tag(a.label)]-rk[tag(b.label)];});
  var nGap=rows.filter(function(r){return tag(r.label)==='공백';}),nLow=rows.filter(function(r){return tag(r.label)==='부족';}),nOk=rows.filter(function(r){return tag(r.label)==='충분';});
  var used={},cnt=0,srcs=[];
  function put(L){return L.filter(function(b){if(used[b.id])return false;used[b.id]=1;cnt++;if(b.src)srcs.push(b.src+(b.srcDate?' · '+b.srcDate:''));return true;}).map(function(b){return blockHtml(b);}).join('');}
  var h='<div class="scr-doc">';
  h+='<div class="scr-top"><div class="k">'+(stage===2?'2차 상담 · 보완 제안':'1차 상담 · 기존 계약 분석')+' 설명 스크립트</div><h2>'+esc(ctx.name||'고객')+'님 상담 대본</h2>'+
    '<p>분석 관점: <b>'+esc(ctx.title||'기본')+'</b> · 담보 '+rows.length+'개 영역 (공백 '+nGap.length+' · 부족 '+nLow.length+' · 충분 '+nOk.length+') · 자료실 블록 <b data-scrn>0</b>개 자동 연결</p>'+
    (fm?'<p class="m">출력물: <b>'+esc(fm.name)+'</b> ('+fm.pages.length+'장) · 장 순서: '+esc(fm.pages.join(' → '))+(fm.brief?' · <b>짧은 대본</b>: 담보별 설명은 선택 관점·공백·부족 영역만':'')+'</p>':'')+
    '<p class="m">숫자는 포털 분석표 값, 근거 블록은 관리자 「스크립트 자료실」에서 담보·판정 꼬리표가 맞는 것만 붙였습니다. 상담 전에 한 번 읽어 보세요.</p></div>';
  /* 0. 상담 전 확인 */
  h+=sec('0','상담 전 확인 (FC만 보는 부분)','',
    '<ul class="scr-l"><li>고객: <b>'+esc(ctx.name||'고객')+'</b>'+(ctx.prem?' · 월 보험료 '+(stage===2?'기존 '+fmtW(ctx.prem.old)+' → 제안 후 '+fmtW((+ctx.prem.old||0)+(+ctx.prem.neu||0)):fmtW(ctx.prem.old)):'')+'</li>'+
    '<li>먼저 짚을 곳: '+(focus.length?'<b class="fx">'+esc(focus.join(' · '))+'</b> (선택한 관점) · ':'')+(nGap.length?'<b class="r">'+esc(nGap.map(function(r){return r.area;}).join(' · '))+'</b> (공백)':'공백 없음')+'</li>'+
    '<li>오늘의 목표: '+(stage===2?'① 지난 상담 내용 다시 짚기 ② 무엇이 어떻게 채워지는지(Before/After) 이해 ③ 보험료 전·후 확인 후 결정':'① 지금 보험을 고객이 「이해」 ② 부족한 곳 1~2개에 「공감」 ③ 2차 상담 날짜 잡기 — 오늘은 상품을 팔지 않습니다')+'</li></ul>');
  /* 1. 인사 */
  h+=sec('1','인사 · 오늘 상담의 목적','약 1분',
    '<p class="say">'+(stage===2?'고객님, 지난번에 지금 보험을 함께 점검해 봤죠. 오늘은 그때 비어 있던 곳을 어떻게 채우면 좋을지, 보험료가 어떻게 달라지는지 같이 보겠습니다.':'고객님, 시간 내 주셔서 감사합니다. 오늘은 새 상품을 권해 드리는 자리가 아니라, 지금 갖고 계신 보험이 어떤 일에 얼마를 주는지 쉽게 정리해 드리는 시간이에요. 궁금한 건 언제든 끊고 물어보셔도 됩니다.')+'</p>');
  /* 2. 전체 요약 + 공통 블록 */
  var com=put(common(stage,opts));
  h+=sec('2','전체 요약 한 장','약 2분',
    '<p class="say">한 줄로 정리하면, '+(nOk.length?(function(w){var c=w.charCodeAt(w.length-1);return esc(w)+((c>=0xAC00&&c<=0xD7A3&&(c-0xAC00)%28)?'은':'는');})(nOk.slice(0,3).map(function(r){return r.area;}).join('·'))+' 잘 갖춰져 있고, ':'')+(nGap.length||nLow.length?esc(nGap.concat(nLow).slice(0,3).map(function(r){return r.area;}).join('·'))+' 쪽이 비어 있거나 얇습니다.':'큰 빈 곳은 없습니다.')+'</p>'+
    '<p class="tip">결론을 먼저 말하고 근거는 뒤에 붙입니다. 숫자는 한 번에 2개 이상 말하지 않습니다.</p>'+com);
  /* 3. 담보별 설명 */
  var body='';
  rows.forEach(function(r){var t=tag(r.label),L=match(r.area,t,stage,opts),seen=L.filter(function(x){return used[x.id];}),bl=put(L),fx=focus.indexOf(r.area)>-1;
    if(!bl&&seen.length)bl='<p class="tip">근거: 위 「'+esc(seen.map(function(x){return x.title.split(' — ')[0];}).join('」, 「'))+'」 블록을 같이 짚어 주세요.</p>';
    body+='<div class="scr-a'+(fx?' fx':'')+'"><div class="scr-ah"><b>'+esc(r.area)+'</b><span class="v v-'+t+'">'+esc(r.label)+'</span><span class="n">'+(stage===2&&r.neu?'기존 '+man(r.old)+' + 신규 '+man(r.neu):'현재 '+man(r.old))+(r.base?' · 기준 '+man(r.base):'')+'</span>'+(fx?'<span class="fxp">선택 관점</span>':'')+'</div>'+
      '<p class="say">'+esc(say(r,stage))+'</p>'+(bl||(t==='충분'?'':'<p class="none">이 담보·판정에 맞는 자료실 블록이 아직 없습니다. (관리자 › 스크립트 자료실에서 「'+esc(r.area)+' · '+t+'」 꼬리표로 추가하면 여기에 자동으로 붙습니다)</p>'))+'</div>';});
  h+=sec('3','담보별 설명','영역마다 1분 안팎 · 선택 관점 → 공백 → 부족 → 충분 순서',body||'<p class="none">분석된 담보가 없습니다.</p>');
  /* 4. 확인 질문·마무리 */
  h+=sec('4','고객 확인 질문 · 마무리','약 2분',
    (stage===2?'<ul class="scr-l"><li>오늘 보신 것 중 가장 마음이 놓이는 부분이 어디세요?</li><li>보험료 전·후 차이는 괜찮으신가요? 부담되면 금액을 조정한 안도 바로 보여 드릴게요.</li><li>청약 전에 건강 상태(최근 5년 검사·입원·수술)를 한 번 더 확인하겠습니다.</li></ul>'+
      '<p class="say">오늘 정리하면, 비어 있던 곳은 채우고 잘 되어 있던 보장은 그대로 살렸습니다. 결정은 충분히 생각하시고 알려 주세요.</p>':
      '<ul class="scr-l"><li>오늘 보신 것 중에 가장 마음에 걸리시는 부분이 어디세요?</li><li>최근 5년 안에 검사·입원·수술 받으신 적이 있으실까요? (보완 설계 범위가 달라집니다)</li><li>보험료는 지금보다 늘리지 않는 쪽을 원하세요, 꼭 필요한 곳이면 조금은 괜찮으세요?</li></ul>'+
      '<p class="say">다음에는 지금 보험은 최대한 살리면서, 비어 있는 곳만 채우는 방법을 보험료 전·후 비교와 함께 보여 드리겠습니다. 다음 주 화요일이나 목요일 중 언제가 편하세요?</p>'));
  /* 5. 금지 화법 */
  var B=D.banned.filter(function(x){return x&&x.bad;});
  h+=sec('5','이렇게 말하지 마세요 (준법·신뢰)','',
    '<table class="scr-t"><thead><tr><th>피할 말</th><th>바꿔 말하기</th></tr></thead><tbody>'+B.map(function(x){return '<tr><td>'+esc(x.bad)+'</td><td>'+esc(x.good||'')+'</td></tr>';}).join('')+'</tbody></table>'+
    '<p class="tip">기존 계약을 해지하고 새 계약을 권할 때는 기존·신규 계약의 중요사항을 비교해 안내해야 합니다(보험업법 제97조, 부당 승환 방지).</p>');
  if(srcs.length){var u={};srcs=srcs.filter(function(s){if(u[s])return false;u[s]=1;return true;});h+='<div class="scr-src"><b>이 대본에 쓰인 출처</b><ul>'+srcs.map(function(s){return '<li>'+esc(s)+'</li>';}).join('')+'</ul></div>';}
  h+='<p class="scr-ft">한보금ON · 설명 스크립트 (스크립트 자료실 '+V+')'+(D.at?' · 자료실 기준 '+esc(D.at):'')+'</p></div>';
  return {html:h.replace('<b data-scrn>0</b>','<b>'+cnt+'</b>'),n:cnt};
}
function fmtW(v){return Math.round(+v||0).toLocaleString('ko-KR')+'원';}
function sec(n,t,m,body){return '<section class="scr-s"><div class="scr-sh"><span class="no">'+n+'</span><h3>'+esc(t)+'</h3>'+(m?'<em>'+esc(m)+'</em>':'')+'</div>'+body+'</section>';}

/* ---------- 스타일 ---------- */
var CSS=
/* 블록 카드 — 종이처럼 흰 바탕 고정(어두운 화면에서도 읽히게) */
'.scb{background:#fff;color:#1d2433;border:1px solid #d7dce5;border-left:4px solid #b88a2e;border-radius:6px;padding:10px 12px;margin:8px 0;font-size:.92rem;line-height:1.55}'+
'.scb.off{opacity:.55}.scb-h{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-bottom:4px}.scb-h b{font-size:.98rem;color:#0f2240}'+
'.scb-k{font-size:.72rem;font-weight:700;color:#fff;background:#0f2240;border-radius:3px;padding:1px 6px}'+
'.scb-r{display:grid;grid-template-columns:86px 1fr;gap:8px;padding:4px 0;border-top:1px dashed #e3e6ec}.scb-r>span{font-size:.78rem;font-weight:700;color:#6b7385;padding-top:2px}'+
'.scb-r p,.scb-r ul{margin:0}.scb-r ul{padding-left:18px}.scb-r.say p{color:#0f2240;background:#fdf8ec;border-radius:4px;padding:4px 8px}.scb-r.warn p{color:#8a3b12}.scb-r.src p{color:#6b7385;font-size:.82rem}'+
'.scb-tags{display:flex;gap:4px;flex-wrap:wrap;width:100%}.scb-tags i{font-style:normal;font-size:.72rem;border-radius:10px;padding:1px 7px;background:#eef1f6;color:#33405a}'+
'.scb-tags .t-공백{background:#fde2e1;color:#9b1c1c}.scb-tags .t-부족{background:#fff0d6;color:#8a5300}.scb-tags .t-충분{background:#dcf3e4;color:#17663a}.scb-tags .to{background:#e7e9ff;color:#2f3a8f}.scb-tags .tx{background:#fde2e1;color:#9b1c1c}'+
'@media (max-width:560px){.scb-r{grid-template-columns:1fr;gap:2px}}'+
/* FC 스크립트 문서 */
'.scr-doc{background:#fff;color:#1d2433;border:1px solid #d7dce5;border-radius:8px;padding:22px 24px;max-width:920px;margin:0 auto;line-height:1.6}'+
'.scr-top{border-bottom:2px solid #0f2240;padding-bottom:10px;margin-bottom:6px}.scr-top .k{font-size:.8rem;font-weight:700;color:#b88a2e;letter-spacing:.02em}.scr-top h2{margin:2px 0 6px;font-size:1.4rem;color:#0f2240}.scr-top p{margin:2px 0;font-size:.9rem}.scr-top .m{color:#6b7385;font-size:.82rem}'+
'.scr-s{padding:12px 0;border-bottom:1px solid #e3e6ec;break-inside:avoid-page}.scr-sh{display:flex;align-items:center;gap:8px;margin-bottom:6px}.scr-sh .no{width:26px;height:26px;border-radius:50%;background:#0f2240;color:#fff;display:inline-flex;align-items:center;justify-content:center;font-weight:800;font-size:.85rem;flex:none}'+
'.scr-sh h3{margin:0;font-size:1.05rem;color:#0f2240}.scr-sh em{font-style:normal;font-size:.8rem;color:#6b7385;margin-left:auto}'+
'.scr-doc .say{background:#f6f8fb;border-left:3px solid #0f2240;padding:6px 10px;margin:6px 0;border-radius:0 4px 4px 0}.scr-doc .tip{font-size:.82rem;color:#6b7385;margin:4px 0}.scr-doc .none{font-size:.8rem;color:#8a5300;background:#fff7e6;border-radius:4px;padding:4px 8px;margin:4px 0}'+
'.scr-l{margin:4px 0;padding-left:20px}.scr-l .fx{color:#2f3a8f}.scr-l .r{color:#9b1c1c}'+
'.scr-a{border:1px solid #e3e6ec;border-radius:6px;padding:8px 10px;margin:8px 0;break-inside:avoid}.scr-a.fx{border-color:#2f3a8f;box-shadow:inset 3px 0 0 #2f3a8f}'+
'.scr-ah{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.scr-ah b{color:#0f2240}.scr-ah .n{font-size:.82rem;color:#6b7385}.scr-ah .v{font-size:.75rem;font-weight:700;border-radius:10px;padding:1px 8px}'+
'.v-공백{background:#fde2e1;color:#9b1c1c}.v-부족{background:#fff0d6;color:#8a5300}.v-충분{background:#dcf3e4;color:#17663a}.scr-ah .fxp{font-size:.72rem;background:#e7e9ff;color:#2f3a8f;border-radius:10px;padding:1px 7px}'+
'.scr-t{width:100%;border-collapse:collapse;font-size:.88rem}.scr-t th,.scr-t td{border:1px solid #d7dce5;padding:5px 8px;text-align:left;vertical-align:top}.scr-t th{background:#f0f3f8;color:#0f2240}'+
'.scr-src{font-size:.8rem;color:#6b7385;padding-top:10px}.scr-src ul{margin:2px 0;padding-left:18px}.scr-ft{font-size:.75rem;color:#8b93a5;text-align:right;margin:10px 0 0}'+
'.rpt.rvscr{display:block;min-width:0}.scr-doc{min-width:0;overflow-wrap:anywhere;word-break:keep-all}.scr-t{table-layout:fixed}.scb{min-width:0}'+
'@media (max-width:560px){.scr-doc{padding:14px 12px}.scr-top h2{font-size:1.15rem}}'+
'@media print{.scr-doc{border:0;padding:0;max-width:none}}'+
/* 관리자 화면 */
'.scl .scl-how{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:8px 0 0}.scl .scl-how div{background:var(--surface-2);border:1px solid var(--line);border-radius:6px;padding:10px 12px;font-size:.9rem}.scl .scl-how b{display:block;margin-bottom:2px}'+
'@media (max-width:640px){.scl .scl-how{grid-template-columns:1fr}}'+
'.scl .scl-f{display:grid;grid-template-columns:1fr 1fr;gap:10px}.scl .scl-f .wide{grid-column:1/-1}.scl .scl-f>label,.scl .scl-f>.grp{display:flex;flex-direction:column;gap:4px;font-size:.86rem;font-weight:600}.scl .grp .btn{align-self:flex-start}'+
'@media (max-width:640px){.scl .scl-f{grid-template-columns:1fr}}'+
'.scl .chk{display:flex;flex-wrap:wrap;gap:6px}.scl .chk label{display:inline-flex;flex-direction:row;align-items:center;gap:4px;font-weight:500;border:1px solid var(--line);border-radius:14px;padding:3px 10px;background:var(--surface);cursor:pointer;font-size:.84rem}'+
'.scl .chk input{margin:0}.scl .chk label:has(input:checked){background:var(--navy);color:#fff;border-color:var(--navy)}'+
'.scl .scl-card{border:1px solid var(--line);border-radius:8px;padding:10px;margin:10px 0;background:var(--surface)}.scl .scl-card .row{gap:6px;flex-wrap:wrap}'+
'.scl .scl-mx{width:100%;border-collapse:collapse;font-size:.85rem}.scl .scl-mx th,.scl .scl-mx td{border:1px solid var(--line);padding:4px 6px;text-align:center}.scl .scl-mx td:first-child,.scl .scl-mx th:first-child{text-align:left}.scl .scl-mx .z{color:#b3261e;font-weight:700}'+
'.scl .scl-files{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px}.scl .scl-fi{border:1px solid var(--line);border-radius:6px;padding:8px;background:var(--surface);font-size:.85rem}'+
'.scl .scl-fi img{width:100%;height:120px;object-fit:cover;object-position:top;border-radius:4px;border:1px solid var(--line);background:#fff;display:block;margin-bottom:6px}.scl .scl-fi .ph{height:120px;border-radius:4px;border:1px dashed var(--line);display:flex;align-items:center;justify-content:center;color:var(--muted,#888);margin-bottom:6px}'+
'.scl .scl-ver{font-size:.75rem;color:var(--muted,#888);text-align:right;margin-top:12px}';
function addCss(){if(document.getElementById('kifScrCss'))return;var s=document.createElement('style');s.id='kifScrCss';s.textContent=CSS;document.head.appendChild(s);}

/* ---------- 관리자 화면 ---------- */
var UI={filter:'all',edit:'',draft:[],raw:'',msg:'',busy:false,files:[],kind:'근거 자료',areas:[],text:'',prev:false};
function isAdmin(){return !!(window.KIFPUB&&KIFPUB.admin&&KIFPUB.admin());}
function chkGroup(name,list,sel,lab){return '<div class="chk">'+list.map(function(x){var v=Array.isArray(x)?x[0]:x,t=Array.isArray(x)?x[1]:x;return '<label><input type="checkbox" name="'+name+'" value="'+esc(v)+'"'+((sel||[]).indexOf(v)>-1?' checked':'')+'>'+esc(lab?lab(t):t)+'</label>';}).join('')+'</div>';}
function form(b,pre){b=b||{};pre=pre||'f';
  return '<div class="scl-f" data-form="'+esc(pre)+'">'+
    '<label>제목<input class="in" data-k="title" value="'+esc(b.title||'')+'" placeholder="예: 진단비는 1회, 치료는 계속 — 암 주요치료비"></label>'+
    '<label>자료 종류<select class="in" data-k="kind">'+KINDS.filter(function(k){return k!=='금지 화법';}).map(function(k){return '<option'+(k===(b.kind||'근거 자료')?' selected':'')+'>'+k+'</option>';}).join('')+'</select></label>'+
    '<label class="wide">핵심 한 줄<input class="in" data-k="core" value="'+esc(b.core||'')+'"></label>'+
    '<label class="wide">근거 숫자 (한 줄에 하나)<textarea class="in" rows="3" data-k="nums">'+esc((b.nums||[]).join('\n'))+'</textarea></label>'+
    '<label class="wide">FC 말하기 (고객에게 하는 말 그대로)<textarea class="in" rows="3" data-k="say">'+esc(b.say||'')+'</textarea></label>'+
    '<label class="wide">주의할 점<input class="in" data-k="caution" value="'+esc(b.caution||'')+'"></label>'+
    '<label>출처 (언론사·기관·자료 이름)<input class="in" data-k="src" value="'+esc(b.src||'')+'"></label>'+
    '<label>기준일<input class="in" type="date" data-k="srcDate" value="'+esc(b.srcDate||'')+'"></label>'+
    '<div class="grp wide"><span>붙는 담보 (여러 개 고를 수 있음 · 「공통」은 요약 장에 늘 붙음)</span>'+chkGroup(pre+'_a',['공통'].concat(AREAS),b.areas||[])+'</div>'+
    '<div class="grp wide"><span>붙는 판정 (안 고르면 모든 판정에 붙음)</span>'+chkGroup(pre+'_v',TAGS,b.verdicts||[])+'</div>'+
    '<label>상담 차수<select class="in" data-k="stage">'+[['all','1차·2차 모두'],['1','1차 (기존 계약 분석)'],['2','2차 (보완 제안)']].map(function(x){return '<option value="'+x[0]+'"'+(String(b.stage||'all')===x[0]?' selected':'')+'>'+x[1]+'</option>';}).join('')+'</select></label>'+
    '<div class="grp"><span>분석 관점 (고르면 그 관점 고객에게 먼저 붙음)</span>'+chkGroup(pre+'_o',OPTS,b.opts||[])+'</div>'+
  '</div>';
}
function readForm(root,pre,base){
  var f=root.querySelector('[data-form="'+pre+'"]');if(!f)return null;var o=Object.assign({},base||{});
  Array.prototype.forEach.call(f.querySelectorAll('[data-k]'),function(e){o[e.getAttribute('data-k')]=e.value.trim();});
  o.nums=String(o.nums||'').split('\n').map(function(x){return x.trim();}).filter(Boolean);
  var g=function(n){return Array.prototype.map.call(f.querySelectorAll('input[name="'+pre+'_'+n+'"]:checked'),function(e){return e.value;});};
  o.areas=g('a');o.verdicts=g('v');o.opts=g('o');if(!o.id)o.id=uid();o.at=today();if(o.on===undefined)o.on=true;return o;
}
function counts(){var W0=cur(),m={};['공통'].concat(AREAS).forEach(function(a){m[a]={'공백':0,'부족':0,'충분':0,n:0};});
  W0.blocks.forEach(function(b){if(!bOn(b))return;(b.areas||[]).forEach(function(a){if(!m[a])return;m[a].n++;var T=(b.verdicts||[]).length&&(b.verdicts||[]).indexOf('all')<0?b.verdicts:TAGS;T.forEach(function(t){if(m[a][t]!==undefined)m[a][t]++;});});});return m;}
function aiOk(){return !!(window.KIFAI&&KIFAI.chosen&&KIFAI.chosen()&&KIFAI.cfg().mode==='ai');}
function adminHtml(){
  addCss();
  if(!isAdmin())return '<div class="ph"><div class="kicker">관리자</div><h1>접근 권한 없음</h1><p>관리자 계정으로 로그인해야 볼 수 있습니다.</p></div>';
  var X=cur(),m=counts(),fl=UI.filter;
  var h='<div class="scl"><div class="ph"><div class="kicker">관리자</div><h1>스크립트 자료실</h1><p>담보별 설명 자료를 올리면 AI가 「핵심 한 줄 · 근거 숫자 · FC 말하기 · 주의할 점 · 출처」 블록으로 정리합니다. 확인 후 저장하면 모든 FC의 AI보장분석 <b>설명 스크립트</b>에 담보·판정이 맞는 블록이 자동으로 붙습니다.</p></div>';
  h+='<div class="panel"><div class="row" style="gap:10px;flex-wrap:wrap"><b>저장 상태</b><span class="note" id="sclMsg" role="status" style="flex:1 1 240px">'+(UI.msg||(DIRTY?'<b>저장하지 않은 변경이 있습니다.</b> 「저장」을 눌러야 모든 FC에게 반영됩니다.':'자료실 블록 '+X.blocks.length+'개 · 금지 화법 '+X.banned.length+'개'+(D.at?' · 마지막 저장 '+esc(D.at):'')))+'</span><button class="btn" type="button" data-scl="save"'+(DIRTY&&!UI.busy?'':' disabled')+'>저장 (모든 FC에게 반영)</button></div>'+
    '<div class="scl-how"><div><b>① 자료 올리기</b>상품설명서·약관 요약·회사 화법·기사·통계 정리·금지 화법 목록(PDF·PPT·엑셀·워드·그림·글)</div><div><b>② AI 정리 → 확인</b>AI가 블록 초안을 만들고 붙을 담보·판정을 제안합니다. 고칠 곳만 고쳐 「자료실에 넣기」</div><div><b>③ FC 스크립트에 자동 연결</b>보장분석 ⑤·⑨ 출력 화면 「🗣 설명 스크립트」 탭에서 고객 판정에 맞는 블록이 붙습니다</div></div></div>';
  /* 1. 올리기 */
  h+='<div class="panel"><h3>1. 자료 올리기 <span class="note">같은 제목의 블록은 새로 쌓지 않고 덮어씁니다</span></h3>'+
    '<div class="scl-f"><label>자료 종류<select class="in" id="sclKind">'+KINDS.map(function(k){return '<option'+(k===UI.kind?' selected':'')+'>'+k+'</option>';}).join('')+'</select></label>'+
    '<div class="grp"><span>AI 연결</span><span class="note">'+(aiOk()?'✓ 연결됨 — 올리면 AI가 블록으로 정리합니다':'⚠ AI가 연결되어 있지 않습니다 · 「AI 없이 직접 쓰기」도 됩니다')+'</span>'+(aiOk()?'':'<button class="btn sm ghost" type="button" data-kai-open>AI 연결하기</button>')+'</div>'+
    '<div class="grp wide"><span>이 자료가 주로 설명하는 담보 (모르면 비워 두세요 · AI가 고릅니다)</span>'+chkGroup('up_a',['공통'].concat(AREAS),UI.areas)+'</div></div>'+
    '<label class="smp-drop" id="sclDrop" style="margin-top:10px"><input type="file" id="sclFile" multiple hidden accept=".pdf,.ppt,.pptx,.xls,.xlsx,.doc,.docx,.hwpx,.txt,.md,.png,.jpg,.jpeg"><b>＋ 자료 파일 고르기</b><span>여기를 눌러 파일을 고르거나 끌어다 놓으세요</span><em>PDF · PPT · 엑셀 · 워드 · 그림 · 글 파일 · 여러 개 한 번에 · 파일당 50MB 이하</em></label>'+
    (UI.files.length?'<p class="note">고른 파일: '+UI.files.map(function(f){return '<b>'+esc(f.name)+'</b>';}).join(', ')+' <button class="btn sm ghost" type="button" data-scl="clrf">비우기</button></p>':'')+
    '<label class="nu-f wide" style="display:block;margin-top:8px">또는 글로 붙여넣기 (기사 본문·회사 화법 문서 등)<textarea class="in" id="sclText" rows="4" placeholder="여기에 자료 글을 붙여넣어도 됩니다">'+esc(UI.text)+'</textarea></label>'+
    '<div class="row" style="gap:8px;margin-top:8px;flex-wrap:wrap"><button class="btn" type="button" data-scl="ai"'+(UI.busy?' disabled':'')+'>'+(UI.busy?'AI가 정리하는 중…':'AI로 블록 만들기')+'</button><button class="btn ghost" type="button" data-scl="manual">AI 없이 직접 쓰기</button></div>'+
    '<p class="note" id="sclAiMsg" role="status"></p></div>';
  /* 2. 초안 */
  if(UI.draft.length){
    h+='<div class="panel"><h3>2. AI가 만든 초안 확인 <span class="note">'+UI.draft.length+'개 · 고칠 곳만 고치고 「자료실에 넣기」</span></h3>'+
      UI.draft.map(function(b,i){return '<div class="scl-card"><div class="row"><label class="row" style="gap:6px"><input type="checkbox" data-dpick="'+i+'"'+(b._pick!==false?' checked':'')+'> <b>넣기</b></label><span class="note">'+(b._dup?'⚠ 같은 제목의 블록이 이미 있어 넣으면 덮어씁니다':'')+'</span></div>'+blockHtml(b,{tags:true})+'<details><summary>고치기</summary>'+form(b,'d'+i)+'</details></div>';}).join('')+
      (UI.banDraft&&UI.banDraft.length?'<div class="scl-card"><b>금지 화법 초안 '+UI.banDraft.length+'개</b> (넣으면 아래 「금지 화법」 표에 더해집니다)<table class="scr-t" style="margin-top:6px"><tr><th>피할 말</th><th>바꿔 말하기</th></tr>'+UI.banDraft.map(function(x){return '<tr><td>'+esc(x.bad)+'</td><td>'+esc(x.good||'')+'</td></tr>';}).join('')+'</table></div>':'')+
      '<div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn" type="button" data-scl="take">고른 블록 자료실에 넣기</button><button class="btn ghost" type="button" data-scl="drop">초안 버리기</button></div>'+
      (UI.raw?'<details style="margin-top:8px"><summary class="note">AI 답 원문 보기</summary><pre style="white-space:pre-wrap;font-size:.75rem;max-height:240px;overflow:auto">'+esc(UI.raw)+'</pre></details>':'')+'</div>';
  }
  if(UI.edit==='new'){h+='<div class="panel"><h3>새 블록 직접 쓰기</h3>'+form({kind:UI.kind==='금지 화법'?'근거 자료':UI.kind,areas:UI.areas},'n')+'<div class="row" style="gap:8px;margin-top:8px"><button class="btn" type="button" data-scl="addnew">자료실에 넣기</button><button class="btn ghost" type="button" data-scl="cancel">취소</button></div></div>';}
  /* 3. 자료실 블록 */
  var L=X.blocks.filter(function(b){return fl==='all'||(fl==='none'?!(b.areas||[]).length:(b.areas||[]).indexOf(fl)>-1);});
  h+='<div class="panel"><h3>3. 자료실 블록 <span class="note">'+X.blocks.length+'개 · 담보를 눌러 걸러 보기</span></h3><div class="nchips cm-tabs" role="tablist">'+
    [['all','전체',X.blocks.length]].concat(['공통'].concat(AREAS).map(function(a){return [a,a,m[a].n];})).map(function(t){return '<button type="button" class="tg'+(t[0]===fl?' on':'')+'" data-sclf="'+esc(t[0])+'">'+esc(t[1])+' <span class="note">'+t[2]+'</span></button>';}).join('')+'</div>'+
    (L.length?L.map(function(b){var i=X.blocks.indexOf(b);
      return '<div class="scl-card">'+(UI.edit===b.id?form(b,'e')+'<div class="row" style="gap:8px;margin-top:8px"><button class="btn sm" type="button" data-scl="upd" data-i="'+i+'">고친 내용 넣기</button><button class="btn sm ghost" type="button" data-scl="cancel">취소</button></div>':
        blockHtml(b,{tags:true})+'<div class="row"><button class="btn sm ghost" type="button" data-scl="edit" data-i="'+i+'">고치기</button><button class="btn sm ghost" type="button" data-scl="tog" data-i="'+i+'">'+(b.on===false?'FC에게 보이기':'잠시 숨기기')+'</button><button class="btn sm ghost" type="button" data-scl="del" data-i="'+i+'">지우기</button>'+(b.file?'<span class="note">원본: '+esc(fileName(b.file))+'</span>':'')+'</div>')+'</div>';}).join(''):'<p class="note">'+(X.blocks.length?'이 담보에 붙는 블록이 없습니다.':'아직 블록이 없습니다. 위 1번에서 자료를 올려 보세요.')+'</p>')+'</div>';
  /* 4. 금지 화법 */
  h+='<div class="panel"><h3>4. 금지 화법 <span class="note">모든 FC 스크립트 맨 아래 「이렇게 말하지 마세요」 표에 들어갑니다</span></h3><table class="scr-t"><thead><tr><th>피할 말</th><th>바꿔 말하기</th><th style="width:60px"></th></tr></thead><tbody>'+
    X.banned.map(function(x,i){return '<tr><td><input class="in" data-ban="'+i+'" data-bk="bad" value="'+esc(x.bad)+'"></td><td><input class="in" data-ban="'+i+'" data-bk="good" value="'+esc(x.good||'')+'"></td><td><button class="btn sm ghost" type="button" data-scl="bdel" data-i="'+i+'">지우기</button></td></tr>';}).join('')+
    '</tbody></table><div class="row" style="margin-top:6px"><button class="btn sm ghost" type="button" data-scl="badd">한 줄 추가</button></div></div>';
  /* 5. 붙는 모습 */
  h+='<div class="panel"><h3>5. FC 스크립트에 붙는 모습 <span class="note">담보 × 판정별로 붙는 블록 수 · 0은 빨간색(자료가 필요한 곳)</span></h3><div style="overflow-x:auto"><table class="scl-mx"><thead><tr><th>담보</th>'+TAGS.map(function(t){return '<th>'+t+'</th>';}).join('')+'</tr></thead><tbody>'+
    ['공통'].concat(AREAS).map(function(a){return '<tr><td>'+esc(a)+'</td>'+TAGS.map(function(t){var n=m[a][t];return '<td class="'+(n?'':'z')+'">'+n+'</td>';}).join('')+'</tr>';}).join('')+'</tbody></table></div>'+
    '<div class="row" style="margin-top:8px"><button class="btn sm" type="button" data-scl="prev">'+(UI.prev?'미리보기 닫기':'가상 고객으로 스크립트 미리보기')+'</button><span class="note">저장 전 내용으로 보여 줍니다 · 실제 고객 자료는 쓰지 않습니다</span></div>'+
    (UI.prev?'<div style="margin-top:10px">'+previewHtml()+'</div>':'')+'</div>';
  /* 6. 원본 자료 */
  h+='<div class="panel"><h3>6. 올린 원본 자료 <span class="note">'+X.files.length+'개 · 비공개 저장소에 보관 · 승인된 FC만 열람</span></h3>'+
    (X.files.length?'<div class="scl-files">'+X.files.map(function(f,i){var th=f.thumb||f._thumb;return '<div class="scl-fi">'+(th?'<img alt="" src="'+esc(href(th))+'">':'<div class="ph">'+esc(String(f.file||'').split('.').pop().toUpperCase())+'</div>')+'<b>'+esc(f.title)+'</b><br><span class="note">'+esc(f.kind||'')+' · '+esc(f.at||'')+' · 블록 '+X.blocks.filter(function(b){return b.file===f.file;}).length+'개</span><div class="row" style="margin-top:4px">'+(f.file&&!/^pending:/.test(f.file)?'<a class="btn sm ghost" target="_blank" rel="noopener" href="'+esc(href(f.file))+'">열기</a>':'<span class="note">저장하면 올라갑니다</span>')+'<button class="btn sm ghost" type="button" data-scl="fdel" data-i="'+i+'">지우기</button></div></div>';}).join('')+'</div>':'<p class="note">아직 올린 원본 자료가 없습니다.</p>')+'</div>';
  h+='<p class="scl-ver">스크립트 자료실 '+V+'</p></div>';
  return h;
}
function fileName(p){return String(p||'').split('/').pop();}
function href(p){if(!p)return '';if(/^(blob:|https?:|data:)/.test(p))return p;return window.KIFD&&KIFD.url?KIFD.url(encodeURI(p)):encodeURI(p);}
/* 가상 고객(김○○) — 미리보기 전용 */
function previewHtml(){var keep=D;D=cur();
  try{return script({name:'김○○(가상)',stage:1,title:'암 주요치료비 중심',focus:['암 주요치료비','항암 치료비'],opts:['o1'],prem:{old:265000,neu:0},
    rows:[{area:'사망·후유장해',old:10000,neu:0,base:5000,label:'충분'},{area:'암 진단비',old:3000,neu:0,base:5000,label:'부족'},{area:'암 주요치료비',old:0,neu:0,base:2000,label:'없음'},{area:'항암 치료비',old:0,neu:0,base:3000,label:'없음'},
      {area:'뇌·심장 진단비',old:2000,neu:0,base:4000,label:'부족'},{area:'수술비',old:60,neu:0,base:1000,label:'부족'},{area:'실손의료비',old:1,neu:0,base:0,label:'있음'},{area:'장기요양·치매',old:0,neu:0,base:2000,label:'없음'}]}).html;}
  finally{D=keep;}}

/* ---------- AI 정리 ---------- */
function aiPrompt(kind,areas){
  return '너는 보험 회사 교육 담당자를 돕는 도우미다. 아래 [자료]('+kind+')를 읽고, 보험설계사(FC)가 보장분석 결과를 고객에게 설명할 때 쓰는 「근거 블록」으로 정리한다.\n'+
    '규칙:\n1) 자료에 적힌 내용만 쓴다. 자료에 없는 숫자·통계·기사·날짜는 절대 만들지 않는다. 숫자는 자료 문구 그대로 옮긴다.\n'+
    '2) 블록 하나 = 주제 하나. 자료가 길면 담보(보장 영역)별로 여러 블록(최대 8개)으로 나눈다.\n'+
    '3) 각 블록: title(짧은 제목), core(핵심 한 줄, 40자 안팎), nums(근거 숫자 0~4개, 한 줄씩), say(FC가 고객에게 하는 말 그대로, 존댓말 2~3문장, 단정·과장 금지), caution(설명할 때 조심할 점 한 줄), src(출처: 언론사·기관·자료 이름), srcDate(자료에 적힌 기준일 YYYY-MM-DD, 없으면 빈칸).\n'+
    '4) areas = 이 블록이 붙을 보장 영역. 반드시 다음 이름 중에서만 고른다: '+['공통'].concat(AREAS).join(', ')+'. 특정 담보가 아니라 의료비 상승·수명 연장처럼 모든 고객에게 쓰는 내용이면 "공통".'+(areas.length?' 관리자가 이 자료의 담보로 '+areas.join(', ')+'을(를) 골랐으니 우선 고려한다.':'')+'\n'+
    '5) verdicts = 이 블록이 어떤 판정일 때 쓰기 좋은지: "공백"(보장이 없음), "부족"(기준보다 적음), "충분"(기준 이상) 중에서 고른다. 보장이 필요한 이유를 설명하는 자료면 ["공백","부족"], 유지 가치를 설명하면 ["충분"].\n'+
    '6) stage = "1"(기존 계약 분석), "2"(보완 제안), "all"(둘 다) 중 하나.\n'+
    '7) 자료 안에 「하지 말아야 할 말」·금지 표현·준법 주의 문구가 있으면 banned 에 {"bad":"피할 말","good":"바꿔 말하기"} 로 넣는다.'+(kind==='금지 화법'?' 이 자료는 금지 화법 목록이므로 banned 를 빠짐없이 채운다.':'')+'\n'+
    '8) 보험업법·준법: "무조건 지급", "제일 좋은 상품", "해지하고 새로" 같은 말은 say 에 쓰지 않는다.\n'+
    '\n답은 설명 없이 JSON 하나로만: {"blocks":[{"title":"","core":"","nums":[""],"say":"","caution":"","src":"","srcDate":"","areas":[""],"verdicts":[""],"stage":"all"}],"banned":[{"bad":"","good":""}]}';
}
function cleanBlock(b,kind,file){
  var A=['공통'].concat(AREAS);b=b&&typeof b==='object'?b:{};
  var o={id:uid(),kind:KINDS.indexOf(b.kind)>-1&&b.kind!=='금지 화법'?b.kind:(kind==='금지 화법'?'근거 자료':kind),title:String(b.title||'').slice(0,80),core:String(b.core||''),
    nums:(Array.isArray(b.nums)?b.nums:String(b.nums||'').split('\n')).map(function(x){return String(x).trim();}).filter(Boolean).slice(0,6),
    say:String(b.say||''),caution:String(b.caution||''),src:String(b.src||''),srcDate:/^\d{4}-\d{2}-\d{2}$/.test(String(b.srcDate||''))?b.srcDate:'',
    areas:(Array.isArray(b.areas)?b.areas:[]).map(String).map(function(a){a=a.trim();var hit=A.filter(function(x){return x===a||x.replace(/[·\s]/g,'')===a.replace(/[·\s]/g,'');})[0];return hit||'';}).filter(Boolean),
    verdicts:(Array.isArray(b.verdicts)?b.verdicts:[]).map(String).filter(function(t){return TAGS.indexOf(t)>-1;}),
    stage:/^(1|2|all)$/.test(String(b.stage||''))?String(b.stage):'all',opts:[],on:true,at:today(),file:file||''};
  if(!o.title)o.title=o.core.slice(0,30)||'제목 없음';return o;
}
async function runAi(root){
  var msg=root.querySelector('#sclAiMsg'),say=function(t){if(msg)msg.innerHTML=t;};
  UI.text=(root.querySelector('#sclText')||{}).value||'';UI.kind=(root.querySelector('#sclKind')||{}).value||UI.kind;
  UI.areas=Array.prototype.map.call(root.querySelectorAll('input[name="up_a"]:checked'),function(e){return e.value;});
  if(!UI.files.length&&!UI.text.trim()){say('먼저 자료 파일을 고르거나 글을 붙여넣어 주세요.');return;}
  if(!aiOk()){say('AI가 연결되어 있지 않습니다. 위 「AI 연결하기」로 연결하거나 「AI 없이 직접 쓰기」를 눌러 주세요.');if(window.KIFAI&&KIFAI.open)KIFAI.open();return;}
  UI.busy=true;rerender(root);say('자료를 읽는 중…');
  try{
    var mat=UI.files.length?await KIFAI.read(UI.files):{text:'',images:[],scanned:[]};
    if(UI.text.trim())mat.text=(mat.text||'')+'\n\n===== 붙여넣은 글 =====\n'+UI.text.trim();
    say('AI가 블록으로 정리하는 중… (30초~2분)');
    var r=await KIFAI.ask(aiPrompt(UI.kind,UI.areas),{text:mat.text,images:mat.images||[],scanned:mat.scanned||[],
      check:function(x){return x&&(Array.isArray(x.blocks)||Array.isArray(x.banned));},want:'블록 {"blocks":[…]}',step:'스크립트 자료실 — 자료를 근거 블록으로 정리'});
    UI.raw=typeof r==='string'?r:JSON.stringify(r,null,1);
    var fileKey=UI.files.length?'pending:'+uid():'';
    UI.draft=(r.blocks||[]).map(function(b){var o=cleanBlock(b,UI.kind,fileKey);if(!o.areas.length&&UI.areas.length)o.areas=UI.areas.slice();o._dup=cur().blocks.some(function(x){return x.title===o.title;});return o;});
    UI.banDraft=(r.banned||[]).filter(function(x){return x&&x.bad;}).map(function(x){return {bad:String(x.bad),good:String(x.good||'')};});
    UI.pendFiles=UI.files.map(function(f){return {key:fileKey,f:f};});
    UI.busy=false;rerender(root);
    var m2=root.querySelector('#sclAiMsg');if(m2)m2.innerHTML='✓ 블록 '+UI.draft.length+'개'+(UI.banDraft.length?' · 금지 화법 '+UI.banDraft.length+'개':'')+'를 만들었습니다. 아래 2번에서 확인해 주세요.';
    var p=root.querySelector('[data-dpick]');if(p&&p.scrollIntoView)p.scrollIntoView({block:'center',behavior:'smooth'});
  }catch(e){UI.busy=false;rerender(root);var m3=root.querySelector('#sclAiMsg');if(m3)m3.innerHTML='⚠ '+esc((window.KIFAI&&KIFAI.err)?KIFAI.err(e):(e&&e.message)||String(e));}
}
/* 초안을 자료실에 넣기: 같은 제목이면 덮어쓰기, 원본 파일은 저장 때 올림 */
function take(root){
  var X=cur(),n=0;
  UI.draft.forEach(function(b,i){var ck=root.querySelector('[data-dpick="'+i+'"]');if(ck&&!ck.checked)return;
    var f=readForm(root,'d'+i,b)||b;delete f._dup;delete f._pick;
    var j=-1;X.blocks.forEach(function(x,k){if(x.title===f.title)j=k;});if(j>-1){f.id=X.blocks[j].id;X.blocks[j]=f;}else X.blocks.push(f);n++;});
  (UI.banDraft||[]).forEach(function(x){if(!X.banned.some(function(y){return y.bad===x.bad;}))X.banned.push(x);});
  var used={},ins=0;X.blocks.forEach(function(b){if(/^pending:/.test(b.file||''))used[b.file]=1;});
  (UI.pendFiles||[]).forEach(function(p){if(!used[p.key])return;
    var tt=p.f.name.replace(/\.[^.]+$/,'');X.files=X.files.filter(function(x){if(x.title===tt&&x.kind===UI.kind){if(x.file&&!/^pending:/.test(x.file))DEL.push(x.file);return false;}return true;});
    X.files.splice(ins++,0,{id:uid(),title:tt,kind:UI.kind,file:p.key,at:today(),_thumb:''});/* v11.12: 새로 올린 원본이 맨 앞 */ADD.push({key:p.key,file:p.f});});
  UI.draft=[];UI.banDraft=[];UI.raw='';UI.files=[];UI.pendFiles=[];UI.text='';
  touch('✓ 블록 '+n+'개를 자료실에 넣었습니다. 「저장」을 눌러야 모든 FC에게 반영됩니다.');
}
function touch(m){DIRTY=true;UI.msg=m||'';if(window.KSAVE&&KSAVE.pend)KSAVE.pend('scl','스크립트 자료실',save);}
async function save(){
  if(UI.busy)return false;var X=cur(),KS=window.KSAVE;
  if(!(window.KIFPUB&&KIFPUB.scriptlib)){UI.msg='⚠ 저장 기능을 불러오지 못했습니다. 새로고침해 주세요.';rerender();return false;}
  UI.busy=true;UI.msg='저장 중… 모든 FC에게 올리는 중입니다.';rerender();if(KS&&KS.start)KS.start('스크립트 자료실');
  try{
    var data={v:1,at:today(),blocks:X.blocks.map(function(b){var o=Object.assign({},b);delete o._dup;delete o._pick;return o;}),banned:X.banned.filter(function(x){return x&&x.bad;}),files:X.files.map(function(f){var o=Object.assign({},f);delete o._thumb;return o;})};
    var cur2=await KIFPUB.scriptlib(data,ADD.slice(),DEL.slice());
    ADD=[];DEL=[];DIRTY=false;D=norm(cur2&&cur2.scriptlib);W=null;
    UI.msg='✓ 저장 완료 ('+new Date().toLocaleTimeString('ko-KR')+') · 모든 FC 화면에는 1~2분 뒤 보입니다.';
    if(KS&&KS.done)KS.done('스크립트 자료실',cur2);if(KS&&KS.unpend)KS.unpend('scl');
  }catch(e){UI.msg='⚠ 저장하지 못했습니다: '+esc(e&&e.message||String(e))+' · 바꾼 내용은 이 화면에 남아 있습니다. 다시 「저장」을 눌러 주세요.';if(KS&&KS.fail)KS.fail('스크립트 자료실',e);UI.busy=false;rerender();return false;}
  UI.busy=false;rerender();return true;
}
var ROOT=null;
function rerender(root){root=root||ROOT;if(!root||!document.body.contains(root))return;var y=window.scrollY;root.innerHTML=adminHtml();window.scrollTo(0,y);}
function bindAdmin(root){
  if(!root)return;ROOT=root;
  if(root._sclBound)return;root._sclBound=true;
  root.addEventListener('click',function(e){
    var t=e.target.closest&&e.target.closest('[data-scl],[data-sclf]');if(!t||!root.contains(t))return;
    var f=t.getAttribute('data-sclf');if(f){UI.filter=f;rerender(root);return;}
    var a=t.getAttribute('data-scl'),i=+t.getAttribute('data-i'),X=cur();
    if(a==='save'){save();return;}
    if(a==='ai'){runAi(root);return;}
    if(a==='clrf'){UI.files=[];rerender(root);return;}
    if(a==='manual'){UI.kind=(root.querySelector('#sclKind')||{}).value||UI.kind;UI.areas=Array.prototype.map.call(root.querySelectorAll('input[name="up_a"]:checked'),function(e){return e.value;});UI.edit='new';rerender(root);var n=root.querySelector('[data-form="n"] input');if(n){n.scrollIntoView({block:'center'});n.focus();}return;}
    if(a==='cancel'){UI.edit='';rerender(root);return;}
    if(a==='addnew'){var nb=readForm(root,'n');if(!nb.title&&!nb.core){UI.msg='제목이나 핵심 한 줄을 적어 주세요.';rerender(root);return;}if(!nb.title)nb.title=nb.core.slice(0,30);
      var j=-1;X.blocks.forEach(function(x,k){if(x.title===nb.title)j=k;});if(j>-1){nb.id=X.blocks[j].id;X.blocks[j]=nb;}else X.blocks.push(nb);UI.edit='';touch('✓ 블록 「'+esc(nb.title)+'」을 넣었습니다. 「저장」을 눌러야 모든 FC에게 반영됩니다.');rerender(root);return;}
    if(a==='edit'){UI.edit=X.blocks[i].id;rerender(root);return;}
    if(a==='upd'){X.blocks[i]=readForm(root,'e',X.blocks[i]);UI.edit='';touch('✓ 고쳤습니다. 「저장」을 눌러야 반영됩니다.');rerender(root);return;}
    if(a==='tog'){X.blocks[i].on=X.blocks[i].on===false;touch(X.blocks[i].on?'블록을 다시 보이게 했습니다.':'블록을 숨겼습니다(지우지 않음).');rerender(root);return;}
    if(a==='del'){var b=X.blocks[i];if(t.getAttribute('data-ok')!=='1'){t.setAttribute('data-ok','1');t.textContent='한 번 더 누르면 지웁니다';return;}X.blocks.splice(i,1);touch('블록 「'+esc(b.title)+'」을 지웠습니다.');rerender(root);return;}
    if(a==='badd'){X.banned.push({bad:'',good:''});touch();rerender(root);var bi=root.querySelectorAll('[data-bk="bad"]');if(bi.length)bi[bi.length-1].focus();return;}
    if(a==='bdel'){X.banned.splice(i,1);touch('금지 화법 한 줄을 지웠습니다.');rerender(root);return;}
    if(a==='fdel'){var fi=X.files[i];if(t.getAttribute('data-ok')!=='1'){t.setAttribute('data-ok','1');t.textContent='한 번 더 누르면 지웁니다';return;}
      X.files.splice(i,1);if(fi.file&&!/^pending:/.test(fi.file))DEL.push(fi.file);else ADD=ADD.filter(function(x){return x.key!==fi.file;});
      X.blocks.forEach(function(b){if(b.file===fi.file)b.file='';});touch('원본 자료 「'+esc(fi.title)+'」을 지웠습니다(블록은 남아 있음).');rerender(root);return;}
    if(a==='take'){take(root);rerender(root);return;}
    if(a==='drop'){UI.draft=[];UI.banDraft=[];UI.raw='';rerender(root);return;}
    if(a==='prev'){UI.prev=!UI.prev;rerender(root);return;}
  });
  root.addEventListener('change',function(e){var t=e.target;
    if(t.id==='sclFile'&&t.files){UI.text=(root.querySelector('#sclText')||{}).value||'';UI.kind=(root.querySelector('#sclKind')||{}).value||UI.kind;UI.areas=Array.prototype.map.call(root.querySelectorAll('input[name="up_a"]:checked'),function(e){return e.value;});
      Array.prototype.forEach.call(t.files,function(f){if(f.size>50*1048576)return;if(!UI.files.some(function(x){return x.name===f.name;}))UI.files.push(f);});t.value='';rerender(root);return;}
    if(t.id==='sclKind'){UI.kind=t.value;return;}
    if(t.hasAttribute&&t.hasAttribute('data-ban')){var X=cur(),i=+t.getAttribute('data-ban');if(X.banned[i]){X.banned[i][t.getAttribute('data-bk')]=t.value.trim();touch();var m=root.querySelector('#sclMsg');if(m)m.innerHTML='<b>저장하지 않은 변경이 있습니다.</b> 「저장」을 눌러야 모든 FC에게 반영됩니다.';var sb=root.querySelector('[data-scl="save"]');if(sb)sb.disabled=false;}}
  });
  root.addEventListener('dragover',function(e){if(e.target.closest&&e.target.closest('#sclDrop')){e.preventDefault();}});
  root.addEventListener('drop',function(e){if(!(e.target.closest&&e.target.closest('#sclDrop')))return;e.preventDefault();Array.prototype.forEach.call(e.dataTransfer.files||[],function(f){if(!UI.files.some(function(x){return x.name===f.name;}))UI.files.push(f);});rerender(root);});
}

window.KIFSCR={content:content,adminHtml:adminHtml,bindAdmin:bindAdmin,match:match,common:common,script:function(ctx){addCss();return script(ctx);},tag:tag,blockHtml:blockHtml,V:V,AREAS:AREAS,
  count:function(){return D.blocks.filter(bOn).length;}};
})();
