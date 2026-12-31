/* 한보금on 상품 비교 도구 — A4 출력 · PDF 받기 v1.0 (2026-12-31)
   비교 도구 6종(원픽·생명보험 가이드북·담보별 비교견적·단기납 종신·3대질병·경영인 정기)에 공통으로 붙는다.
   - 지금 화면(고른 조건·정렬·펼친 표)을 그대로 A4 용지에 맞춰 PDF 파일로 받거나 바로 인쇄한다.
   - 용지 방향은 자동: 표가 세로 A4 폭(190mm)에 들어가면 세로, 넓으면 가로. 가로에도 안 들어가는 아주 넓은 표는
     맨 앞 「항목」 열을 매 쪽 되풀이하면서 열을 나눠 여러 쪽에 싣는다. 쪽이 넘어가면 표 머리줄을 다시 붙인다.
   - FC가 직접 「세로」·「가로」로 바꿀 수도 있다.
   - PDF는 html2canvas + jsPDF(포털 AI보장분석 PDF와 같은 도구)를 그때 불러와 만든다. */
(function(){
  if(window.KIFPRINT)return;
  var VER='1.0';
  /* A4 안쪽(여백 10mm) 폭·높이를 화면 px(96dpi)로: 세로 190×277mm, 가로 277×190mm */
  var MM=96/25.4, MARGIN=10, WID={p:Math.round(190*MM),l:Math.round(277*MM)}, HEI={p:Math.round(277*MM),l:Math.round(190*MM)};
  var CAP=210, KEYCAP=170; /* 한 열의 최대 폭(px). 글이 길면 줄을 바꿔 쓴다 */
  var LIB1='https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js',
      LIB2='https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
  var NAMES={onepick:'이번 달의 원픽',life:'생명보험 가이드북 비교',nonlife:'담보별 비교견적',wholelife:'단기납 종신보험 비교',critical3:'3대질병진단비 비교',ceoterm:'경영인 정기보험 비교'};
  var PAGE=(location.pathname.split('/').pop()||'').replace(/\.html?$/,'');
  var SKIP='.kif-top,.kif-side,.kif-open,#kifNav,#kifHelper,#kprBtn,#kprPanel,.kpr-host,script,style,link,title,noscript';

  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function txt(e){return e?String(e.textContent||'').replace(/\s+/g,' ').trim():'';}
  function ymd(sep){var d=new Date(),p=function(n){return (n<10?'0':'')+n;};return d.getFullYear()+(sep||'')+p(d.getMonth()+1)+(sep||'')+p(d.getDate());}
  var LIBS={};
  function loadJs(u){if(!LIBS[u])LIBS[u]=new Promise(function(ok,no){var s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=function(){delete LIBS[u];no({code:'lib'});};document.head.appendChild(s);});return LIBS[u];}

  /* ── 지금 화면에서 고른 조건 (머리말·파일 이름에 쓴다) ── */
  function conditions(){
    var out=[];
    var cat=document.querySelector('.cat[aria-pressed="true"]');
    if(cat){var t=cat.querySelector('b,strong,h3,.t,.nm');out.push(['구분',txt(t||cat).split(' · ')[0]]);}
    else{var cs=document.querySelector('.cat-sum b,.cat-sum strong,.cur-cat b,.picked b');if(cs)out.push(['구분',txt(cs)]);}
    document.querySelectorAll('.seg').forEach(function(s){
      if(s.closest('[hidden]'))return;
      var lab=s.querySelector('.lab'),on=s.querySelector('button[aria-pressed="true"]');
      if(on)out.push([txt(lab)||'조건',txt(on)]);
    });
    var so=document.querySelector('.sortbtn[aria-pressed="true"]');
    if(so&&!so.closest('[hidden]')){var b=so.querySelector('b');out.push(['정렬',txt(b||so)+(so.querySelector('span')?' '+txt(so.querySelector('span')):'')]);}
    return out;
  }
  function title(){
    var h=document.querySelector('#main h1,header.app h1');
    return (NAMES[PAGE]||txt(h)||'상품 비교')+(PAGE==='onepick'&&h&&txt(h)!=='이번 달의 원픽'?' · '+txt(h):'');
  }
  function fileName(){
    var base=title().replace(/\s*·\s*/g,'_').replace(/\s+/g,''),c=conditions().filter(function(x){return x[0]!=='정렬';}).map(function(x){return x[1];}).join('_');
    var n=(base+(c?'_'+c:'')).replace(/[\\/:*?"<>|()\[\]\s·,]+/g,'').replace(/_+/g,'_');
    if(n.length>70)n=n.slice(0,70);
    return n+'_'+ymd()+'.pdf';
  }

  /* ── 지금 화면을 복사해 인쇄용으로 다듬는다 ── */
  function snapshot(){
    var src=[].filter.call(document.body.children,function(e){return !e.matches(SKIP)&&getComputedStyle(e).display!=='none';});
    /* 화면에서 안 보이는 것(숨김·닫힌 펼침)을 표시해 두었다가 복사본에서 뺀다 */
    var marked=[];
    src.forEach(function(r){r.querySelectorAll('*').forEach(function(e){
      if(e.matches(SKIP)){e.setAttribute('data-kpr-x','1');marked.push(e);return;}
      var cs=getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden'){e.setAttribute('data-kpr-x','1');marked.push(e);}});});
    var wrap=document.createElement('div');
    src.forEach(function(r){wrap.appendChild(r.cloneNode(true));});
    marked.forEach(function(e){e.removeAttribute('data-kpr-x');});
    wrap.querySelectorAll('[data-kpr-x],[hidden]').forEach(function(e){e.remove();});
    /* 조건 단추 묶음 → 「이름: 고른 값」 한 줄 */
    wrap.querySelectorAll('.seg').forEach(function(s){
      var lab=s.querySelector('.lab'),on=s.querySelector('button[aria-pressed="true"]');
      var d=document.createElement('span');d.className='kpr-kv';d.innerHTML='<i>'+esc(txt(lab)||'조건')+'</i> '+esc(on?txt(on):'-');s.replaceWith(d);
    });
    wrap.querySelectorAll('.sortbtns').forEach(function(s){
      var on=s.querySelector('[aria-pressed="true"]');var d=document.createElement('span');d.className='kpr-kv';
      d.innerHTML='<i>정렬 기준</i> '+esc(on?txt(on.querySelector('b')||on)+(on.querySelector('span')?' ('+txt(on.querySelector('span'))+')':''):'-');s.replaceWith(d);
    });
    wrap.querySelectorAll('.cats').forEach(function(s){
      var on=s.querySelector('[aria-pressed="true"]');if(!on)return;
      var d=document.createElement('span');d.className='kpr-kv';d.innerHTML='<i>구분</i> '+esc(txt(on.querySelector('b,strong,h3')||on));s.replaceWith(d);
    });
    wrap.querySelectorAll('.fbar').forEach(function(s){
      var on=[].filter.call(s.querySelectorAll('[aria-pressed="true"]'),function(b){return !b.classList.contains('all');});
      if(!on.length){s.remove();return;}
      var d=document.createElement('span');d.className='kpr-kv';d.innerHTML='<i>보기</i> '+esc(on.map(function(b){return b.getAttribute('title')||txt(b);}).join(', '));s.replaceWith(d);
    });
    /* 단추: 내용이 있는 카드형은 칸으로 바꾸고, 「변경·보기·이동」 같은 조작 단추는 뺀다 */
    wrap.querySelectorAll('button').forEach(function(b){
      if(b.querySelector('h3,h4,ul,ol,table,div,p')){var d=document.createElement('div');d.className=b.className+' kpr-card';d.innerHTML=b.innerHTML;b.replaceWith(d);}
      else b.remove();
    });
    wrap.querySelectorAll('.go,.pager,a.op-guide,.kif-upd-badge,input[type="search"],select,textarea').forEach(function(e){e.remove();});
    /* 담보 고르기 목록: 고른 담보가 있으면 고른 것만 남긴다(없으면 전체 목록 = 담보별 보험료 범위표) */
    wrap.querySelectorAll('.cov-list').forEach(function(L){
      if(!L.querySelector('.cov.is-checked'))return;
      L.querySelectorAll('.cov:not(.is-checked)').forEach(function(r){r.remove();});
      L.querySelectorAll('.cov-grp-h').forEach(function(h){var n=h.nextElementSibling;if(!n||!n.classList.contains('cov'))h.remove();});
    });
    wrap.querySelectorAll('label').forEach(function(l){if(l.querySelector('input')&&!l.closest('.cov,table')&&txt(l).length<24)l.remove();});
    wrap.querySelectorAll('input[type="checkbox"],input[type="radio"]').forEach(function(i){var s=document.createElement('span');s.textContent=i.checked?'☑ ':'☐ ';i.replaceWith(s);});
    wrap.querySelectorAll('details').forEach(function(d){if(!d.open)d.remove();});
    wrap.querySelectorAll('[style]').forEach(function(e){e.style.position='';e.style.maxHeight='';e.style.overflow='';});
    wrap.querySelectorAll('[id]').forEach(function(e){e.setAttribute('data-kpr-id',e.id);e.removeAttribute('id');});
    /* 빈 칸·빈 줄 정리 */
    wrap.querySelectorAll('.kif-cmp').forEach(function(e){if(!txt(e))e.remove();});
    return wrap;
  }

  /* ── 표 칸 지도 (합친 칸 colspan·rowspan도 계산) ── */
  function grid(t){
    var rows=[].slice.call(t.rows),G=[],n=0;
    rows.forEach(function(tr,ri){G[ri]=G[ri]||[];var c=0;
      [].forEach.call(tr.cells,function(td){while(G[ri][c])c++;var cs=td.colSpan||1,rs=td.rowSpan||1;
        td._c=c;td._cs=cs;for(var a=0;a<rs;a++){G[ri+a]=G[ri+a]||[];for(var b=0;b<cs;b++)G[ri+a][c+b]=td;}c+=cs;n=Math.max(n,c);});});
    return n;
  }
  /* 표의 알맞은 열 폭: 줄바꿈 없이 펼친 폭을 재고, 한 열은 CAP까지만 */
  function colWidths(t,host){
    var n=grid(t);if(!n)return [];
    var keep=t.getAttribute('style')||'';
    t.style.width='max-content';t.style.tableLayout='auto';
    var w=[];for(var i=0;i<n;i++)w[i]=0;
    [].forEach.call(t.rows,function(tr){[].forEach.call(tr.cells,function(td){if(td._cs===1)w[td._c]=Math.max(w[td._c],td.getBoundingClientRect().width);});});
    t.setAttribute('style',keep);
    return w.map(function(x,i){x=x||80;return Math.max(46,Math.min(x+2,i===0?KEYCAP:CAP));});
  }
  function sum(a){return a.reduce(function(s,x){return s+x;},0);}
  /* 표 하나를 폭 W 안에 맞춘다. 넘치면 앞쪽 항목 열을 되풀이하며 열을 나눈다 */
  function fitTable(t,W,w){
    var n=w.length;if(!n)return;
    var total=sum(w);
    if(total<=W*1.03){setCols(t,w,null,total>W?W:Math.max(total,Math.min(W,total*1.25)),W);return;}
    var key=1;if(n>3&&w[0]<64)key=2;
    var keyW=sum(w.slice(0,key)),chunks=[],cur=[],cw=0;
    for(var i=key;i<n;i++){if(cur.length&&keyW+cw+w[i]>W){chunks.push(cur);cur=[];cw=0;}cur.push(i);cw+=w[i];}
    if(cur.length)chunks.push(cur);
    /* 마지막 묶음이 너무 작으면 고르게 다시 나눈다 */
    if(chunks.length>1){var per=Math.ceil((n-key)/chunks.length),cols=[],k;chunks=[];for(k=key;k<n;k++)cols.push(k);
      for(k=0;k<cols.length;k+=per)chunks.push(cols.slice(k,k+per));
      if(chunks.some(function(c){return keyW+sum(c.map(function(j){return w[j];}))>W;})){/* 고르게 나누면 넘치면 앞에서부터 채운 방식으로 */
        chunks=[];cur=[];cw=0;for(i=key;i<n;i++){if(cur.length&&keyW+cw+w[i]>W){chunks.push(cur);cur=[];cw=0;}cur.push(i);cw+=w[i];}if(cur.length)chunks.push(cur);}}
    var box=t.closest('.tbl-scroll')||t,frag=document.createDocumentFragment();
    chunks.forEach(function(ch,ci){
      var keepCols=[];for(var k2=0;k2<key;k2++)keepCols.push(k2);keepCols=keepCols.concat(ch);
      var c=t.cloneNode(true);grid(c);
      [].forEach.call(c.rows,function(tr){[].slice.call(tr.cells).forEach(function(td){
        var a=td._c,b=td._c+td._cs-1,inn=keepCols.filter(function(x){return x>=a&&x<=b;});
        if(!inn.length)td.remove();else if(td._cs>1)td.colSpan=inn.length;});});
      var cap=document.createElement('div');cap.className='kpr-part';
      cap.textContent='표 '+(ci+1)+'/'+chunks.length+' · 열 '+(ch[0]-key+1)+'~'+(ch[ch.length-1]-key+1)+' (전체 '+(n-key)+'열 중) — 맨 앞 항목 열은 쪽마다 되풀이';
      var wr=document.createElement('div');wr.className='kpr-tw';wr.appendChild(cap);wr.appendChild(c);frag.appendChild(wr);
      var ww=keepCols.map(function(j){return w[j];});setCols(c,ww,null,sum(ww),W);
    });
    box.parentNode.replaceChild(frag,box);
  }
  function setCols(t,w,_,tw,W){
    [].forEach.call(t.querySelectorAll('colgroup'),function(g){g.remove();});
    var g=document.createElement('colgroup'),s=sum(w);
    w.forEach(function(x){var c=document.createElement('col');c.style.width=(x/s*100).toFixed(2)+'%';g.appendChild(c);});
    t.insertBefore(g,t.firstChild);
    t.style.tableLayout='fixed';t.style.width=Math.min(100,tw/W*100).toFixed(2)+'%';t.style.minWidth='0';t.style.maxWidth='100%';
  }

  /* ── 인쇄용 글꼴·모양 ── */
  var CSS='.kpr-host{position:absolute;left:-30000px;top:0;background:#fff;color:#14213a;font-size:12px;line-height:1.5;padding:0;margin:0;box-sizing:border-box}'+
    '.kpr-host *{animation:none!important;transition:none!important;box-shadow:none!important}'+
    '.kpr-host .wrap,.kpr-host #main,.kpr-host .kpr-body>div{display:block!important;max-width:none!important;width:auto!important;padding:0!important;margin:0!important;grid-template-columns:1fr!important}'+
    '.kpr-host header.app{padding:0 0 8px!important;margin:0 0 10px!important;border-bottom:2px solid #0f2240!important;background:none!important}'+
    '.kpr-host .step{margin:0 0 12px!important;padding:0!important;border:0!important;background:none!important}'+
    '.kpr-host .tbl-scroll,.kpr-host .cov-list,.kpr-host [class*="scroll"]{overflow:visible!important;max-height:none!important;border:0!important}'+
    '.kpr-host table{border-collapse:collapse!important;font-size:10.5px!important;margin:0 0 6px}'+
    '.kpr-host th,.kpr-host td{position:static!important;white-space:normal!important;word-break:keep-all;overflow-wrap:anywhere;padding:4px 5px!important;border:1px solid #c9d0dc!important;vertical-align:top;min-width:0!important;max-width:none!important}'+
    '.kpr-host thead th{background:#0f2240!important;color:#fff!important}'+
    '.kpr-host #result .body,.kpr-host .result .body{flex-direction:row!important}'+
    '.kpr-host .cards,.kpr-host .picks,.kpr-host .cats{grid-template-columns:1fr 1fr!important}'+
    '.kpr-host .kpr-card{text-align:left}'+
    '.kpr-host .kpr-kv{display:inline-block;margin:0 14px 4px 0;font-size:12px}.kpr-host .kpr-kv i{font-style:normal;color:#6b7690;margin-right:4px}'+
    '.kpr-host .seg-group{display:block!important}'+
    '.kpr-host .kpr-part{font-size:10px;color:#6b7690;margin:6px 0 3px}'+
    '.kpr-host .kpr-tw{margin-bottom:8px}'+
    '.kpr-head{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:3px solid #cd9b34;padding-bottom:6px;margin-bottom:10px;font-size:11px;color:#4a5670}'+
    '.kpr-head b{font-size:13px;color:#0f2240}'+
    '.kpr-cond{background:#f3f5f9;border-radius:6px;padding:6px 10px;margin:0 0 10px;font-size:12px}'+
    '.kpr-cond i{font-style:normal;color:#6b7690;margin-right:4px}.kpr-cond span{margin-right:16px;display:inline-block}';

  /* 인쇄용 화면을 만든다: 방향 o = 'auto' | 'p' | 'l' */
  function build(o){
    var st=document.getElementById('kprCss');if(!st){st=document.createElement('style');st.id='kprCss';st.textContent=CSS;document.head.appendChild(st);}
    var host=document.createElement('div');host.className='kpr-host';document.body.appendChild(host);
    var snap=snapshot();snap.className='kpr-body';
    var cond=conditions(),K=window.KIFCMP||{};
    var head='<div class="kpr-head"><span><b>'+esc(title())+'</b> · 한국보험금융 한보금on 활동지원</span><span>'+
      (K.month?esc(K.month)+' 자료 기준 · ':'')+'출력 '+ymd('.')+'</span></div>';
    host.innerHTML=head+(cond.length?'<div class="kpr-cond">'+cond.map(function(c){return '<span><i>'+esc(c[0])+'</i>'+esc(c[1])+'</span>';}).join('')+'</div>':'');
    host.appendChild(snap);
    /* 조건 단추 줄(이미 위 상자에 있음)은 본문에서 뺀다 */
    if(cond.length)host.querySelectorAll('.kpr-body .kpr-kv').forEach(function(e){e.remove();});
    host.querySelectorAll('.kpr-body .seg-group,.kpr-body [data-kpr-id="sortbox"]').forEach(function(e){if(!txt(e))e.remove();});
    host.querySelectorAll('.kpr-body .step').forEach(function(s){var c=s.cloneNode(true),h=c.querySelector('.step-head');if(h)h.remove();if(!txt(c)&&!c.querySelector('table,img'))s.remove();});
    /* 표마다 알맞은 폭을 재서 방향을 정한다 */
    host.style.width=WID.l+'px';
    var tabs=[].slice.call(host.querySelectorAll('table')).filter(function(t){return !t.parentNode.closest('table');});
    var ws=tabs.map(function(t){return colWidths(t,host);});
    var need=Math.max.apply(null,[0].concat(ws.map(sum)));
    var ori=o==='p'||o==='l'?o:(need>WID.p*1.03?'l':'p');
    var W=WID[ori];host.style.width=W+'px';
    tabs.forEach(function(t,i){fitTable(t,W,ws[i]);});
    /* 표가 아닌데 넓은 것(그림 등)은 폭에 맞게 줄인다 */
    host.querySelectorAll('img,svg,canvas').forEach(function(e){e.style.maxWidth='100%';e.style.height='auto';});
    return {host:host,ori:ori,need:Math.round(need),auto:need>WID.p*1.03?'l':'p',tables:tabs.length};
  }

  /* ── PDF 만들기: 덩어리별로 그림을 떠서 A4에 차례로 싣고, 넘치면 표의 줄 경계에서 나눈다 ── */
  async function makePdf(B,prog){
    await Promise.all([loadJs(LIB1),loadJs(LIB2)]);
    if(!window.html2canvas||!window.jspdf)throw {code:'lib'};
    if(document.fonts&&document.fonts.ready)await document.fonts.ready;
    var host=B.host,ori=B.ori,doc=new window.jspdf.jsPDF({orientation:ori,unit:'mm',format:'a4',compress:true});
    var PWmm=doc.internal.pageSize.getWidth(),PHmm=doc.internal.pageSize.getHeight(),M=MARGIN,curY=M,fresh=true;
    var blocks=[];
    [].forEach.call(host.children,function(c){
      if(c.classList.contains('kpr-body'))[].forEach.call(c.children,function(x){
        if(x.matches('.wrap,#main,[data-kpr-id="main"]'))[].forEach.call(x.children,function(y){blocks.push(y);});else blocks.push(x);});
      else blocks.push(c);});
    blocks=blocks.filter(function(b){return b.getBoundingClientRect().height>2;});
    for(var bi=0;bi<blocks.length;bi++){
      var el=blocks[bi];if(prog)prog(bi+1,blocks.length);
      var cv=await window.html2canvas(el,{scale:2,backgroundColor:'#ffffff',logging:false,useCORS:true,windowWidth:WID[ori]+40});
      var bx=el.getBoundingClientRect(),k=cv.width/bx.width,mm=(PWmm-2*M)/(WID[ori]*k);
      var rel=function(v){return Math.round((v-bx.top)*k);};
      var cuts=[].map.call(el.querySelectorAll('tr,li,p,h2,h3,.kpr-tw,.kpr-part,.card,.pk,.cd,.kpr-card,.rs,.sec-t,.step-head,.cond'),function(e){return rel(e.getBoundingClientRect().bottom);});
      [].forEach.call(el.children,function(e){cuts.push(rel(e.getBoundingClientRect().bottom));});
      /* 표 밖의 작은 덩어리(목록 줄·카드 등) 아래도 자를 수 있는 곳 */
      [].forEach.call(el.querySelectorAll('div,section,ul,ol,dl'),function(e){if(e.closest('table'))return;var r=e.getBoundingClientRect();if(r.height>6&&r.height<260)cuts.push(rel(r.bottom));});
      cuts=cuts.filter(function(c){return c>0&&c<cv.height;}).sort(function(a,b){return a-b;});
      var heads=[].map.call(el.querySelectorAll('table'),function(t){var th=t.tHead||(t.rows[0]&&t.rows[0].querySelector('th')?t.rows[0]:null);if(!th)return null;
        var r=th.getBoundingClientRect(),tr=t.getBoundingClientRect();return {top:rel(tr.top),bot:rel(tr.bottom),h0:rel(r.top),h1:rel(r.bottom)};}).filter(Boolean);
      var tws=[].map.call(el.querySelectorAll('.kpr-tw'),function(e){var r=e.getBoundingClientRect();return {top:rel(r.top),bot:rel(r.bottom)};});
      var hbots=heads.map(function(h){return h.h1;});
      cuts=cuts.filter(function(c){return hbots.indexOf(c)<0;}); /* 표 머리줄 바로 뒤에서는 자르지 않는다 */
      var bw=Math.round(bx.width*k),y=0;
      while(y<cv.height-2){
        var head=null;if(y>0)heads.forEach(function(h){if(y>=h.h1-1&&y<h.bot-4)head=h;});
        var headPx=head?head.h1-head.h0:0;
        var availPx=Math.floor((PHmm-M-curY)/mm)-headPx;
        var end,sc=1,fullPx0=Math.floor((PHmm-2*M)/mm)-headPx;
        /* 새 쪽에서 남은 분량(또는 열 묶음 하나)이 한 쪽보다 조금(30% 이내) 넘치면 살짝 줄여 한 쪽에 싣는다 — 두세 줄만 다음 쪽으로 넘어가지 않게 */
        var fitTo=0;
        if(fresh){if(cv.height-y>availPx&&cv.height-y<=fullPx0*1.3)fitTo=cv.height;
          tws.forEach(function(t){if(!fitTo&&Math.abs(t.top-y)<=fullPx0*0.2&&t.bot-y>availPx&&t.bot-y<=fullPx0*1.3)fitTo=t.bot;});}
        if(fitTo){end=fitTo;sc=availPx/(end-y);}
        else if(cv.height-y<=availPx)end=cv.height;
        else{
          end=0;cuts.forEach(function(c){if(c>y+20&&c<=y+availPx)end=Math.max(end,c);});
          var minOk=fresh?0:Math.min(availPx*0.5,(cv.height-y)*0.5);
          if(!end||end-y<minOk){if(!fresh){doc.addPage('a4',ori);curY=M;fresh=true;continue;}end=end||y+availPx;}
        }
        /* 열을 나눈 표 묶음은 남은 칸에 다 들어가지 않으면 새 쪽 맨 위에서 시작한다 */
        var fullPx=Math.floor((PHmm-2*M)/mm);
        if(sc===1)tws.forEach(function(t){if(t.top>y+4&&t.top<end&&t.bot>end&&!(fresh&&t.top-y<fullPx*0.2&&!tws.some(function(o){return o.top<t.top&&o.bot>y;})))end=Math.min(end,t.top);});
        if(end<=y+4){doc.addPage('a4',ori);curY=M;fresh=true;continue;}
        var hh=end-y,ph=hh+headPx,pc=document.createElement('canvas');pc.width=bw;pc.height=ph;var g=pc.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,bw,ph);
        if(head)g.drawImage(cv,0,head.h0,cv.width,headPx,0,0,cv.width,headPx);
        g.drawImage(cv,0,y,cv.width,hh,0,headPx,cv.width,hh);
        doc.addImage(pc.toDataURL('image/jpeg',0.92),'JPEG',M+(1-sc)*bw*mm/2,curY,bw*mm*sc,ph*mm*sc);
        curY+=ph*mm*sc+2.2;fresh=false;y=end;
        if(y<cv.height-2){doc.addPage('a4',ori);curY=M;fresh=true;}
      }
    }
    var N=doc.getNumberOfPages();
    for(var p=1;p<=N;p++){doc.setPage(p);doc.setFontSize(8);doc.setTextColor(130);doc.text(p+' / '+N,PWmm/2,PHmm-4,{align:'center'});}
    return {blob:doc.output('blob'),pages:N};
  }

  /* ── 바로 인쇄: 숨은 틀(iframe)에 인쇄용 화면만 넣고 인쇄 창을 연다 ── */
  function printNow(B){
    var css='';document.querySelectorAll('style').forEach(function(s){css+=s.textContent+'\n';});
    var links='';document.querySelectorAll('link[rel="stylesheet"]').forEach(function(l){links+='<link rel="stylesheet" href="'+esc(l.href)+'">';});
    var html='<!doctype html><html lang="ko" data-theme="light"><head><meta charset="utf-8"><title>'+esc(fileName().replace(/\.pdf$/,''))+'</title>'+links+
      '<style>'+css+'</style><style>@page{size:A4 '+(B.ori==='l'?'landscape':'portrait')+';margin:'+MARGIN+'mm}html,body{background:#fff!important;margin:0;padding:0}'+
      '.kpr-host{position:static!important;width:auto!important}thead{display:table-header-group}tr,.kpr-card,.pk,.cd{break-inside:avoid}.kpr-tw+.kpr-tw{break-before:page}'+
      '*{-webkit-print-color-adjust:exact;print-color-adjust:exact}</style></head><body><div class="kpr-host">'+B.host.innerHTML+'</div></body></html>';
    var f=document.createElement('iframe');f.setAttribute('aria-hidden','true');f.style.cssText='position:fixed;right:0;bottom:0;width:1px;height:1px;border:0;opacity:0';
    document.body.appendChild(f);
    var d=f.contentWindow.document;d.open();d.write(html);d.close();
    var go=function(){try{f.contentWindow.focus();f.contentWindow.print();}catch(e){alert('이 화면에서는 바로 인쇄를 쓸 수 없습니다. 「PDF 파일 받기」로 받은 뒤 인쇄해 주세요.');}
      setTimeout(function(){f.remove();},60000);};
    var w=f.contentWindow;if(w.document.fonts&&w.document.fonts.ready)w.document.fonts.ready.then(function(){setTimeout(go,300);});else setTimeout(go,800);
  }

  /* ── 화면: 단추와 출력 창 ── */
  var UICSS='#kprBtn{display:inline-flex;align-items:center;gap:6px;border:1.5px solid #0f2240;background:#fff;color:#0f2240;border-radius:999px;padding:9px 15px;font:700 14px/1 "Noto Sans KR","Malgun Gothic",sans-serif;cursor:pointer;box-shadow:0 4px 14px rgba(15,34,64,.22)}'+
    '#kprBtn svg{width:17px;height:17px}#kprBtn:hover{background:#f6efe0}'+
    '#kprFloat{position:fixed;left:14px;bottom:14px;z-index:2147482999}@media print{#kprFloat,#kprBtn,#kprPanel{display:none!important}}'+
    'html[data-theme="dark"] #kprBtn{background:#18264a;color:#fff;border-color:#cd9b34}'+
    '#kprPanel{position:fixed;inset:0;z-index:2147483600;background:rgba(10,20,41,.55);display:flex;align-items:center;justify-content:center;padding:16px;font-family:"Noto Sans KR","Malgun Gothic",sans-serif}'+
    '#kprPanel .bx{background:#fff;color:#14213a;border-radius:14px;max-width:460px;width:100%;padding:20px 20px 16px;box-shadow:0 18px 50px rgba(0,0,0,.3);max-height:92vh;overflow:auto}'+
    '#kprPanel h3{margin:0 0 4px;font-size:18px;color:#0f2240}#kprPanel .s{font-size:13px;color:#5b6680;margin:0 0 14px;line-height:1.6}'+
    '#kprPanel .lb{font-size:13px;font-weight:700;margin:0 0 6px}'+
    '#kprPanel .kseg{display:flex;border:1px solid #c9d0dc;border-radius:10px;overflow:hidden;margin-bottom:6px}'+
    '#kprPanel .kseg button{flex:1;border:0;background:#fff;padding:10px 4px;font-family:inherit;font-size:14px;font-weight:600;line-height:1.2;color:#0f2240;cursor:pointer}'+
    '#kprPanel .kseg button+button{border-left:1px solid #c9d0dc}#kprPanel .kseg button[aria-pressed="true"]{background:#0f2240;color:#fff}'+
    '#kprPanel .why{font-size:12.5px;color:#4a5670;background:#f3f5f9;border-radius:8px;padding:8px 10px;margin:0 0 14px;line-height:1.6}'+
    '#kprPanel .acts{display:flex;gap:8px;flex-wrap:wrap}'+
    '#kprPanel .acts button,#kprPanel .acts a{flex:1;min-width:130px;text-align:center;border-radius:10px;padding:12px 10px;font-family:inherit;font-size:15px;font-weight:700;line-height:1.2;cursor:pointer;text-decoration:none;border:1.5px solid #0f2240}'+
    '#kprPanel .pdf{background:#0f2240;color:#fff}#kprPanel .prt{background:#fff;color:#0f2240}#kprPanel .opn{background:#cd9b34;color:#0f2240;border-color:#cd9b34}'+
    '#kprPanel button:disabled{opacity:.55;cursor:wait}'+
    '#kprPanel .msg{font-size:13px;margin:12px 0 0;min-height:1em;color:#0f2240;line-height:1.6}'+
    '#kprPanel .tip{font-size:12px;color:#6b7690;margin:12px 0 0;line-height:1.6;border-top:1px dashed #d6dbe5;padding-top:10px}'+
    '#kprPanel .x{float:right;border:1px solid #c9d0dc;background:#fff;border-radius:8px;padding:5px 10px;font-family:inherit;font-size:13px;font-weight:600;color:#0f2240;cursor:pointer}';
  var ICON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/></svg>';

  var state={o:'auto'},lastUrl='';
  function open(){
    close();
    var p=document.createElement('div');p.id='kprPanel';p.setAttribute('role','dialog');p.setAttribute('aria-label','A4 출력');
    p.innerHTML='<div class="bx"><button class="x" data-k="x">닫기</button><h3>A4 출력 · PDF 받기</h3>'+
      '<p class="s">지금 화면에 보이는 비교 결과(고른 조건·정렬·펼친 표)를 A4 용지에 맞춰 만듭니다.</p>'+
      '<div class="lb">용지 방향</div><div class="kseg" data-k="ori"><button data-o="auto">자동 (추천)</button><button data-o="p">세로</button><button data-o="l">가로</button></div>'+
      '<div class="why" data-k="why">확인 중…</div>'+
      '<div class="acts"><button class="pdf" data-k="pdf">PDF 파일 받기</button><button class="prt" data-k="prt">바로 인쇄</button></div>'+
      '<div class="msg" data-k="msg" aria-live="polite"></div>'+
      '<div class="tip">추천: <b>PDF 파일 받기</b>로 저장한 뒤 열어서 인쇄하세요. 휴대폰은 받은 PDF를 열고 공유 › 인쇄(또는 카카오톡 「나와의 채팅」으로 PC에 보내 인쇄)하면 됩니다. PC는 「바로 인쇄」에서 프린터를 고르거나 「PDF로 저장」을 골라도 됩니다. 접혀 있는 내용은 펼친 뒤 출력해야 함께 나옵니다.<br>비교 자료는 사내 교육·상담 참고용입니다. 출력물은 상담 자리에서 함께 보며 설명하는 데 쓰고, 고객에게 파일로 보내거나 나눠 주지 마세요.</div></div>';
    document.body.appendChild(p);
    p.addEventListener('click',function(e){
      if(e.target===p){close();return;}
      var b=e.target.closest('button,a');if(!b)return;
      if(b.dataset.o){state.o=b.dataset.o;sync();return;}
      var k=b.dataset.k;if(k==='x')close();else if(k==='pdf')doPdf();else if(k==='prt')doPrint();
    });
    document.addEventListener('keydown',esc_);
    sync();
  }
  function esc_(e){if(e.key==='Escape')close();}
  function close(){var p=document.getElementById('kprPanel');if(p)p.remove();document.removeEventListener('keydown',esc_);}
  var THEME=null;
  function light(on){var r=document.documentElement;if(on){THEME=r.getAttribute('data-theme');r.setAttribute('data-theme','light');}else if(THEME!==null){r.setAttribute('data-theme',THEME);THEME=null;}}
  function withBuild(fn){light(true);var B;try{B=build(state.o);return fn(B);}finally{if(B&&!B.keep)B.host.remove();light(false);}}
  function sync(){
    var p=document.getElementById('kprPanel');if(!p)return;
    p.querySelectorAll('[data-o]').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.o===state.o));});
    var info=withBuild(function(B){return B;}),why=p.querySelector('[data-k="why"]');
    var a=info.auto==='l'?'가로':'세로',useO=state.o==='auto'?info.auto:state.o;
    var t=info.tables?('가장 넓은 표가 약 '+Math.round(info.need/MM)+'mm 입니다(세로 A4 안쪽 폭 190mm, 가로 277mm). '):'표가 없는 화면입니다. ';
    t+=state.o==='auto'?'그래서 <b>'+a+'</b>로 출력합니다.':'<b>'+(useO==='l'?'가로':'세로')+'</b>로 출력합니다'+(state.o!==info.auto?' (자동 판단은 '+a+')':'')+'.';
    if(info.need>WID[useO]*1.03)t+=' 한 쪽에 다 안 들어가는 표는 맨 앞 항목 열을 쪽마다 되풀이하며 열을 나눠 싣습니다.';
    why.innerHTML=t;
  }
  function msg(s){var m=document.querySelector('#kprPanel [data-k="msg"]');if(m)m.innerHTML=s;}
  function busy(on){document.querySelectorAll('#kprPanel .acts button,#kprPanel .kseg button').forEach(function(b){b.disabled=on;});}
  function dl(blob,name){
    if(lastUrl)try{URL.revokeObjectURL(lastUrl);}catch(e){}
    var u=URL.createObjectURL(blob);lastUrl=u;
    var a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();
    return u;
  }
  function doPdf(){
    busy(true);msg('PDF 만드는 중…');light(true);
    var B;try{B=build(state.o);}catch(e){light(false);busy(false);msg('출력 화면을 만들지 못했습니다. 다시 눌러 보세요.');return;}
    makePdf(B,function(i,n){msg('PDF 만드는 중… '+i+'/'+n);}).then(function(r){
      var name=fileName(),u=dl(r.blob,name);
      msg('<b>'+esc(name)+'</b> ('+(B.ori==='l'?'A4 가로':'A4 세로')+' '+r.pages+'쪽) 을 받았습니다. 다운로드 폴더를 확인하세요.<br>'+
        '<a class="opn" href="'+u+'" target="_blank" rel="noopener" download="'+esc(name)+'" style="display:inline-block;margin-top:8px;border:1.5px solid #cd9b34;background:#cd9b34;color:#0f2240;border-radius:10px;padding:9px 14px;font-weight:700;text-decoration:none">받은 PDF 다시 받기 · 열기</a>');

    },function(e){msg(e&&e.code==='lib'?'PDF 도구를 불러오지 못했습니다. 인터넷 연결을 확인하거나 「바로 인쇄」를 써 주세요.':'PDF를 만들지 못했습니다. 다시 눌러 보세요.');})
    .then(function(){B.host.remove();light(false);busy(false);});
  }
  function doPrint(){
    var ori=withBuild(function(B){printNow(B);return B.ori;});
    msg('인쇄 창을 열었습니다. 용지는 A4 '+(ori==='l'?'가로':'세로')+'로 맞춰 두었습니다. PDF로 저장하려면 프린터 고르는 칸에서 「PDF로 저장」을 고르세요.');

  }

  function mount(){
    if(!NAMES[PAGE])return;
    var st=document.createElement('style');st.textContent=UICSS;document.head.appendChild(st);
    var b=document.createElement('button');b.type='button';b.id='kprBtn';b.innerHTML=ICON+'A4 출력 · PDF';b.title='지금 화면을 A4 용지에 맞춰 PDF로 받거나 인쇄합니다';
    b.addEventListener('click',open);
    var nav=document.getElementById('kifNav');
    if(nav){b.style.boxShadow='0 4px 14px rgba(15,34,64,.28)';nav.appendChild(b);}
    else{var f=document.createElement('div');f.id='kprFloat';f.appendChild(b);document.body.appendChild(f);}
  }
  window.KIFPRINT={ver:VER,open:open,build:function(o){light(true);try{var B=build(o||'auto');B.keep=1;return B;}finally{light(false);}},pdf:makePdf,fileName:fileName};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(mount,0);});else setTimeout(mount,0);
})();
