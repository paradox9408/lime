var API='__API__';
var MODE='login',CH=[],TOK=null,D=null,LV=null,NEWS=null,DONE=[false,false,false],SETUP=false,PIN1=null,BUSY=false,liveTimer=null;
var COLS=['#0E8A3E','#3BE477','#A3EFBC','#9AA1AB','#C3C8CF','#E2E5E9','#EEF0F2'];
var TT={home:'포트폴리오',stk:'종목',ast:'자산',cal:'일정',nws:'뉴스'};
function $(i){return document.getElementById(i)}
function sget(k){try{return localStorage.getItem(k)}catch(e){return null}}
function sjson(k){try{return JSON.parse(sget(k)||'null')}catch(e){return null}}
function sset(k,v){try{if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){}}
function f(n,d){d=d==null?2:d;if(n==null||!isFinite(n))return '-';return Number(n).toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d})}
function sg(n){return n>0?'+':n<0?'−':''}
function c(n){return n>0?'up':n<0?'dn':''}
function ar(n){return n>0?'▲':n<0?'▼':''}
function pc(n,d){return n==null||!isFinite(n)?'-':sg(n)+Math.abs(n).toFixed(d==null?1:d)+'%'}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(x){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[x]})}
function toast(m){var t=$('toast');t.textContent=m;t.classList.add('on');clearTimeout(t._h);t._h=setTimeout(function(){t.classList.remove('on')},2600)}

/* ---------- API ---------- */
function api(a,q){var u=API+'?a='+a+'&t='+encodeURIComponent(TOK||'')+(q||'')+'&_='+Date.now();
  return fetch(u,{credentials:'omit'}).then(function(r){return r.json()}).then(chk)}
function post(o){o.t=TOK;return fetch(API,{method:'POST',credentials:'omit',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(o)}).then(function(r){return r.json()}).then(chk)}
function chk(j){if(j&&j.auth===false){logout(true);throw new Error('auth')}return j}
function logout(exp){MODE='login';CH=[];$('ob').classList.remove('chg');TOK=null;sset('lime_t',null);sset('lime_wl',null);sset('lime_wh',null);sset('lime_dx',null);DX=null;WL=null;WH=null;wpre=0;showOb();if(exp)$('obM').textContent='다시 로그인해 주세요';}

/* ---------- 로그인 ---------- */
function showOb(){var o=$('ob');o.classList.remove('off');$('obk').value='';pinIn($('obk'),true);$('obM').textContent='';
  fetch(API+'?a=ping&_='+Date.now(),{credentials:'omit'}).then(function(r){return r.json()}).then(function(j){SETUP=!!(j&&j.setup);
    if(SETUP){$('obP').innerHTML='처음이에요! <b>사용할 비밀번호 6자리</b>를 정해 주세요';$('obS').textContent='이 비밀번호로만 열 수 있어요. 잊지 않게 기억해 두세요';}
    else{$('obP').innerHTML='급할 것 없어요, <b>긴 항해니까</b>';$('obS').textContent='비밀번호 6자리';}
  }).catch(function(){$('obM').textContent='서버에 연결하지 못했어요';});
  setTimeout(function(){$('obk').focus()},200);}
function pinIn(el,silent){el.value=el.value.replace(/\D/g,'').slice(0,6);var n=el.value.length;
  [].forEach.call(document.querySelectorAll('#pin i'),function(d,i){d.classList.toggle('on',i<n)});
  if(!silent&&n===6&&!BUSY){var v=el.value;setTimeout(function(){pinDone(v)},150)}}
function shake(m){var p=$('pin');p.classList.remove('sh');void p.offsetWidth;p.classList.add('sh');$('obM').textContent=m||'';$('obk').value='';pinIn($('obk'),true)}
function openSet(){pushState();$('md2').classList.add('on')}
function startChg(){$('md2').classList.remove('on');MODE='chg';CH=[];var o=$('ob');o.classList.add('chg');o.classList.remove('off');$('obP').innerHTML='<b>현재 비밀번호</b>를 입력해 주세요';$('obS').textContent='비밀번호 변경';$('obM').textContent='';$('obk').value='';pinIn($('obk'),true);setTimeout(function(){$('obk').focus()},200)}
function closeChg(){MODE='login';CH=[];var o=$('ob');o.classList.remove('chg');o.classList.add('off');$('obk').blur()}
function chgDone(v){var k=$('obk');
  if(CH.length===0){CH=[v];$('obP').innerHTML='<b>새 비밀번호</b> 6자리를 입력해 주세요';k.value='';pinIn(k,true);$('obM').textContent='';return}
  if(CH.length===1){if(v===CH[0]){shake('지금 비밀번호와 다른 숫자로 정해 주세요');return}CH.push(v);$('obP').innerHTML='한 번 더 <b>새 비밀번호</b>를 입력해 주세요';k.value='';pinIn(k,true);$('obM').textContent='';return}
  if(v!==CH[1]){CH=[CH[0]];shake('새 비밀번호가 서로 달라요. 다시 입력해 주세요');$('obP').innerHTML='<b>새 비밀번호</b> 6자리를 입력해 주세요';return}
  BUSY=true;$('obM').style.color='var(--mu)';$('obM').textContent='바꾸는 중…';
  post({a:'chpin',cur:CH[0],nw:v}).then(function(j){BUSY=false;$('obM').style.color='';
    if(j.ok){closeChg();toast('비밀번호를 바꿨어요')}
    else{CH=[];shake(j.err||'다시 시도해 주세요');$('obP').innerHTML='<b>현재 비밀번호</b>를 입력해 주세요'}
  }).catch(function(e){BUSY=false;$('obM').style.color='';if(e.message!=='auth'){CH=[];shake('서버에 연결하지 못했어요');$('obP').innerHTML='<b>현재 비밀번호</b>를 입력해 주세요'}})}
function pinDone(v){if(MODE==='chg')return chgDone(v);
  if(SETUP&&!PIN1){PIN1=v;$('obP').innerHTML='한 번 더 <b>같은 6자리</b>를 입력해 주세요';$('obk').value='';pinIn($('obk'),true);$('obM').textContent='';return}
  if(SETUP&&PIN1&&PIN1!==v){PIN1=null;shake('두 번 입력한 숫자가 달라요. 처음부터 다시 정해 주세요');$('obP').innerHTML='처음이에요! <b>사용할 비밀번호 6자리</b>를 정해 주세요';return}
  BUSY=true;$('obM').style.color='var(--mu)';$('obM').textContent='확인 중…';
  post({a:'login',pin:v}).then(function(j){BUSY=false;$('obM').style.color='';
    if(j.ok&&j.t){TOK=j.t;sset('lime_t',TOK);PIN1=null;$('obk').blur();$('ob').classList.add('off');if(j.first)toast('비밀번호를 정했어요');showQuote(pickQuote());reloadAll(false);startLive();}
    else shake(j.err||'다시 시도해 주세요');
  }).catch(function(){BUSY=false;$('obM').style.color='';shake('서버에 연결하지 못했어요')});}

/* ---------- 불러오기 ---------- */
function setStt(t,stale){var e=$('stt');e.innerHTML='<i class="lv"></i>'+t;e.classList.toggle('st',!!stale)}
function showErr(t,s){$('errT').textContent=t;$('errS').textContent=s||'';$('err').classList.add('on')}
function reloadAll(fresh){if(!TOK)return;if(fresh){if($('p_cal').classList.contains('on'))loadCal(true);else CAL=null;if(SEG==='watch')loadWatch()}var ph=$('ph'),rf=$('rf');if(!D)ph.classList.add('ld');rf.classList.add('spin');$('err').classList.remove('on');
  api('data',fresh?'&fresh=1':'').then(function(j){if(!j.ok)throw new Error(j.err||'data');D=j.d;DONE=(D.plan&&D.plan.done)||DONE;sset('lime_d',JSON.stringify(D));render();return live()})
  .catch(function(e){if(e.message==='auth')return;if(D){render();showErr('데이터를 못 불러왔어요','마지막 값('+(D.asOf||'')+')을 보여주는 중이에요');setStt((D.asOf||'')+' 기준 · 지연',true)}else showErr('서버에 연결하지 못했어요','인터넷 연결을 확인하고 다시 시도해 주세요')})
  .then(function(){ph.classList.remove('ld');rf.classList.remove('spin')});}
function quick(){if(!TOK)return Promise.resolve();if((SEG==='watch'&&$('p_stk').classList.contains('on'))||(SEG==='hlt'&&HSEG==='watch'&&$('p_stk').classList.contains('on')))loadWatch();if($('p_cal').classList.contains('on')&&!CAL)loadCal();reloadAll(false);return new Promise(function(r){var t=setInterval(function(){if(!$('rf').classList.contains('spin')){clearInterval(t);r()}},150)})}
(function(){var sc=$('sc'),pt=$('ptr'),y0=null,dy=0,busy=false,TH=70;
  sc.addEventListener('touchstart',function(e){if(busy||sc.scrollTop>0||document.querySelector('.md.on')){y0=null;return}y0=e.touches[0].clientY;dy=0},{passive:true});
  sc.addEventListener('touchmove',function(e){if(y0===null)return;if(window._hsw){y0=null;pt.style.height='0';return}dy=e.touches[0].clientY-y0;if(dy<=0||sc.scrollTop>0){dy=0;pt.style.height='0';return}
    e.preventDefault();var h=Math.min(110,dy*0.5);pt.style.transition='none';pt.style.height=h+'px';pt.classList.toggle('rdy',h>=TH*0.8);var r=h/(TH*0.8);[].forEach.call(pt.children,function(d,i){d.classList.toggle('on',r>(i+0.6)/3)})},{passive:false});
  sc.addEventListener('touchend',function(){if(y0===null)return;y0=null;pt.style.transition='';
    if(dy*0.5>=TH*0.8){busy=true;pt.style.height='52px';pt.classList.add('spin');var t0=Date.now();
      function stop(){busy=false;pt.classList.remove('spin','rdy');pt.style.height='0';[].forEach.call(pt.children,function(d){d.classList.remove('on')})}
      quick().then(function(){var el=Date.now()-t0;setTimeout(stop,el<900?900-el:(900-el%900)%900)},function(){setTimeout(stop,900)})}else{pt.style.height='0';pt.classList.remove('rdy');[].forEach.call(pt.children,function(d){d.classList.remove('on')})}})})();
(function(){var sc=$('sc'),ORD=['home','stk','ast','cal','nws'],st=null,pend=null;
  function flush(){if(pend){clearTimeout(pend.t);var f=pend.fn;pend=null;f()}}
  function clr(p){p.style.transition='';p.style.transform='';p.style.opacity=''}
  sc.addEventListener('touchstart',function(e){flush();var t=e.target;if(document.querySelector('.md.on')||t.closest('.sw,.spk,.sgc,.mcw,.mc,.chips,.tk,.seg,.spm,.lad')){st=null;return}
    var cur=document.querySelector('.pg.on');st={x:e.touches[0].clientX,y:e.touches[0].clientY,t:Date.now(),ax:null,cur:cur,i:ORD.indexOf(cur.id.slice(2)),dx:0,W:sc.clientWidth}},{passive:true});
  sc.addEventListener('touchmove',function(e){if(!st)return;var dx=e.touches[0].clientX-st.x,dy=e.touches[0].clientY-st.y;
    if(st.ax===null){if(Math.abs(dx)>Math.abs(dy)&&Math.abs(dx)>3)e.preventDefault();if(Math.abs(dx)<10&&Math.abs(dy)<10)return;st.ax=Math.abs(dx)>Math.abs(dy)*1.2?'x':'y';if(st.ax==='y'){st=null;return}window._hsw=true}
    e.preventDefault();var j=st.i+(dx<0?1:-1),edge=j<0||j>=ORD.length,v=edge?dx*0.2:dx*0.85;st.dx=dx;
    st.cur.style.transition='none';st.cur.style.transform='translateX('+v+'px)';st.cur.style.opacity=String(1-Math.min(Math.abs(v)/st.W,1)*0.7)},{passive:false});
  sc.addEventListener('touchend',function(){if(!st||st.ax!=='x'){st=null;window._hsw=false;return}
    var s=st;st=null;window._hsw=false;var dir=s.dx<0?1:-1,j=s.i+dir,v=Math.abs(s.dx)/Math.max(1,Date.now()-s.t),ok=j>=0&&j<ORD.length&&(Math.abs(s.dx)>s.W*0.25||(v>0.4&&Math.abs(s.dx)>40));
    if(ok){s.cur.style.transition='transform .14s ease-in,opacity .14s ease-in';s.cur.style.transform='translateX('+(-dir*s.W*0.35)+'px)';s.cur.style.opacity='0';
      var fin=function(){clr(s.cur);go(ORD[j]);var np=$('p_'+ORD[j]);np.classList.remove('inL','inR');void np.offsetWidth;np.classList.add(dir>0?'inR':'inL')};
      pend={fn:fin,t:setTimeout(function(){pend=null;fin()},140)}}
    else{s.cur.style.transition='transform .2s ease,opacity .2s ease';s.cur.style.transform='translateX(0)';s.cur.style.opacity='1';var fb=function(){clr(s.cur)};pend={fn:fb,t:setTimeout(function(){pend=null;fb()},200)}}},{passive:true})})();
var liveBusy=0;function live(){if(!TOK||!D||liveBusy)return Promise.resolve();liveBusy=1;return api('live').then(function(j){liveBusy=0;if(j.ok){LV=j.d;render();
    if(LV.n)setStt('실시간 '+LV.at+' · USD/KRW '+f(LV.fx||D.fx,1));else setStt((D.asOf||'')+' 기준 · 시세 지연',true)}})
  .catch(function(e){liveBusy=0;if(e.message!=='auth')setStt((D.asOf||'')+' 기준 · 지연',true)})}
function liveGap(){return LV&&LV.ms&&LV.ms.s==='regular'?20000:60000}
function startLive(){clearTimeout(liveTimer);(function tick(){liveTimer=setTimeout(function(){if(document.visibilityState==='visible')live().then(tick,tick);else tick()},liveGap())})()}
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible'&&TOK&&D)live()});

/* ---------- 계산 ---------- */
function model(){var q=(LV&&LV.q)||{},H=D.hold.map(function(h){var L=q[h.t],p=L?L.c:h.p,dp,d;
    if(L){dp=L.dp;d=L.d}else if(h.prev){d=h.p-h.prev;dp=d/h.prev*100}else{d=0;dp=0}
    var val=h.q*p,pl=val-h.cost;return Object.assign({},h,{p:p,dc:dp||0,dd:d||0,val:val,pl:pl,ret:h.cost?pl/h.cost:0,day:h.q*(d||0)})});
  var tv=H.reduce(function(a,h){return a+h.val},0),tc=H.reduce(function(a,h){return a+h.cost},0),day=H.reduce(function(a,h){return a+h.day},0);
  H.forEach(function(h){h.w=tv?h.val/tv:0});H.sort(function(a,b){return b.val-a.val});
  var fx=(LV&&LV.fx)||D.fx,idx=(LV&&LV.idx)||D.idx||{};
  return {H:H,tv:tv,tc:tc,pl:tv-tc,ret:tc?(tv-tc)/tc:0,day:day,dayP:(tv-day)?day/(tv-day)*100:0,fx:fx,idx:idx}}

/* ---------- 렌더 ---------- */
var M=null;
function render(){if(!D)return;M=model();renderHome();renderStocks();renderHealth();if(NEWS)renderNews();if(!wpre){wpre=1;setTimeout(function(){loadWatch();if(HSEG==='watch')loadWH()},600)}}
function renderHome(){var m=M;
  $('hV').textContent='$'+f(m.tv);$('hK').textContent='약 '+Math.round(m.tv*m.fx/1e4).toLocaleString()+'만 원';
  $('hC').innerHTML='<b>'+pc(m.ret*100)+'</b><span>오늘 '+pc(m.dayP)+'</span>';$('hL').textContent=PRIV?'총 수익률':'총 평가금액';
  var hp=$('hP');hp.innerHTML='수익 '+(m.pl>=0?'▲':'▼')+' <span class="amt">$'+f(Math.abs(m.pl),0)+'</span>&nbsp;'+pc(m.ret*100);hp.className='pill '+(m.pl>=0?'pu':'pd');
  var ms=LV&&LV.ms,sl=!ms?'':ms.s==='regular'?'정규장 · 실시간':ms.s==='pre-market'?'프리장 · 전일 종가 기준':ms.s==='post-market'?'애프터 · 정규장 종가 기준':ms.hol?'휴장 · '+ms.hol:'장 마감 · 종가 기준';
  $('hD').innerHTML=(ms&&ms.s==='regular'?'오늘':'전일')+' <b class="'+(m.day>=0?'tu':'td')+'">'+ar(m.day)+' <span class="amt">$'+f(Math.abs(m.day),0)+'</span>&nbsp;'+pc(m.dayP)+'</b>'+(sl?'<span class="ses'+(ms.s==='regular'?' on':'')+'">'+sl+'</span>':'');
  heat();accounts(m);goal(m);ygCard();savCard();budCard();badgeCard();
  spark(m);
  var x=m.idx;function ix(id,o,dg){$(id).textContent=o&&o.p?f(o.p,dg):'-';var e=$(id+'c');if(o&&o.cp!=null){e.className=c(o.cp);e.textContent=ar(o.cp)+' '+Math.abs(o.cp*100).toFixed(1)+'%'}}
  ix('iN',x.ndx,0);ix('iS',x.spx,0);ix('iV',x.vix,1);
  if(x.vix&&x.vix.p){var v=x.vix.p,md=v<15?'평온':v<20?'보통':v<30?'불안':'공포';$('iV').innerHTML=f(v,1)+' <span class="mood">'+md+'</span>'}
  $('iF').textContent=f(m.fx,1);
  plan();ruleCard();weights()}
function won(n){n=Math.round(n);return Math.abs(n)>=1e8?parseFloat((n/1e8).toFixed(2))+'억 원':Math.round(n/1e4).toLocaleString()+'만 원'}
var POPEN={},PA=null,PI=null;
function penCalc(a){var v=a.cash,c=a.cash,inv=0,d=0;a.items.forEach(function(x){var p=x.p||x.avg,val=x.q*p;v+=val;c+=x.q*x.avg;inv+=x.q*x.avg;if(x.p&&x.dp!=null)d+=val-val/(1+x.dp)});return {v:v,c:c,pl:v-c,ret:inv?(v-c)/inv:0,d:d,dp:v-d?d/(v-d):0}}
function accounts(m){var P=D.pen;if(!P||!P.length){$('accW').style.display='none';return}$('accW').style.display='';ptcRender();
  var us=m.tv*m.fx,usd=m.day*m.fx,rows=[{n:'미국주식',co:'미래에셋',v:us,ret:m.ret,dp:m.dayP/100,col:'#3BE477'}],cols=['#191F28','#8B95A1','#B8BEC7'];
  P.forEach(function(a,i){var k=penCalc(a);rows.push({n:a.n,co:a.co,v:k.v,ret:k.ret,dp:k.dp,col:cols[i%3],a:a,k:k})});
  var tot=rows.reduce(function(s,r){return s+r.v},0),td=usd+rows.slice(1).reduce(function(s,r){return s+r.k.d},0);
  $('accTot').innerHTML='<b>'+won(tot)+'</b><span class="'+c(td)+'">오늘 '+(td>=0?'+':'−')+won(Math.abs(td)).replace(' 원','')+'</span>';$('accT').textContent='환율 '+f(m.fx,0)+'원 기준';
  $('accBar').innerHTML=rows.map(function(r){return '<span style="flex:'+(r.v/tot*100).toFixed(2)+';background:'+r.col+'"></span>'}).join('');
  $('accL').innerHTML=rows.map(function(r,i){var head='<div class="ar"'+(r.a?' onclick="POPEN[\''+r.n+'\']=!POPEN[\''+r.n+'\'];accounts(M)"':'')+'><i style="background:'+r.col+'"></i><div class="an"><b>'+r.n+'</b><span>'+r.co+' · '+(r.v/tot*100).toFixed(1)+'%</span></div><div class="av"><b>'+won(r.v)+'</b><span><em class="'+c(r.ret)+'">'+pc(r.ret*100)+'</em> · 오늘 <em class="'+c(r.dp)+'">'+pc(r.dp*100)+'</em></span></div></div>';
    if(!r.a||!POPEN[r.n])return head;
    return head+'<div class="ad">'+r.a.items.map(function(x){var p=x.p||x.avg;return '<div class="ai"><div><b>'+esc(x.nm)+'</b><span>'+x.q+'주 · 평단 '+Math.round(x.avg).toLocaleString()+'원'+(x.p?'':' · 시세 대기')+'</span></div><div class="av"><b>'+Math.round(x.q*p).toLocaleString()+'원</b><span class="'+c(p-x.avg)+'">'+pc((p/x.avg-1)*100)+'</span></div></div>'}).join('')+
      (r.a.cash?'<div class="ai"><div><b>현금</b><span>대기 자금</span></div><div class="av"><b>'+Math.round(r.a.cash).toLocaleString()+'원</b></div></div>':'')+'<button class="pedit" onclick="penOpen(\''+r.n+'\')">잔고 수정</button></div>'}).join('')}
function ptcCalc(t){var p=Math.min(t.pen,6e6),e=p+Math.min(t.irp,9e6-p),r=t.hi?0.132:0.165;return {e:e,ref:e*r,left:9e6-e,r:r}}
function ptcRender(){var t=D.ptc||{y:new Date().getFullYear(),pen:0,irp:0,hi:false},b=$('ptc');if(!D.pen){b.style.display='none';return}b.style.display='';var k=ptcCalc(t),now=new Date(),end=new Date(t.y,11,31),dd=Math.ceil((end-now)/864e5);
  var pw=Math.min(t.pen,6e6)/9e6*100,iw=(k.e-Math.min(t.pen,6e6))/9e6*100;
  b.innerHTML='<div class="ptch"><b>'+t.y+' 연금 세액공제</b><span>'+(dd>=0?'12/31 마감 · D-'+dd:'마감')+'</span></div><div class="ptb"><i style="width:'+pw.toFixed(1)+'%"></i><i class="irp" style="width:'+iw.toFixed(1)+'%"></i><em style="left:66.67%"></em></div>'+
    '<div class="ptl"><span>'+(t.pen||t.irp?Math.round(k.e/1e4).toLocaleString()+'만 / 900만 원':'눌러서 올해 납입액 입력')+'</span><span>예상 환급 <b>'+Math.round(k.ref/1e4).toLocaleString()+'만 원</b></span></div>'+
    (k.left>0&&(t.pen||t.irp)?'<p class="ptn">'+Math.round(k.left/1e4).toLocaleString()+'만 원 더 넣으면 최대 '+Math.round(k.left*k.r/1e4).toLocaleString()+'만 원 더 환급'+(t.pen>=6e6?' · 연금저축은 한도 다 찼으니 IRP로':'')+'</p>':'')}
function ptcOpen(){var t=D.ptc||{y:new Date().getFullYear(),pen:0,irp:0,hi:false};$('tH').textContent=(t.y||'')+'년 연금 납입액';$('tP').value=t.pen||'';$('tI').value=t.irp||'';tSel(String(!!t.hi));$('md6').classList.add('on')}
function tSel(v){[].forEach.call($('tS').children,function(x){x.classList.toggle('on',x.dataset.v===v)});$('tS').dataset.v=v}
$('tS').onclick=function(e){var b=e.target.closest('button');if(b)tSel(b.dataset.v)};
function ptcGo(){var b=$('tGo');b.disabled=true;post({a:'ptcset',pen:String($('tP').value).replace(/[^\d]/g,'')||0,irp:String($('tI').value).replace(/[^\d]/g,'')||0,hi:$('tS').dataset.v}).then(function(j){b.disabled=false;if(j.ok){$('md6').classList.remove('on');toast(j.msg);reloadAll(true)}else toast(j.err||'저장 실패')}).catch(function(e){b.disabled=false;if(e.message!=='auth')toast('저장하지 못했어요')})}
function penOpen(n){PA=D.pen.filter(function(a){return a.n===n})[0];if(!PA)return;$('pH').textContent=n+' 잔고 수정';
  var its=PA.items.map(function(x){return [x.code,x.nm]}).concat([['현금','현금']]);
  $('pSel').innerHTML=its.map(function(x,i){return '<button type="button" data-v="'+esc(x[0])+'"'+(i===0?' class="on"':'')+'>'+esc(x[1].replace('TIGER ',''))+'</button>'}).join('');pPick(its[0][0]);$('md4').classList.add('on')}
function pPick(code){PI=code;var cash=code==='현금',x=PA.items.filter(function(y){return y.code===code})[0];$('pAW').style.display=cash?'none':'';$('pQL').textContent=cash?'현금 (원)':'보유 수량';
  $('pQ').value=cash?Math.round(PA.cash):(x?x.q:'');$('pA').value=x?Math.round(x.avg):''}
$('pSel').onclick=function(e){var b=e.target.closest('button');if(!b)return;[].forEach.call(this.children,function(x){x.classList.toggle('on',x===b)});pPick(b.dataset.v)};
function penGo(){var b=$('pGo');b.disabled=true;post({a:'penset',acc:PA.n,code:PI,q:$('pQ').value,avg:$('pA').value}).then(function(j){b.disabled=false;if(j.ok){$('md4').classList.remove('on');toast(j.msg);reloadAll(true)}else toast(j.err||'저장 실패')}).catch(function(e){b.disabled=false;if(e.message!=='auth')toast('저장하지 못했어요')})}
var PRIV=sget('lime_priv')==='1';function applyPriv(){$('ph').classList.toggle('priv',PRIV);var e=$('eye');if(e)e.innerHTML=PRIV?'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 5.1A10 10 0 0 1 12 5c5 0 9 4.5 10 7a12 12 0 0 1-2.5 3.6M6.6 6.6A12 12 0 0 0 2 12c1 2.5 5 7 10 7 1.6 0 3.1-.4 4.4-1.1"/></svg>':'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12c1-2.5 5-7 10-7s9 4.5 10 7c-1 2.5-5 7-10 7S3 14.5 2 12z"/><circle cx="12" cy="12" r="3"/></svg>'}
function togPriv(e){if(e)e.stopPropagation();PRIV=!PRIV;sset('lime_priv',PRIV?'1':'0');applyPriv();if(M)renderHome();toast(PRIV?'홈 카드를 접었어요':'홈 카드를 펼쳤어요')}
/* 목표 자산 */
var GR=+(sget('lime_gr')||0)||null;
function penSum(){var t=0;(D.pen||[]).forEach(function(a){t+=a.cash;a.items.forEach(function(x){t+=x.q*(x.p||x.avg)})});return t}
function fvAt(pv,pmt,i,n){var g=Math.pow(1+i,n);return pv*g+(i?pmt*(g-1)/i:pmt*n)}
function ymTxt(n){var d=new Date();d.setMonth(d.getMonth()+n);return d.getFullYear()+'년 '+(d.getMonth()+1)+'월'}
function goal(m){var w=$('goalW'),g=D.goal;
  if(!g){w.innerHTML='<button class="gnone" onclick="goalOpen()"><span><svg class="si" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></svg></span><div><b>목표 자산을 정해보세요</b><small>언제까지 얼마 모을지 정하면 진행률과 예상 도달 시점을 보여줘요</small></div><em>›</em></button>';return}
  var r=(GR||g.r||8)/100,i=Math.pow(1+r,1/12)-1,cur=m.tv*m.fx+(g.pen?penSum():0)+savTot(),p=cur/g.amt,now=new Date(),y=+g.dt.slice(0,4),mo=+g.dt.slice(5,7),left=(y-now.getFullYear())*12+(mo-1-now.getMonth());
  var mon=(g.mon||0)*1e4,n=null;for(var k=0;k<=600;k++){if(fvAt(cur,mon,i,k)>=g.amt){n=k;break}}
  var need=left>0?(g.amt-cur*Math.pow(1+i,left))*i/(Math.pow(1+i,left)-1):null;
  var h='<div class="sh"><h2>목표 자산</h2><button class="gedit" onclick="goalOpen()">수정</button></div>'+
    '<div class="gtop"><b>'+won(cur)+'</b><span>/ '+won(g.amt)+'</span><em>'+(p*100).toFixed(1)+'%</em></div>'+
    '<div class="gbar"><i style="width:'+Math.min(100,p*100).toFixed(1)+'%"></i>'+[25,50,75].map(function(q){return '<s style="left:'+q+'%"></s>'}).join('')+'</div>'+
    '<div class="gsub"><span>목표 '+y+'.'+('0'+mo).slice(-2)+(left>0?' · '+left+'개월 남음':' · 기한 지남')+'<button class="glk" onclick="goalOpen()">수정</button></span><span>'+gMix(m,g)+'</span></div>';
  h+='<div class="gcalc">';
  if(p>=1)h+='<p>'+IC('trophy',15)+'목표를 달성했어요! 새 목표를 정해보세요</p>';
  else{
    if(mon>0)h+='<p>매달 <b>'+f(g.mon,0)+'만 원</b> 넣으면 <b>'+(n===null?'50년 이상':ymTxt(n))+'</b> 도달'+(n!==null&&left>0?' <em class="'+(n<=left?'up':'dn')+'">'+(n<=left?'목표보다 '+(left-n)+'개월 빨라요':(n-left)+'개월 늦어요')+'</em>':'')+'</p>';
    if(need!==null)h+='<p>기한에 맞추려면 매달 <b>'+(need<=0?'추가 투자 없이도 가능':'약 '+Math.ceil(need/1e4).toLocaleString()+'만 원')+'</b></p>';
  }
  h+='<div class="grc">'+[5,8,12].map(function(x){return '<button class="'+(Math.round(r*100)===x?'on':'')+'" onclick="GR='+x+';sset(\'lime_gr\',\''+x+'\');goal(M)">연 '+x+'%</button>'}).join('')+'<span>가정 수익률</span></div></div>';
  w.innerHTML=h}
function goalOpen(){var g=D.goal||{};$('gA').value=fw(g.amt);$('gD').value=g.dt||((new Date().getFullYear()+5)+'-12');$('gM').value=fw((g.mon||0)*1e4);gpSel(String(g.pen!==false));$('md7').classList.add('on')}
function gpSel(v){[].forEach.call($('gP').children,function(x){x.classList.toggle('on',x.dataset.v===v)});$('gP').dataset.v=v}
$('gP').onclick=function(e){var b=e.target.closest('button');if(b)gpSel(b.dataset.v)};
function goalGo(){var b=$('gGo'),a=wv($('gA').value);if(!(a>0)){toast('목표 금액을 넣어주세요');return}b.disabled=true;
  post({a:'goalset',amt:a,dt:$('gD').value,mon:wv($('gM').value)/1e4,pen:$('gP').dataset.v,r:GR||8}).then(function(j){b.disabled=false;if(j.ok){$('md7').classList.remove('on');toast(j.msg);reloadAll(true)}else toast(j.err||'저장 실패')}).catch(function(e){b.disabled=false;if(e.message!=='auth')toast('저장하지 못했어요')})}

/* 뱃지 */
function bdate(s){var p=s.split('-');return p[0]+'.'+p[1]+'.'+p[2]}
function openBadges(){var B=D&&D.badge;$('md8').classList.add('on');if(!B){$('bgrid').innerHTML='<p class="empty">뱃지 정보를 불러오는 중이에요</p>';return}
  var got=B.got||{},L=B.list.slice(),seen={};try{(JSON.parse(sget('lime_bseen')||'[]')).forEach(function(x){seen[x]=1})}catch(e){}
  var E=L.filter(function(b){return got[b.id]}).sort(function(a,b){return got[b.id]<got[a.id]?-1:1}),N=L.filter(function(b){return !got[b.id]}).sort(function(a,b){return b.prog-a.prog});
  $('bSub').textContent=E.length+'개 획득 · 다음 뱃지까지 '+(N[0]?Math.round(N[0].prog*100)+'%':'-');
  $('bgrid').innerHTML=E.map(function(b){return '<div class="bd on'+(seen[b.id]?'':' nw')+'"><i>'+b.ic+'</i><b>'+esc(b.nm)+'</b><small>'+bdate(got[b.id])+'</small></div>'}).join('')+
    N.map(function(b){return '<div class="bd"><i>'+b.ic+'</i><b>'+esc(b.nm)+'</b><div class="bp"><s style="width:'+Math.round(b.prog*100)+'%"></s></div><small>'+esc(b.note)+'</small></div>'}).join('');
  sset('lime_bseen',JSON.stringify(Object.keys(got)));$('bcard').style.display='none'}
function badgeCard(){var B=D&&D.badge;if(!B)return;var got=B.got||{},seen={};try{(JSON.parse(sget('lime_bseen')||'null')||Object.keys(got)).forEach(function(x){seen[x]=1})}catch(e){}
  if(sget('lime_bseen')===null){sset('lime_bseen',JSON.stringify(Object.keys(got)));return}
  var now=Date.now(),nw=B.list.filter(function(b){return got[b.id]&&!seen[b.id]&&now-new Date(got[b.id]).getTime()<8*864e5});
  if(!nw.length){$('bcard').style.display='none';return}$('bcT').textContent='새 뱃지: '+nw.map(function(b){return b.ic+' '+b.nm}).join(', ');$('bcard').style.display=''}
function heat(){var a=(LV&&LV.sec)||[],w=$('heat');if(!a.length){w.parentNode.style.display='none';return}w.parentNode.style.display='';
  a=a.slice().sort(function(x,y){return y[2]-x[2]});
  w.innerHTML=a.map(function(x){var d=x[2],k=Math.min(Math.abs(d)/3,1),al=(0.12+k*0.78).toFixed(2),bg=d>=0?'rgba(240,68,82,'+al+')':'rgba(49,130,246,'+al+')';
    return '<div class="ht'+(k>0.5?' dk':'')+'" style="background:'+bg+'"><b>'+x[1]+'</b><span>'+(d>0?'+':'')+d.toFixed(2)+'%</span><small>'+x[0]+'</small></div>'}).join('')}
var SPM='v';
$('spm').onclick=function(e){var b=e.target.closest('button');if(!b)return;SPM=b.dataset.v;[].forEach.call(this.children,function(x){x.classList.toggle('on',x===b)});spark(M)};
function sparkCmp(){var C=D.cmp,bn=C&&C[SPM],nm=SPM==='q'?'QQQ':'SPY';var svg=$('spks'),W=300,H=64;
  if(!C||!bn||C.me.length<2){svg.innerHTML='';$('spA').textContent='';$('spB').textContent='';$('spM').textContent=nm+' 비교 데이터를 준비 중이에요';return}
  var me=C.me,all=me.concat(bn.filter(function(x){return x!=null})),mn=Math.min.apply(0,all.concat([0])),mx=Math.max.apply(0,all.concat([0])),rg=(mx-mn)||1;
  function Y(v){return 6+(1-(v-mn)/rg)*(H-12)}function X(i){return i/(me.length-1)*W}
  function pth(a){var d='',st=false;a.forEach(function(v,i){if(v==null)return;d+=(st?'L':'M')+X(i).toFixed(1)+' '+Y(v).toFixed(1);st=true});return d}
  svg.innerHTML='<line x1="0" x2="'+W+'" y1="'+Y(0).toFixed(1)+'" y2="'+Y(0).toFixed(1)+'" stroke="currentColor" stroke-opacity=".25" stroke-dasharray="3 3" vector-effect="non-scaling-stroke"/><path d="'+pth(bn)+'" fill="none" stroke="#fff" stroke-width="2.2" stroke-dasharray="5 4" stroke-linecap="round" vector-effect="non-scaling-stroke"/><path d="'+pth(me)+'" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/><line id="xh" y1="0" y2="'+H+'" stroke="currentColor" stroke-opacity=".6" stroke-width="1" vector-effect="non-scaling-stroke" opacity="0"/><circle id="dot" r="4" fill="currentColor" opacity="0"/>';
  var L=me.length-1,bl=null;for(var k=L;k>=0;k--)if(bn[k]!=null){bl=bn[k];break}
  $('spA').textContent=C.dt[0];$('spB').textContent=C.dt[L];
  $('spM').innerHTML='나 <b>'+pc(me[L],1)+'</b> · '+nm+' '+(bl!=null?pc(bl,1):'-')+(bl!=null?' · '+(me[L]>=bl?'<b>'+f(me[L]-bl,1)+'%p 앞섬</b>':f(bl-me[L],1)+'%p 뒤짐'):'');
  var box=$('spk'),tip=$('tip'),xh=$('xh'),dot=$('dot');
  box.onmousemove=box.ontouchmove=box.ontouchstart=function(ev){var r=box.getBoundingClientRect(),cx=(ev.touches?ev.touches[0].clientX:ev.clientX),i=Math.round(Math.max(0,Math.min(1,(cx-r.left)/r.width))*L);
    xh.setAttribute('x1',X(i));xh.setAttribute('x2',X(i));xh.setAttribute('opacity',1);dot.setAttribute('cx',X(i));dot.setAttribute('cy',Y(me[i]));dot.setAttribute('opacity',1);
    tip.innerHTML='<span>'+C.dt[i]+'</span>나 '+pc(me[i],1)+' · '+nm+' '+(bn[i]!=null?pc(bn[i],1):'-');tip.style.left=Math.max(18,Math.min(82,X(i)/W*100))+'%';tip.style.opacity=1};
  box.onmouseleave=box.ontouchend=function(){tip.style.opacity=0;xh.setAttribute('opacity',0);dot.setAttribute('opacity',0)}}
function spark(m){if(SPM!=='v')return sparkCmp();var tr=(D.trend||[]).slice(),today=(new Date().getMonth()+1)+'/'+new Date().getDate();
  if(tr.length&&tr[tr.length-1][0]===today)tr[tr.length-1]=[today,m.tv];else tr.push([today,m.tv]);
  var svg=$('spks'),W=300,H=64,vs=tr.map(function(r){return r[1]});if(vs.length<2){svg.innerHTML='';return}
  var mn=Math.min.apply(0,vs),mx=Math.max.apply(0,vs),rg=(mx-mn)||1,pts=vs.map(function(v,i){return [i/(vs.length-1)*W,6+(1-(v-mn)/rg)*(H-12)]});
  var d=pts.map(function(p,i){return (i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)}).join('');
  svg.innerHTML='<path d="'+d+' L'+W+' '+H+' L0 '+H+'Z" fill="currentColor" fill-opacity=".14"/><path d="'+d+'" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/><line id="xh" y1="0" y2="'+H+'" stroke="currentColor" stroke-opacity=".6" stroke-width="1" vector-effect="non-scaling-stroke" opacity="0"/><circle id="dot" r="4" fill="currentColor" opacity="0"/>';
  $('spA').textContent=tr[0][0];$('spB').textContent=tr[tr.length-1][0];$('spM').textContent='최근 '+tr.length+'일 · 원금 $'+f(m.tc,0);
  var box=$('spk'),tip=$('tip'),xh=$('xh'),dot=$('dot');
  box.onmousemove=box.ontouchmove=box.ontouchstart=function(ev){var r=box.getBoundingClientRect(),cx=(ev.touches?ev.touches[0].clientX:ev.clientX),i=Math.round(Math.max(0,Math.min(1,(cx-r.left)/r.width))*(vs.length-1)),p=pts[i];
    xh.setAttribute('x1',p[0]);xh.setAttribute('x2',p[0]);xh.setAttribute('opacity',1);dot.setAttribute('cx',p[0]);dot.setAttribute('cy',p[1]);dot.setAttribute('opacity',1);
    tip.innerHTML='<span>'+tr[i][0]+'</span>$'+f(vs[i]);tip.style.left=Math.max(14,Math.min(86,p[0]/W*100))+'%';tip.style.opacity=1};
  box.onmouseleave=box.ontouchend=function(){tip.style.opacity=0;xh.setAttribute('opacity',0);dot.setAttribute('opacity',0)}}

/* 조정장 매수 플랜 */
function planNow(){var P=D&&D.plan;if(!P)return null;var cur=(M&&M.idx&&M.idx.ndx&&M.idx.ndx.p)||P.cur,L=[P.l1,P.l2,P.l3],n=DONE[0]?(DONE[1]?(DONE[2]?3:2):1):0;
  return {P:P,cur:cur,L:L,n:n,trig:function(k){return k===0?(!!P.hit1||cur<=L[0]):cur<=L[k]}}}
function kk(v){return (v/1000).toFixed(1)+'k'}
var mpre=0;function mood(){var o=[],m=M||{},v=m.idx&&m.idx.vix&&m.idx.vix.p;
  if(v)o.push('<i class="'+(v>=30?'hot':v>=20?'warm':'')+'">VIX '+f(v,0)+'</i>');
  if(DX&&DX.nl!=null){var br=DX.br||[],pv=br.length>1?br[br.length-2].nl:null,dl=pv!=null?DX.nl-pv:null;o.push('<i>주도주 '+DX.nl+(dl?(dl>0?' ▲':' ▼')+Math.abs(dl):'')+'</i>')}
  if(CAL){var td=new Date(),ts=td.getFullYear()+'-'+('0'+(td.getMonth()+1)).slice(-2)+'-'+('0'+td.getDate()).slice(-2),e=CAL.filter(function(x){return x.k==='macro'&&x.d>=ts})[0];
    if(e){var dd=Math.round((new Date(e.d+'T00:00:00')-new Date(ts+'T00:00:00'))/864e5),nm={fomc:'FOMC',cpi:'CPI',job:'고용',pce:'PCE'}[e.id]||'지표';o.push('<i class="'+(dd<=3?'warm':'')+'">'+nm+' '+(dd?'D-'+dd:'오늘')+'</i>')}}
  if(!mpre&&TOK){mpre=1;if(!CAL)api('cal').then(function(j){if(j.ok&&!CAL){CAL=j.d;if(D)plan()}}).catch(function(){});if(!DX)api('dx').then(function(j){if(j.ok&&!DX){DX=j.d;sset('lime_dx',JSON.stringify(DX));if(D)plan()}}).catch(function(){})}
  return o.length?'<span class="sgm">'+o.join('')+'</span>':''}
function sinceD(md){if(!md)return null;var a=String(md).split('/');if(a.length<2)return null;var now=new Date(),d=new Date(now.getFullYear(),+a[0]-1,+a[1]);if(d>now)d.setFullYear(d.getFullYear()-1);return Math.floor((now-d)/864e5)}
function plan(){var P=D.plan;if(!P){$('sg').style.display='none';return}$('sg').style.display='';
  var pn=planNow(),cur=pn.cur,L=pn.L,n=pn.n,trig=pn.trig,b=$('sgb'),t=$('sgs'),x=$('sgi');
  $('sgA').textContent='기준선 '+P.asOf+' 주봉';
  var dd=(cur/P.peak-1)*100,now='나스닥 <b>'+f(cur,0)+'</b> · 고점 대비 <b>'+pc(dd)+'</b>',ch=[];
  if(n>0&&cur>=P.peak){b.textContent='QLD 정리 구간';t.innerHTML='나스닥이 전고점 <b>'+f(P.peak,0)+'</b>을 회복했어요'}
  else if(n===3){b.textContent='회복 대기';t.innerHTML=now;ch.push('고점까지 '+pc((P.peak/cur-1)*100))}
  else if(trig(n)){b.textContent=(n+1)+'차 매수 구간';t.innerHTML=now;ch.push('<b>QLD 1/3</b>');if(n===0&&P.hit1&&cur>L[0])ch.push(P.hit1+' 주봉 50주선 이탈');else if(n<2)ch.push((n+2)+'차까지 '+pc((L[n+1]/cur-1)*100))}
  else{b.textContent=n===0?'지금은 관망':(n+1)+'차 대기 중';t.innerHTML=now;ch.push((n+1)+'차까지 '+pc((L[n]/cur-1)*100))}
  x.innerHTML=ch.map(function(v){return '<i>'+v+'</i>'}).join('')+mood();x.style.display='';
  var ca=cashAvail(),kk2=$('sgK');if(ca==null)kk2.innerHTML='자산 탭 적금·예금에 <b>예수금</b> 통장을 적으면 매수 금액을 계산해줘요';else{var rc=n<3?ca/(3-n):0,fxv=(M&&M.fx)||D.fx||1400;kk2.innerHTML='가용 예수금 <b>'+won(ca)+'</b>'+(n<3&&ca>0?' · '+(trig(n)?'이번 '+(n+1)+'차':(n+1)+'차 때')+' 추천 <b>'+won(rc)+'</b> <span>≈ $'+f(rc/fxv,0)+'</span>':'')}
  var lo=L[2]*0.97,hi=P.peak*1.01;function px(v){return Math.max(0,Math.min(100,(v-lo)/(hi-lo)*100)).toFixed(1)+'%'}
  var el=$('lad');el.style.setProperty('--z',px(cur));el.style.setProperty('--pk',px(P.peak));
  var lv=[[L[2],'3차',DONE[2]],[L[1],'2차',DONE[1]],[L[0],'1차',DONE[0]],[P.peak,'고점',false]];
  el.innerHTML='<div class="ln"></div>'+lv.map(function(l){return '<div class="mk'+(l[2]?' hit':'')+'" style="left:'+px(l[0])+'"><i></i>'+l[1]+'<small>'+kk(l[0])+'</small></div>'}).join('')+'<div class="cur" style="left:'+px(cur)+'"><span>지금</span></div>';
  var ST=[['1차 · 50주선 '+f(L[0],0),'QLD 1/3 + 하락 큰 개별주 물타기'],['2차 · 50주선 −5% '+f(L[1],0),'QLD 1/3'],['3차 · 120주선 '+f(L[2],0),'QLD 1/3'],['정리 · 전고점 '+f(P.peak,0)+' 회복','QLD 매도']];
  $('stp').innerHTML=ST.map(function(s,i){var d=i<3&&DONE[i],dist=[L[0],L[1],L[2],P.peak][i]/cur-1,em;
    if(i<3)em='<button class="ck'+(d?' on':'')+'" onclick="tgStep('+i+')">'+(d?'✓ 실행함':(trig(i)?'조건 충족':pc(dist*100)))+'</button>';else em='<em>'+pc(dist*100)+'</em>';
    return '<li'+(d?' class="done"':'')+'><span class="n">'+(d?'✓':(i<3?i+1:'✓'))+'</span><span class="tx"><b>'+s[0]+'</b><span>'+s[1]+'</span></span>'+em+'</li>'}).join('');
  var S=P.series,W=320,Hh=120,all=[];S.forEach(function(r){all.push(r[1],r[2],r[3])});var mn=Math.min.apply(0,all),mx=Math.max.apply(0,all);
  function X(i){return i/(S.length-1)*W}function Y(v){return 6+(1-(v-mn)/(mx-mn))*(Hh-12)}function pth(k){return S.map(function(r,i){return (i?'L':'M')+X(i).toFixed(1)+' '+Y(r[k]).toFixed(1)}).join('')}
  var svg=$('sgc');svg.innerHTML='<path d="'+pth(3)+'" fill="none" stroke="#B8BEC7" stroke-width="2" vector-effect="non-scaling-stroke"/><path d="'+pth(2)+'" fill="none" stroke="var(--key)" stroke-width="2" vector-effect="non-scaling-stroke"/><path d="'+pth(1)+'" fill="none" stroke="var(--tx)" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/><line id="xh2" y1="0" y2="'+Hh+'" stroke="var(--mu)" stroke-width="1" vector-effect="non-scaling-stroke" opacity="0"/>';
  var box=svg.parentNode,tip=$('tip2'),xh=$('xh2');
  box.onmousemove=box.ontouchmove=box.ontouchstart=function(e){var r=box.getBoundingClientRect(),i=Math.round(Math.max(0,Math.min(1,((e.touches?e.touches[0].clientX:e.clientX)-r.left)/r.width))*(S.length-1)),d=S[i];
    xh.setAttribute('x1',X(i));xh.setAttribute('x2',X(i));xh.setAttribute('opacity',1);tip.style.opacity=1;tip.style.left=Math.max(18,Math.min(82,X(i)/W*100))+'%';tip.textContent=d[0]+' · 나스닥 '+f(d[1],0)+' · 50주 '+f(d[2],0)};
  box.onmouseleave=box.ontouchend=function(){tip.style.opacity=0;xh.setAttribute('opacity',0)}}
var PSTEP=null;
function doStep(){var n=DONE[0]?(DONE[1]?2:1):0;PSTEP=n;op();if(!D)return;$('md').querySelector('h3').textContent=(n+1)+'차 매수 기록';
  var b=[].filter.call($('uSel').children,function(x){return x.dataset.v==='QLD'})[0];
  if(b){b.click();$('uQ').focus()}else{$('uSel').querySelector('.nw').click();$('uT').value='QLD';$('uT').oninput()}}
function tgStep(i){setStep(i,!DONE[i])}
function setStep(i,v){DONE[i]=v;if(!v)for(var k=i+1;k<3;k++)DONE[k]=false;plan();
  post({a:'plan',i:i,v:v}).then(function(j){if(j.ok){DONE=j.done;if(D.plan)D.plan.done=DONE;sset('lime_d',JSON.stringify(D));toast(v?(i+1)+'차 실행으로 기록했어요':'체크를 해제했어요')}else toast(j.err||'저장 실패')}).catch(function(e){if(e.message!=='auth')toast('저장하지 못했어요')})}

/* 비중 */
var WK='th';
function weights(){var H=M.H,d;
  if(WK==='th'){var held={};H.forEach(function(h){held[h.t]=h});d=(D.themes||[]).map(function(g){var ts=g.t.filter(function(t){return held[t]});return [g.n,ts.join(', '),ts.reduce(function(a,t){return a+held[t].w},0)*100]}).filter(function(g){return g[2]>0});
    var cov={};(D.themes||[]).forEach(function(g){g.t.forEach(function(t){cov[t]=1})});var oth=H.filter(function(h){return !cov[h.t]});if(oth.length)d.push(['기타',oth.map(function(h){return h.t}).join(', '),oth.reduce(function(a,h){return a+h.w},0)*100])}
  else{var R={};H.forEach(function(h){var k=h.role||'미설정';(R[k]=R[k]||{t:[],w:0});R[k].t.push(h.t);R[k].w+=h.w*100});d=['핵심','성장 베팅','관찰용','정리 예정','미설정'].filter(function(k){return R[k]}).map(function(k){return [k,R[k].t.join(', '),R[k].w]})}
  d.sort(function(a,b){return b[2]-a[2]});
  $('wbar').innerHTML=d.map(function(g,i){return '<span title="'+esc(g[0])+'" style="flex:'+Math.max(g[2],0.8)+';background:'+COLS[i%COLS.length]+'"></span>'}).join('');
  $('leg').innerHTML=d.map(function(g,i){return '<li><i style="background:'+COLS[i%COLS.length]+'"></i><b>'+esc(g[0])+'<small>'+esc(g[1])+'</small></b><em>'+g[2].toFixed(1)+'%</em></li>'}).join('');
  var top=H[0],n=$('wnote');if(top&&top.w>0.5){n.style.display='';n.innerHTML='<b>'+top.t+' 한 종목이 '+(top.w*100).toFixed(1)+'%</b> — 계좌 손익이 사실상 한 종목에 좌우돼요'}else n.style.display='none'}
$('wch').onclick=function(e){var b=e.target.closest('.chip');if(!b)return;[].forEach.call(this.children,function(x){x.classList.toggle('on',x===b)});WK=b.dataset.k;weights()};

/* 종목 */
var SK='val',OPEN={};
function lgo(h){var t=esc(h.t),sm=h.t.length>3?' style="font-size:10.5px"':'';return h.logo?'<div class="lg im"><img src="'+esc(h.logo)+'" alt="" onerror="this.parentNode.classList.remove(\'im\');this.parentNode.innerHTML=\'<span'+(sm?' style=&quot;font-size:10.5px&quot;':'')+'>'+t+'</span>\'"></div>':'<div class="lg"><span'+sm+'>'+t+'</span></div>'}
function renderStocks(){var H=M.H.slice(),top=H.slice(0,3),etc=H.slice(3),d=top.map(function(h){return [h.t,h.w*100]});if(etc.length)d.push(['기타 '+etc.length+'종목',etc.reduce(function(a,h){return a+h.w},0)*100]);
  $('wq').innerHTML='<div class="wbar">'+d.map(function(g,i){return '<span style="flex:'+g[1]+';background:'+COLS[i]+'"></span>'}).join('')+'</div><ul>'+d.map(function(g,i){return '<li><i style="background:'+COLS[i]+'"></i>'+g[0]+' <b>'+g[1].toFixed(1)+'%</b></li>'}).join('')+'</ul>';
  H.sort(function(a,b){return b[SK]-a[SK]});
  $('allList').innerHTML=H.map(function(h){return '<div class="row" onclick="tg(\''+h.t+'\')">'+lgo(h)+'<div class="nm"><b>'+h.t+'</b><span>'+f(h.q,h.q%1?2:0)+'주 · <em class="'+c(h.dc)+'" style="font-style:normal;font-weight:600">오늘 '+pc(h.dc)+'</em></span></div><div class="rt"><b class="amt">$'+f(h.val)+'</b><span class="'+c(h.pl)+'"><i class="amt">'+sg(h.pl)+'$'+f(Math.abs(h.pl))+'</i> ('+pc(h.ret*100)+')</span></div></div>'+det(h)}).join('')}
function tg(t){OPEN[t]=!OPEN[t];var e=$('d_'+t);if(e)e.classList.toggle('on',OPEN[t])}
function det(h){var z=h.z,body='<div class="kv"><div><small>현재가</small><b>$'+f(h.p)+'</b></div><div><small>평단</small><b>$'+f(h.avg)+'</b></div><div><small>비중</small><b>'+(h.w*100).toFixed(1)+'%</b></div></div>'+mini(h);
  if(z&&z.s1&&z.r1&&z.s1[0]&&z.r1[1]){var lo=z.s1[0],hi=z.r1[1],pos=Math.max(0,Math.min(1,(h.p-lo)/(hi-lo)))*100;
    body+='<div class="rng"><div class="ll"><span>1차 지지 '+f(z.s1[0])+'~'+f(z.s1[1])+'</span><span>1차 저항 '+f(z.r1[0])+'~'+f(z.r1[1])+'</span></div><div class="t"><div class="f" style="width:'+pos.toFixed(1)+'%"></div><div class="d" style="left:'+pos.toFixed(1)+'%"></div></div><div class="ll"><span>지지까지 '+pc((z.s1[1]/h.p-1)*100)+'</span><span>저항까지 '+pc((z.r1[0]/h.p-1)*100)+'</span></div></div>'}
  if(h.role)body+='<span class="tag">'+esc(h.role)+'</span>';
  if(h.hist&&h.hist.length)body+='<p class="fl" style="margin-top:14px">잔고 변동</p><ul class="mv">'+h.hist.slice(0,6).map(function(r){return '<li><span>'+r[0].slice(5).replace('-','/')+(r[4]?' · '+esc(r[4]):'')+'</span><b>'+(r[1]==='매수'?'+':'−')+f(r[2],r[2]%1?2:0)+'주 · $'+f(r[3])+'</b></li>'}).join('')+'</ul>';
  return '<div class="det'+(OPEN[h.t]?' on':'')+'" id="d_'+h.t+'">'+body+'</div>'}
function mini(h){var v=(h.px||[]).slice();if(v.length<5)return '';v[v.length-1]=h.p;var z=h.z||{},W=300,Hh=96,ex=[];if(z.s1&&z.s1[0])ex.push(z.s1[0]);if(z.r1&&z.r1[1])ex.push(z.r1[1]);
  var lo=Math.min.apply(0,v.concat(ex)),hi=Math.max.apply(0,v.concat(ex)),avgIn=h.avg>=lo*0.9&&h.avg<=hi*1.1;if(avgIn){lo=Math.min(lo,h.avg);hi=Math.max(hi,h.avg)}var pd=(hi-lo)*0.06||1;lo-=pd;hi+=pd;
  function Y(p){return (1-(p-lo)/(hi-lo))*Hh}function X(i){return i/(v.length-1)*W}
  var d=v.map(function(p,i){return (i?'L':'M')+X(i).toFixed(1)+' '+Y(p).toFixed(1)}).join('');
  function band(a,b,col){if(!a||!b)return '';var y1=Y(b),y2=Y(a);return '<rect x="0" y="'+y1.toFixed(1)+'" width="'+W+'" height="'+Math.max(2,y2-y1).toFixed(1)+'" fill="'+col+'"/>'}
  var svg='<svg class="mc" viewBox="0 0 '+W+' '+Hh+'" preserveAspectRatio="none">'+band(z.r1&&z.r1[0],z.r1&&z.r1[1],'rgba(240,68,82,.16)')+band(z.s1&&z.s1[0],z.s1&&z.s1[1],'rgba(59,228,119,.28)')+
    (avgIn?'<line x1="0" x2="'+W+'" y1="'+Y(h.avg).toFixed(1)+'" y2="'+Y(h.avg).toFixed(1)+'" stroke="var(--mu)" stroke-dasharray="4 4" stroke-width="1" vector-effect="non-scaling-stroke"/>':'')+
    '<path d="'+d+'" fill="none" stroke="var(--tx)" stroke-width="1.8" stroke-linejoin="round" vector-effect="non-scaling-stroke"/><circle cx="'+W+'" cy="'+Y(v[v.length-1]).toFixed(1)+'" r="3.5" fill="var(--key)"/></svg>';
  return '<div class="mcw"><div class="mch"><span>최근 3개월</span><span class="mcl"><i style="background:rgba(59,228,119,.5)"></i>지지 <i style="background:rgba(240,68,82,.35)"></i>저항'+(avgIn?' <i class="ds"></i>평단':'')+'</span></div>'+svg+(avgIn?'':'<div class="mcn">내 평단 $'+f(h.avg)+' · 3개월 가격대보다 '+(h.avg<lo?'아래':'위')+'에 있어요</div>')+'</div>'}
$('sch').onclick=function(e){var b=e.target.closest('.chip');if(!b)return;[].forEach.call(this.children,function(x){x.classList.toggle('on',x===b)});SK=b.dataset.k;renderStocks()};

/* 건강 */
var HK='w';
function bn(v){if(v==null)return '-';return v>=1e6?'$'+(v/1e6).toFixed(2)+'T':v>=1e3?'$'+(v/1e3).toFixed(1)+'B':'$'+v.toFixed(0)+'M'}
var HSEG='hold',WH=sjson('lime_wh'),whbusy=0;
function hCard(h,x,dd,sub){var ch=x.chg||{};
    function cv(k){return ch[k]!=null?'<span class="chg '+(ch[k]<0?'dn':'up')+'">'+(ch[k]<0?'↓':'↑')+Math.abs(ch[k]).toFixed(0)+'%</span>':''}
    var s='<div class="hc"><div class="hh">'+lgo(h)+'<div class="nm"><b>'+h.t+'</b><span>'+sub+'</span></div></div>'+
      '<div class="mg"><div><small>PER</small><b>'+(x.pe?x.pe.toFixed(1)+'배':(x.eps!=null&&x.eps<0?'적자':'-'))+'</b>'+cv('pe')+'</div><div><small>EPS (주당순이익)</small><b class="'+(x.eps<0?'dn':'')+'">'+(x.eps!=null?(x.eps<0?'−':'')+'$'+Math.abs(x.eps).toFixed(2):'-')+'</b></div><div><small>PSR</small><b>'+(x.ps?x.ps.toFixed(1)+'배':'-')+'</b>'+cv('ps')+'</div>'+
      '<div><small>매출 (최근 1년)</small><b>'+bn(x.rev)+'</b></div><div><small>매출 성장률</small><b class="'+c(x.revG)+'">'+(x.revG!=null?pc(x.revG):'-')+'</b></div><div><small>영업이익률</small><b class="'+(x.opm<0?'dn':'')+'">'+(x.opm!=null?x.opm.toFixed(1)+'%':'-')+'</b></div></div>';
    if(x.sur&&x.sur.length){var hit=x.sur.filter(function(e){return e.s!=null&&e.s>=0}).length;s+='<div class="sub2"><span>실적 서프라이즈 (최근 '+x.sur.length+'분기)</span><span class="dots">'+x.sur.map(function(e){return '<i'+(e.s!=null&&e.s>=0?'':' class="m"')+' title="'+esc(e.q)+' '+pc(e.s)+'"></i>'}).join('')+'</span><span class="abl">'+hit+'/'+x.sur.length+' 비트</span></div>'}
    if(x.rec){var r=x.rec,tt=(r.b+r.h+r.s)||1;s+='<div class="sub2"><span>애널리스트 '+tt+'명</span><span class="ab"><span style="flex:'+(r.b||.01)+';background:var(--key)"></span><span style="flex:'+(r.h||.01)+';background:#C3C8CF"></span><span style="flex:'+(r.s||.01)+';background:#7C8591"></span></span><span class="abl">매수 '+Math.round(r.b/tt*100)+'%</span></div>'}
    if(x.tp&&x.tp.mean&&h.p){var t=x.tp,up=(t.mean/h.p-1)*100,rg=(t.hi-t.lo)||1,cp=Math.max(0,Math.min(100,(h.p-t.lo)/rg*100)),mp=(t.mean-t.lo)/rg*100;
      s+='<div class="tpw"><div class="r1"><span>목표주가 (평균)</span><span><b>$'+f(t.mean)+'</b><em class="'+c(up)+'">'+pc(up)+'</em></span></div><div class="tpb"><span class="mn" style="left:'+mp.toFixed(1)+'%"></span><span class="cu" style="left:'+cp.toFixed(1)+'%"></span></div><div class="r2"><span>최저 $'+f(t.lo,0)+'</span><span>최고 $'+f(t.hi,0)+'</span></div></div>'}
    s+='<div class="hm">시총 '+bn(x.mc)+(x.h52&&h.p?' · 52주 고점 $'+f(x.h52)+' 대비 <b class="dn">'+dd.toFixed(1)+'%</b>':'')+(ch.since?' · 화살표는 '+ch.since+' 대비':'')+'</div></div>';
    return s}
function hSort(A){if(HK==='pe')A.sort(function(p,q){return (p.x.pe||1e9)-(q.x.pe||1e9)});else if(HK==='dd')A.sort(function(p,q){return p.dd-q.dd});return A}
function renderHealth(){if(HSEG==='watch')return renderHealthW();var HL=D.health||{};
  var E=M.H.filter(function(h){return h.earn&&h.earn.dd>=0}).sort(function(a,b){return a.earn.dd-b.earn.dd});
  $('ern').innerHTML=E.length?E.map(function(h){var e=h.earn;return '<div class="ec"><span class="d">'+(e.dd===0?'D-DAY':'D-'+e.dd)+'</span><b>'+h.t+'</b><span>'+e.d+(e.eps!=null?'<br>예상 EPS $'+f(e.eps):'')+'</span></div>'}).join(''):'<div class="empty" style="padding:8px 0">150일 안에 예정된 발표가 없어요</div>';
  var A=hSort(M.H.map(function(h){var x=HL[h.t]||{};return {h:h,x:x,dd:x.h52?(h.p/x.h52-1)*100:0}}));
  $('hList').innerHTML=A.map(function(o){return hCard(o.h,o.x,o.dd,'비중 '+(o.h.w*100).toFixed(1)+'%')}).join('')}
function renderHealthW(){var L=WL||[];
  if(!L.length){$('hList').innerHTML=WL?'<p class="empty">아직 관심종목이 없어요<br>종목 탭 → 관심에서 담을 수 있어요</p>':'<div class="sk"><i style="width:40%"></i><i style="width:80%;height:14px"></i></div>';return}
  var A=hSort(L.map(function(w){var x=(WH&&WH[w.t])||null;return {h:{t:w.t,logo:w.logo,p:w.p},x:x,w:w,dd:x&&x.h52&&w.p?(w.p/x.h52-1)*100:0}}));
  $('hList').innerHTML=A.map(function(o){var sub=esc(o.w.memo||o.w.n||'')+(o.w.ed?' · 실적 '+esc(o.w.ed):'');
    if(!o.x)return '<div class="hc"><div class="hh">'+lgo(o.h)+'<div class="nm"><b>'+o.h.t+'</b><span>'+sub+'</span></div></div><div class="mg"><div><small>PER</small><i class="sk2"></i></div><div><small>EPS</small><i class="sk2"></i></div><div><small>PSR</small><i class="sk2"></i></div></div></div>';
    return hCard(o.h,o.x,o.dd,sub)}).join('')}
function loadWH(){if(!WL)loadWatch();if(whbusy)return;whbusy=1;
  api('wh').then(function(j){whbusy=0;if(!j.ok)return;WH=Object.assign(WH||{},j.d.h||{});sset('lime_wh',JSON.stringify(WH));if(HSEG==='watch')renderHealth();if(j.d.more)setTimeout(loadWH,61000)}).catch(function(){whbusy=0})}
$('hseg').onclick=function(e){var b=e.target.closest('button');if(!b)return;HSEG=b.dataset.v;[].forEach.call(this.children,function(x){x.classList.toggle('on',x===b)});
  $('hch').children[0].textContent=HSEG==='watch'?'담은순':'비중순';if(D)renderHealth();if(HSEG==='watch')loadWH()};
$('hch').onclick=function(e){var b=e.target.closest('.chip');if(!b)return;[].forEach.call(this.children,function(x){x.classList.toggle('on',x===b)});HK=b.dataset.k;renderHealth()};

/* 뉴스 */
var NK='all';
function loadNews(){if(NEWS)return renderNews();$('nws').innerHTML=[1,2,3,4].map(function(){return '<li class="sk"><i style="width:30%"></i><i style="width:92%;height:14px"></i><i style="width:64%;height:14px"></i></li>'}).join('');
  api('news').then(function(j){NEWS=j.ok?j.d:[];renderNews()}).catch(function(e){if(e.message!=='auth')$('nws').innerHTML='<li class="empty">뉴스를 불러오지 못했어요</li>'})}
function ago(ts){var m=Math.round((Date.now()-ts)/6e4);return m<60?m+'분 전':m<1440?Math.round(m/60)+'시간 전':Math.round(m/1440)+'일 전'}
function renderNews(){var tks=[];NEWS.forEach(function(a){if(tks.indexOf(a.t)<0)tks.push(a.t)});
  $('nch').innerHTML=['all'].concat(tks).map(function(t){return '<button class="chip'+(NK===t?' on':'')+'" data-k="'+t+'">'+(t==='all'?'전체':t)+'</button>'}).join('');
  var L=NEWS.filter(function(a){return NK==='all'||a.t===NK});
  $('nws').innerHTML=L.length?L.map(function(a){return '<li><a href="'+esc(a.link)+'" target="_blank" rel="noopener"><b><em>'+a.t+'</em>'+esc(a.ko||a.title)+'</b><span>'+esc(a.src)+' · '+ago(a.ts)+'</span></a></li>'}).join(''):'<li class="empty">최근 뉴스가 없어요</li>'}
$('nch').onclick=function(e){var b=e.target.closest('.chip');if(!b)return;NK=b.dataset.k;renderNews()};

/* 탭 */
function go(p){[].forEach.call(document.querySelectorAll('.pg'),function(x){x.classList.toggle('on',x.id==='p_'+p)});[].forEach.call(document.querySelectorAll('#tb button'),function(b){b.classList.toggle('on',b.dataset.p===p)});
  $('ttl').textContent=TT[p];$('sc').scrollTop=0;sset('lime_tab',p);if(p==='nws'&&TOK)loadNews();if(p==='cal'&&TOK)loadCal();if(p==='stk'&&SEG==='watch'&&TOK)loadWatch();if(p==='stk'&&SEG==='disc'&&TOK)loadDX();if(p==='stk'&&SEG==='hlt'&&HSEG==='watch'&&TOK)loadWH()}
$('tb').onclick=function(e){var b=e.target.closest('button');if(b)go(b.dataset.p)};

/* 월간 리포트 */
var RL=null,RD={};
function openRpt(ym){$('md5').classList.add('on');$('rpt').innerHTML='<div class="sk"><i style="width:40%"></i><i style="width:90%;height:60px"></i><i style="width:70%;height:14px"></i></div><p class="empty">처음 한 번은 리포트를 만드느라 20초쯤 걸려요</p>';
  if(ym&&RD[ym])return showRpt(ym);
  api('rpt',ym?'&ym='+ym:'').then(function(j){if(!j.ok||!j.d){$('rpt').innerHTML='<p class="empty">아직 만들 수 있는 리포트가 없어요<br>자산 기록이 한 달 이상 쌓이면 나와요</p>';return}RL=j.list;RD[j.ym]=j.d;showRpt(j.ym)})
  .catch(function(e){if(e.message!=='auth')$('rpt').innerHTML='<p class="empty">리포트를 불러오지 못했어요</p>'})}
function showRpt(ym){var r=RD[ym];$('rch').innerHTML=(RL||[ym]).map(function(m){return '<button class="chip'+(m===ym?' on':'')+'" data-ym="'+m+'">'+(+m.slice(0,4)===new Date().getFullYear()?'':m.slice(2,4)+'년 ')+(+m.slice(5))+'월</button>'}).join('');
  var mx=Math.max(Math.abs(r.me),Math.abs(r.qqq||0),Math.abs(r.spy||0),1);
  function bar(n,v,me){return '<div class="rb"><span>'+n+'</span><div class="rbt"><i class="'+(v>=0?'p':'m')+(me?' me':'')+'" style="width:'+(v==null?0:Math.abs(v)/mx*100).toFixed(1)+'%"></i></div><b class="'+c(v)+'">'+(v==null?'-':pc(v,1))+'</b></div>'}
  var vs=r.qqq!=null?r.me-r.qqq:null,h='';
  h+='<div class="rs"><p class="rk">'+r.ym.slice(0,4)+'년 '+(+r.ym.slice(5))+'월 · '+r.from.slice(5).replace('-','/')+'~'+r.to.slice(5).replace('-','/')+'</p><h4>'+(vs==null?'수익률 '+pc(r.me,1):vs>=0?'QQQ보다 <em class="up">'+f(vs,1)+'%p</em> 앞섰어요':'QQQ보다 <em class="dn">'+f(-vs,1)+'%p</em> 뒤졌어요')+'</h4>'+bar('나',r.me,1)+bar('QQQ',r.qqq)+bar('S&amp;P 500',r.spy)+'<p class="rn">입금·추가 매수 금액은 빼고 계산한 수익률</p></div>';
  h+='<div class="rs"><p class="rk">자산</p><div class="kv"><div><small>월초</small><b>$'+f(r.v0,0)+'</b></div><div><small>월말</small><b>$'+f(r.v1,0)+'</b></div><div><small>순매수</small><b>'+(r.netIn>=0?'+':'−')+'$'+f(Math.abs(r.netIn),0)+'</b></div></div>'+(r.totK?'<p class="rn">연금 포함 총자산 약 '+won(r.totK)+' · 환율 '+f(r.fx,0)+'원</p>':'')+'</div>';
  if(r.top.length)h+='<div class="rs"><p class="rk">이번 달 종목 성적</p>'+r.top.map(function(x){return '<div class="rl"><span>'+x[0]+'</span><b class="'+c(x[1])+'">'+pc(x[1],1)+'</b></div>'}).join('')+r.bot.map(function(x){return '<div class="rl"><span>'+x[0]+'</span><b class="'+c(x[1])+'">'+pc(x[1],1)+'</b></div>'}).join('')+'</div>';
  if(r.ct&&r.ct.length){var ct=r.ct.filter(function(x){return Math.abs(x[1])>=0.05}),cs=ct.filter(function(x){return x[1]>0}).slice(0,3).concat(ct.filter(function(x){return x[1]<0}).slice(-2).reverse());if(cs.length)h+='<div class="rs"><p class="rk">수익 기여도 <span class="mu2">계좌 수익률 중 몇 %p</span></p>'+cs.map(function(x){return '<div class="rl"><span>'+x[0]+'</span><b class="'+c(x[1])+'">'+(x[1]>0?'+':'')+x[1].toFixed(1)+'%p</b></div>'}).join('')+'</div>'}
  if(r.th&&r.th.length)h+='<div class="rs"><p class="rk">테마 비중</p>'+r.th.map(function(x){return '<div class="rl"><span>'+esc(x[0])+'</span><b>'+f(x[1],1)+'%'+(x[2]!=null&&x[2]!==0?' <small class="'+c(x[2])+'">'+(x[2]>0?'+':'')+f(x[2],1)+'%p</small>':'')+'</b></div>'}).join('')+'</div>';
  h+='<div class="rs"><p class="rk">매매 '+r.nTr+'건'+(r.real?' · 실현 손익 <span class="'+c(r.real)+'">'+(r.real>=0?'+':'−')+'$'+f(Math.abs(r.real),0)+'</span>':'')+'</p>'+(r.tr.length?r.tr.map(function(x){return '<div class="rl"><span>'+x[0]+' · '+x[1]+'</span><b>'+(x[2]==='매도'?'−':'+')+f(x[3],x[3]%1?2:0)+'주 · $'+f(x[4])+'</b></div>'}).join(''):'<p class="rn">이번 달은 매매가 없었어요</p>')+'</div>';
  if(r.ev.length)h+='<div class="rs"><p class="rk">다음 달 일정</p>'+r.ev.map(function(x){return '<div class="rl"><span>'+x[0]+'</span><b>'+esc(x[1])+'</b></div>'}).join('')+'</div>';
  if(r.plan)h+='<div class="rs"><p class="rk">조정장 매수 플랜</p><p class="rp">'+esc(r.plan)+'</p></div>';
  h+='<p class="foot" style="padding:6px 0 0">'+r.made+' 생성 · 참고용이며 투자 권유가 아니에요</p>';$('rpt').innerHTML=h}
$('rch').onclick=function(e){var b=e.target.closest('.chip');if(!b)return;openRpt(b.dataset.ym)};
function rptCard(){var d=new Date();if(d.getDate()>7||!TOK)return;var p=new Date(d.getFullYear(),d.getMonth()-1,1),ym=p.getFullYear()+'-'+('0'+(p.getMonth()+1)).slice(-2);
  if(sget('lime_rseen')===ym)return;var b=$('rcard');b.dataset.ym=ym;$('rcT').textContent=(p.getMonth()+1)+'월 리포트가 나왔어요';b.style.display='';b.addEventListener('click',function(){sset('lime_rseen',ym);b.style.display='none'})}

/* 알림 */
var VAPID='__VAPID__';
function b64u(s){var p='='.repeat((4-s.length%4)%4),b=atob((s+p).replace(/-/g,'+').replace(/_/g,'/')),a=new Uint8Array(b.length);for(var i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a}
function pushState(){var t=$('pushT');if(!('serviceWorker' in navigator)||!('PushManager' in window)){t.textContent='알림 (홈 화면 앱에서만 가능)';return}
  if(typeof Notification!=='undefined'&&Notification.permission==='granted'&&sget('lime_push')==='1')t.textContent='알림 켜짐, 눌러서 테스트';else t.textContent='알림 켜기'}
function pushOn(){if(!('serviceWorker' in navigator)||!('PushManager' in window)){toast('아이폰 홈 화면에 추가한 라임 앱에서 켤 수 있어요');return}
  if(Notification.permission==='granted'&&sget('lime_push')==='1'){api('ptest').then(function(j){toast(Array.isArray(j.r)?'테스트 알림을 보냈어요':'알림 서버 설정이 아직 안 됐어요')}).catch(function(){});return}
  Notification.requestPermission().then(function(p){if(p!=='granted'){toast('알림이 허용되지 않았어요 · 설정 앱에서 바꿀 수 있어요');throw new Error('deny')}
    return navigator.serviceWorker.register('sw.js').then(function(){return navigator.serviceWorker.ready})})
  .then(function(reg){return reg.pushManager.getSubscription().then(function(s){return s||reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64u(VAPID)})})})
  .then(function(sub){return post({a:'psub',sub:sub.toJSON()})})
  .then(function(j){if(j.ok){sset('lime_push','1');pushState();toast('알림을 켰어요. 한 번 더 누르면 테스트 알림이 와요')}else toast(j.err||'알림을 켜지 못했어요')})
  .catch(function(e){if(e.message!=='deny'&&e.message!=='auth')toast('알림을 켜지 못했어요')})}
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(function(){});

/* 일정 */
var CAL=null,CK='all',WD=['일','월','화','수','목','금','토'];
function loadCal(force){if(CAL&&!force)return renderCal();$('cal').innerHTML=[1,2,3].map(function(){return '<div class="sk"><i style="width:30%"></i><i style="width:90%;height:14px"></i></div>'}).join('');
  api('cal').then(function(j){CAL=j.ok?j.d:[];renderCal()}).catch(function(e){if(e.message!=='auth')$('cal').innerHTML='<p class="empty">일정을 불러오지 못했어요</p>'})}
function renderCal(){var L=CAL.filter(function(e){return CK==='all'||(CK==='etc'?(e.k==='hol'||e.k==='opx'):e.k===CK)});
  if(!L.length){$('cal').innerHTML='<p class="empty">90일 안에 일정이 없어요</p>';return}
  var td=new Date(),t0=new Date(td.getFullYear(),td.getMonth(),td.getDate()),g={},ord=[];L.forEach(function(e){if(!g[e.d]){g[e.d]=[];ord.push(e.d)}g[e.d].push(e)});
  var held={};(M?M.H:[]).forEach(function(h){held[h.t]=h});
  $('cal').innerHTML=ord.map(function(d){var p=d.split('-'),dt=new Date(+p[0],p[1]-1,+p[2]),dd=Math.round((dt-t0)/864e5);
    return '<div class="cd'+(dd===0?' today':'')+'"><div class="cdh"><b>'+(+p[1])+'/'+(+p[2])+' ('+WD[dt.getDay()]+')</b><span>'+(dd===0?'오늘':dd===1?'내일':'D-'+dd)+'</span></div>'+
      g[d].map(function(e){var h=e.tk&&held[e.tk],ic=e.k==='earn'?(h&&h.logo?'<img src="'+esc(h.logo)+'" alt="">':'<i>'+esc(e.tk.slice(0,4))+'</i>'):'<i>'+({macro:{fomc:'금리',cpi:'물가',job:'고용',pce:'물가'}[e.id]||'지표',hol:'휴장',opx:'만기'}[e.k]||'일정')+'</i>';
        return '<div class="ce k-'+e.k+'"><span class="cic">'+ic+'</span><div><b>'+esc(e.t)+(e.w?' <em>관심</em>':'')+'</b><span>'+(e.tm?e.tm+' · ':'')+esc(e.s||'')+'</span></div></div>'}).join('')+'</div>'}).join('')}
$('cch').onclick=function(e){var b=e.target.closest('.chip');if(!b)return;CK=b.dataset.k;[].forEach.call(this.children,function(x){x.classList.toggle('on',x===b)});if(CAL)renderCal()};

/* 관심종목 */
var SEG='hold',WL=sjson('lime_wl'),WI=null,WE=null,wtm=null,wseq=0,wbusy=0,wpre=0;
$('seg').onclick=function(e){var b=e.target.closest('button');if(!b)return;SEG=b.dataset.v;[].forEach.call(this.children,function(x){x.classList.toggle('on',x===b)});
  $('stkH').style.display=SEG==='hold'?'':'none';$('stkW').style.display=SEG==='watch'?'':'none';$('stkD').style.display=SEG==='disc'?'':'none';$('stkH2').style.display=SEG==='hlt'?'':'none';if(SEG==='watch')loadWatch();if(SEG==='disc')loadDX();if(SEG==='hlt'){if(D)renderHealth();if(HSEG==='watch')loadWH()}};
function loadWatch(){if(!WL)$('wList').innerHTML='<div class="sk"><i style="width:40%"></i><i style="width:80%;height:14px"></i></div>';else if(!$('wList').children.length)renderWatch();
  if(wbusy)return;wbusy=1;
  api('watch').then(function(j){wbusy=0;WL=j.ok?j.d:[];sset('lime_wl',JSON.stringify(WL));renderWatch();if(HSEG==='watch')renderHealth()}).catch(function(e){wbusy=0;if(e.message!=='auth'&&!WL)$('wList').innerHTML='<p class="empty">불러오지 못했어요</p>'})}
var WOPEN={};
function renderWatch(){if(!WL.length){$('wList').innerHTML='<p class="empty">아직 관심종목이 없어요<br>사고 싶은 종목을 담아두세요</p>';return}
  $('wList').innerHTML=WL.map(function(w,i){var dd=w.hi&&w.p?(w.p/w.hi-1)*100:null;
    return '<div class="sw" data-i="'+i+'"><button class="swd" onclick="wDelT('+i+')">삭제</button><div class="row swr" onclick="wTg('+i+')">'+lgo({t:w.t,logo:w.logo})+'<div class="nm"><b>'+w.t+'</b><span>'+(TYL[w.ty]?'<i class="wty">'+TYL[w.ty]+'</i>':'')+esc(w.memo||w.n||'')+'</span></div><div class="rt"><b>'+(w.p?'$'+f(w.p):'-')+'</b><span class="'+c(w.dp)+'">'+(w.dp!=null?'오늘 '+pc(w.dp):'')+'</span>'+(dd!=null?'<small class="hi">고점 대비 '+pc(dd)+'</small>':'')+'</div></div></div>'+wDet(w,i)}).join('');
  swipe()}
function wDet(w,i){var b='<div class="kv"><div><small>현재가</small><b>'+(w.p?'$'+f(w.p):'-')+'</b></div><div><small>PER</small><b>'+(w.pe?f(w.pe,1)+'배':'-')+'</b></div><div><small>시가총액</small><b>'+(w.mc?(w.mc>=1e6?'$'+f(w.mc/1e6,2)+'T':w.mc>=1e3?'$'+f(w.mc/1e3,1)+'B':'$'+f(w.mc,0)+'M'):'-')+'</b></div></div>';
  var v=(w.px||[]).slice();if(v.length>4){if(w.p)v.push(w.p);var lo=Math.min.apply(0,v),hi=Math.max.apply(0,v),pd=(hi-lo)*0.08||1;lo-=pd;hi+=pd;var W=300,H=90;
    var d=v.map(function(p,k){return (k?'L':'M')+(k/(v.length-1)*W).toFixed(1)+' '+((1-(p-lo)/(hi-lo))*H).toFixed(1)}).join('');var up=v[v.length-1]>=v[0];
    b+='<div class="mcw"><div class="mch"><span>최근 3개월</span><span class="'+(up?'up':'dn')+'">'+pc((v[v.length-1]/v[0]-1)*100)+'</span></div><svg class="mc" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none"><path d="'+d+'" fill="none" stroke="var(--tx)" stroke-width="1.8" stroke-linejoin="round" vector-effect="non-scaling-stroke"/><circle cx="'+W+'" cy="'+((1-(v[v.length-1]-lo)/(hi-lo))*H).toFixed(1)+'" r="3.5" fill="var(--key)"/></svg></div>'}
  else b+='<p class="mcn">차트는 추가 후 몇 분 뒤에 나와요</p>';
  if(w.lo&&w.hi&&w.p){var pos=Math.max(0,Math.min(1,(w.p-w.lo)/(w.hi-w.lo)))*100;
    b+='<div class="rng"><div class="ll"><span>52주 최저 $'+f(w.lo)+'</span><span>최고 $'+f(w.hi)+'</span></div><div class="t"><div class="f" style="width:'+pos.toFixed(1)+'%"></div><div class="d" style="left:'+pos.toFixed(1)+'%"></div></div><div class="ll"><span>저점보다 '+pc((w.p/w.lo-1)*100)+'</span><span>고점까지 '+pc((w.hi/w.p-1)*100)+'</span></div></div>'}
  if(w.ed){var p=w.ed.split('-');b+='<span class="tag">다음 실적 '+(+p[1])+'/'+(+p[2])+'</span>'}
  b+='<p class="wmemo">'+(w.memo?IC('pen',14)+esc(w.memo):'메모 없음')+'</p><button class="pedit" onclick="wOpen('+i+')">메모 수정</button>';
  return '<div class="det'+(WOPEN[w.t]?' on':'')+'" id="wd_'+i+'">'+b+'</div>'}
function wTg(i){var sw=document.querySelector('.sw[data-i="'+i+'"]');if(sw&&sw._sw&&Date.now()-sw._sw<400)return;if(sw&&sw.classList.contains('open')){sw.classList.remove('open');return}var t=WL[i].t;WOPEN[t]=!WOPEN[t];$('wd_'+i).classList.toggle('on',WOPEN[t])}
function swipe(){[].forEach.call(document.querySelectorAll('.sw'),function(sw){var r=sw.querySelector('.swr'),x0=0,y0=0,dx=0,on=false,base=0;
  r.addEventListener('touchstart',function(e){x0=e.touches[0].clientX;y0=e.touches[0].clientY;dx=0;on=null;base=sw.classList.contains('open')?-96:0;r.style.transition='none'},{passive:true});
  r.addEventListener('touchmove',function(e){var mx=e.touches[0].clientX-x0,my=e.touches[0].clientY-y0;if(on===null)on=Math.abs(mx)>Math.abs(my)&&Math.abs(mx)>6;if(!on)return;dx=Math.max(-110,Math.min(0,base+mx));r.style.transform='translateX('+dx+'px)'},{passive:true});
  r.addEventListener('touchend',function(){r.style.transition='';r.style.transform='';if(!on)return;
    [].forEach.call(document.querySelectorAll('.sw.open'),function(o){if(o!==sw)o.classList.remove('open')});sw.classList.toggle('open',dx<-48);
    sw._sw=Date.now()})})}
function wDelT(i){var w=WL[i];if(!w)return;post({a:'wdel',tk:w.t}).then(function(j){if(j.ok){toast(j.msg);CAL=null;WL=WL.filter(function(x){return x.t!==w.t});renderWatch()}}).catch(function(){toast('삭제하지 못했어요')});
  var sw=document.querySelector('.sw[data-i="'+i+'"]');if(sw){sw.style.opacity='.3'}}
function wOpen(i){WE=i==null?null:WL[i];WI=null;$('md3').classList.add('on');$('wH').textContent=WE?WE.t+' 관심종목':'관심종목 추가';
  $('wT').value=WE?WE.t:'';$('wT').disabled=!!WE;$('wM').value=WE?(WE.memo||''):'';$('wI').innerHTML=WE?'<div><b>'+esc(WE.n||WE.t)+'</b>'+(WE.p?'$'+f(WE.p):'')+'</div>':'';
  $('wGo').textContent=WE?'메모 저장':'추가하기';$('wGo').disabled=!WE;$('wDel').style.display=WE?'':'none';if(!WE)setTimeout(function(){$('wT').focus()},250)}
function wClose(){$('md3').classList.remove('on')}
$('wT').oninput=function(){var v=this.value.toUpperCase().replace(/\s+/g,'');if(v!==this.value)this.value=v;WI=null;$('wGo').disabled=true;clearTimeout(wtm);
  if(!v){$('wI').innerHTML='';return}$('wI').innerHTML='<span>확인 중…</span>';var my=++wseq;
  wtm=setTimeout(function(){api('tk','&tk='+encodeURIComponent(v)).then(function(j){if(my!==wseq)return;
    if(!j.ok){$('wI').innerHTML='<span class="warn">'+esc(j.err||'찾지 못했어요')+'</span>';return}WI=j;
    $('wI').innerHTML=(j.logo?'<img src="'+esc(j.logo)+'" alt="">':'')+'<div><b>'+esc(j.name)+'</b>$'+f(j.p)+' <span class="'+(j.dp>=0?'up':'dn')+'">'+(j.dp>=0?'+':'')+f(j.dp)+'%</span></div>';$('wGo').disabled=false})
    .catch(function(e){if(my===wseq&&e.message!=='auth')$('wI').innerHTML='<span class="warn">확인하지 못했어요</span>'})},500)};
function wSave(){var b=$('wGo'),tk=WE?WE.t:(WI&&WI.tk);if(!tk)return;b.disabled=true;
  post({a:'wadd',tk:tk,memo:$('wM').value}).then(function(j){b.disabled=false;if(j.ok){wClose();toast(j.msg);CAL=null;loadWatch()}else toast(j.err||'저장 실패')}).catch(function(e){b.disabled=false;if(e.message!=='auth')toast('저장하지 못했어요')})}
function wDelGo(){if(!WE)return;ask({t:WE.t+'를 관심종목에서 뺄까요?',ok:'빼기',danger:1},function(){
  post({a:'wdel',tk:WE.t}).then(function(j){if(j.ok){wClose();toast(j.msg);CAL=null;WL=WL.filter(function(x){return x.t!==WE.t});renderWatch()}}).catch(function(){})})}

/* 잔고 업데이트 */
var US=null,NI=null,NTH='',NRL='',ntm=null,nseq=0;
function op(){if(!D){toast('데이터를 불러온 뒤에 할 수 있어요');return}$('md').classList.add('on');
  $('uSel').innerHTML='<button type="button" class="nw" data-v="new">+ 추가</button>'+M.H.map(function(h,i){return '<button type="button" data-v="'+h.t+'"'+(i===0?' class="on"':'')+'>'+h.t+'</button>'}).join('');US=M.H[0].t;uMode();uFill()}
function cl(){$('md').classList.remove('on');$('md').querySelector('h3').textContent='잔고 업데이트';PSTEP=null}
$('uSel').onclick=function(e){var b=e.target.closest('button');if(!b)return;
  [].forEach.call(this.children,function(x){x.classList.toggle('on',x===b)});US=b.dataset.v==='new'?'__new':b.dataset.v;uMode();
  if(US==='__new')newOpen();else uFill()};
function isNew(){return US==='__new'}
function uMode(){var n=isNew();$('uNew').style.display=n?'':'none';$('uGo').textContent=n?'추가하기':'업데이트';
  document.querySelector('#md .hint').textContent=n?'티커·수량·평단만 있으면 돼요 · 테마와 역할은 나중에 시트에서 바꿀 수 있어요':'수량을 0으로 하면 전량 매도로 기록돼요 · 여러 종목은 캡처를 Claude에게 보내도 돼요';document.querySelector('#md .sub').textContent=n?'처음 사는 종목을 추가해요 · 시트에 종목 탭이 자동으로 만들어져요':'증권사 앱에 보이는 수량·평단만 그대로 입력하세요'}
function cur(){return M.H.filter(function(h){return h.t===US})[0]}
function uFill(){var h=cur();$('uQ').value=h.q;$('uA').value=h.avg.toFixed(2);$('uSp').value='';uDiff()}
function chipRow(id,arr,sel){$(id).innerHTML=arr.map(function(x){return '<button type="button" class="chip'+(x[0]===sel?' on':'')+'" data-v="'+esc(x[0])+'">'+esc(x[1])+'</button>'}).join('')}
function newOpen(){NI=null;NTH='';NRL='';$('uT').value='';$('uI').innerHTML='';$('uQ').value='';$('uA').value='';$('uSp').value='';
  var ths=(D.themes||[]).map(function(g){return [g.n,g.n]});chipRow('uTh',[['','선택 안 함']].concat(ths).concat([['__add','+ 새 테마']]),'');
  chipRow('uRl',[['','선택 안 함'],['핵심','핵심'],['성장 베팅','성장 베팅'],['관찰용','관찰용']],'');uDiff();setTimeout(function(){$('uT').focus()},250)}
$('uTh').onclick=function(e){var b=e.target.closest('button');if(!b)return;var v=b.dataset.v;
  var box=this;if(v==='__add'){ask({t:'새 테마 이름',inp:1,ok:'추가'},function(n){var ex=[].some.call(box.children,function(x){return x.dataset.v===n});
    if(!ex){var nb=document.createElement('button');nb.type='button';nb.className='chip';nb.dataset.v=n;nb.textContent=n;box.insertBefore(nb,b)}NTH=n;[].forEach.call(box.children,function(x){x.classList.toggle('on',x.dataset.v===n)})});return}
  NTH=v;[].forEach.call(this.children,function(x){x.classList.toggle('on',x.dataset.v===v)})};
$('uRl').onclick=function(e){var b=e.target.closest('button');if(!b)return;NRL=b.dataset.v;[].forEach.call(this.children,function(x){x.classList.toggle('on',x===b)})};
$('uT').oninput=function(){var v=this.value.toUpperCase().replace(/\s+/g,'');if(v!==this.value)this.value=v;NI=null;uDiff();clearTimeout(ntm);
  if(!v){$('uI').innerHTML='';return}$('uI').innerHTML='<span>확인 중…</span>';var my=++nseq;
  ntm=setTimeout(function(){api('tk','&tk='+encodeURIComponent(v)).then(function(j){if(my!==nseq)return;
    if(!j.ok){$('uI').innerHTML='<span class="warn">'+esc(j.err||'찾지 못했어요')+'</span>';return}NI=j;
    var held=M.H.some(function(h){return h.t===j.tk});
    $('uI').innerHTML=(j.logo?'<img src="'+esc(j.logo)+'" alt="">':'')+'<div><b>'+esc(j.name)+'</b>$'+f(j.p)+' <span class="'+(j.dp>=0?'up':'dn')+'">'+(j.dp>=0?'+':'')+f(j.dp)+'%</span>'
      +(held?'<br><span class="warn">이미 보유 중이에요 · 위 목록에서 골라 주세요</span>':j.has?'<br><span>예전에 보유했던 종목이라 잔고 기록으로 이어져요</span>':'')+'</div>';
    if(held)NI=null;uDiff()}).catch(function(e){if(my===nseq&&e.message!=='auth')$('uI').innerHTML='<span class="warn">확인하지 못했어요</span>'})},500)};
function uDiff(){var D_=$('uD'),go_=$('uGo');
  if(isNew()){var q=parseFloat($('uQ').value),a=parseFloat($('uA').value);$('uSpW').style.display='none';
    if(!NI){D_.innerHTML='티커를 입력하면 회사를 확인해요';go_.disabled=true;return}
    if(!(q>0)||!(a>0)){D_.innerHTML='수량과 평단을 입력해 주세요';go_.disabled=true;return}
    go_.disabled=false;D_.innerHTML=NI.tk+' '+f(q,q%1?2:0)+'주 · 평단 $'+f(a)+' 새로 추가<small>지금가 대비 '+(NI.p/a-1>=0?'+':'')+f((NI.p/a-1)*100,1)+'% · 저장에 10~20초 걸려요</small>';return}
  var h=cur(),q=parseFloat($('uQ').value),a=parseFloat($('uA').value),d=q-h.q;$('uSpW').style.display=(q<h.q)?'':'none';
  if(!(q>=0)){D_.innerHTML='수량을 확인해 주세요';go_.disabled=true;return}
  if(d===0){D_.innerHTML=Math.abs(a-h.avg)<0.005?'변동 없음':'평단만 바뀐 경우는 Claude에게 말해 주세요';go_.disabled=true;return}
  go_.disabled=false;
  if(q===0){D_.innerHTML=h.t+' 전량 매도 ('+h.q+'주)<small>잔고 변동에 "매도"로 남아요</small>';return}
  if(d>0){var p=(q*a-h.q*h.avg)/d;if(!(p>0)){D_.innerHTML='평단이 맞는지 확인해 주세요';go_.disabled=true;return}D_.innerHTML=h.t+' +'+f(d,d%1?2:0)+'주 매수 · 평균 체결가 약 $'+f(p)+'<small>잔고 변동에 자동으로 남아요</small>';return}
  D_.innerHTML=h.t+' −'+f(-d,d%1?2:0)+'주 매도<small>매도가를 비우면 종가로 기록돼요</small>'}
$('uQ').oninput=uDiff;$('uA').oninput=uDiff;
function balGo(){var b=$('uGo'),n=isNew(),lb=n?'추가하기':'업데이트';b.disabled=true;b.textContent=n?'추가하는 중… (최대 20초)':'저장 중…';
  var o=n?{a:'add',tk:NI.tk,q:$('uQ').value,avg:$('uA').value,th:NTH,role:NRL}:{a:'bal',tk:US,q:$('uQ').value,avg:$('uA').value,sp:$('uSp').value};
  var pq=((M&&M.H)||[]).filter(function(h){return h.t==='QLD'})[0],qBuy=o.tk==='QLD'&&+o.q>(pq?pq.q:0);
  post(o).then(function(j){b.textContent=lb;if(j.ok){var ps=PSTEP,tk=o.tk;cl();toast(j.msg||'저장했어요');if(ps!=null&&tk==='QLD')setStep(ps,true);else if(qBuy){var pn=planNow();if(pn&&pn.n<3&&pn.trig(pn.n))setStep(pn.n,true)}reloadAll(true)}else{b.disabled=false;toast(j.err||'저장 실패')}})
  .catch(function(e){b.textContent=lb;b.disabled=false;if(e.message!=='auth')toast('저장하지 못했어요')})}


/* 명언 — 실제로 한 말로 확인된 것만 */
var QUOTES=[
 ['남들이 탐욕스러울 때 두려워하고, 남들이 두려워할 때 탐욕스러워져라.','워런 버핏','d'],
 ['우리가 가장 좋아하는 보유 기간은 \'영원히\'다.','워런 버핏',''],
 ['가격은 당신이 지불하는 것이고, 가치는 당신이 얻는 것이다.','워런 버핏',''],
 ['물이 빠져야 누가 벌거벗고 수영했는지 알 수 있다.','워런 버핏','u'],
 ['시간은 훌륭한 기업에게는 친구이고, 평범한 기업에게는 적이다.','워런 버핏',''],
 ['큰돈은 사고파는 데서가 아니라 기다리는 데서 나온다.','찰리 멍거','d'],
 ['복리의 첫 번째 규칙: 불필요하게 끊지 마라.','찰리 멍거','d'],
 ['무엇을 가졌는지, 왜 가졌는지 알아라.','피터 린치',''],
 ['조정 자체보다 조정에 대비하거나 예측하려다 잃은 돈이 훨씬 많다.','피터 린치','d'],
 ['주식으로 돈을 버는 진짜 비결은 겁먹고 빠져나오지 않는 것이다.','피터 린치','d'],
 ['단기적으로 시장은 투표 기계지만, 장기적으로는 저울이다.','벤저민 그레이엄',''],
 ['투자자의 가장 큰 문제, 심지어 최악의 적은 바로 자기 자신일 가능성이 크다.','벤저민 그레이엄','d'],
 ['강세장은 비관 속에 태어나 회의 속에 자라고, 낙관 속에 성숙해 행복감 속에 죽는다.','존 템플턴','du'],
 ['투자에서 가장 위험한 네 단어는 \'이번엔 다르다\'이다.','존 템플턴','u'],
 ['수정 구슬에 기대 사는 자는 깨진 유리를 먹게 된다.','레이 달리오','u'],
 ['변동성은 벌금이 아니라 수수료다.','모건 하우절','d']
];
var QI=-1;
function qctx(){var m=M;if(!m&&D){try{m=model()}catch(e){}}if(!m)return '';var v=m.idx&&m.idx.vix&&m.idx.vix.p;if(m.dayP<=-2||(v&&v>=25))return 'd';if(m.dayP>=3)return 'u';return ''}
function pickQuote(force){var cx=qctx(),pool=[];QUOTES.forEach(function(q,i){if(!cx||q[2].indexOf(cx)>=0)pool.push(i)});if(!pool.length)pool=QUOTES.map(function(q,i){return i});
  var last=+(sget('lime_q')||-1),c=pool.filter(function(i){return i!==last&&i!==QI});if(!c.length)c=pool;var i=c[Math.floor(Math.random()*c.length)];QI=i;sset('lime_q',String(i));return QUOTES[i]}
function showQuote(q){$('qtT').textContent='“'+q[0]+'”';$('qtA').textContent='— '+q[1];var e=$('qt');e.classList.remove('fade');void e.offsetWidth;e.classList.add('fade')}
function nextQuote(){showQuote(pickQuote())}
function face(){var m=M;if(!m&&D){try{m=model()}catch(e){}}var dp=m?m.dayP:0,v=m&&m.idx&&m.idx.vix&&m.idx.vix.p,k='n',I='#0B1F12';
  if(dp>=2)k='h';else if(dp<=-2)k='w';else if(v&&v>=30)k='s';
  var E={n:'<rect x="150" y="196" width="22" height="46" rx="11" fill="'+I+'"/><rect x="226" y="176" width="22" height="46" rx="11" fill="'+I+'"/>',
    h:'<path d="M146 226 Q161 198 176 226" fill="none" stroke="'+I+'" stroke-width="10" stroke-linecap="round"/><path d="M222 206 Q237 178 252 206" fill="none" stroke="'+I+'" stroke-width="10" stroke-linecap="round"/>',
    w:'<rect x="151" y="208" width="20" height="34" rx="10" fill="'+I+'"/><rect x="227" y="188" width="20" height="34" rx="10" fill="'+I+'"/><path d="M144 196 L172 186" stroke="'+I+'" stroke-width="7" stroke-linecap="round"/><path d="M226 166 L254 174" stroke="'+I+'" stroke-width="7" stroke-linecap="round"/>',
    s:'<circle cx="161" cy="219" r="15" fill="'+I+'"/><circle cx="237" cy="199" r="15" fill="'+I+'"/><circle cx="166" cy="213" r="4" fill="#fff"/><circle cx="242" cy="193" r="4" fill="#fff"/>'};
  $('splE').innerHTML=E[k]}
function splash(){var t=new Date().toDateString();if(sget('lime_spl')===t)return false;sset('lime_spl',t);face();var q=pickQuote();$('splT').textContent='“'+q[0]+'”';$('splA').textContent='— '+q[1];$('spl').classList.add('on');showQuote(q);setTimeout(hideSplash,2600);return true}
function hideSplash(){var s=$('spl');if(!s.classList.contains('on'))return;s.classList.add('out');setTimeout(function(){s.classList.remove('on','out')},350)}

/* 시작 */
(function(){TOK=sget('lime_t');var Q={};location.search.slice(1).split('&').forEach(function(x){var k=x.split('=');if(k[0])Q[k[0]]=decodeURIComponent(k[1]||'')});var t=Q.tab;if(t&&TT[t])go(t);var hidAt=0;document.addEventListener('visibilitychange',function(){if(document.hidden)hidAt=Date.now();else if(hidAt&&Date.now()-hidAt>10*60e3){go('home');[].forEach.call(document.querySelectorAll('.md.on'),function(m){m.classList.remove('on')})}});
  if(!TOK){showOb();return}$('ob').classList.add('off');
  var c=sget('lime_d');if(c){try{D=JSON.parse(c);DONE=(D.plan&&D.plan.done)||DONE;render();setStt((D.asOf||'')+' 기준',true)}catch(e){}}
  if(!splash())showQuote(pickQuote());
  applyPriv();reloadAll(false);startLive();rptCard();if(Q.r){history.replaceState(null,'',location.pathname);openRpt(Q.r)}if(Q.badge){history.replaceState(null,'',location.pathname);setTimeout(openBadges,1500)}})();

/* 발굴 · 주도주 */
var DX=sjson('lime_dx'),DXL='lead',dxbusy=0,DXD=null,DXTY='',TYL={core:'코어 후보',theme:'테마',risk:'고위험'};
var LENS={lead:['주도주','S&P 500보다 강한 상위 10% · 고점 −15% 이내 · 실적 성장'],pull:['주도주 눌림','길게 보면 주도주인데 최근 −8~25% 조정 중'],fall:['떨어진 우량주','고점 −30% 이하인데 흑자 · 매출 성장'],sur:['연속 서프라이즈','4분기 연속 실적이 예상을 넘음'],acc:['성장 가속','매출 성장률이 지난 분기보다 5%p 이상 빨라짐'],qual:['퀄리티','영업이익률 20%+ · 순이익률 10%+ · 매출 성장 10%+'],val:['저평가 성장','PER ÷ 매출 성장률 1.2 이하'],high:['신고가 + 성장','고점 −5% 이내 · 분기 매출 +15% 이상'],nw:['신규 주도주','지난주엔 주도주가 아니었음'],out:['주도주 이탈','지난주 주도주였는데 빠짐']};
var LS={lead:'주도주',pull:'눌림',fall:'떨어진 우량주',sur:'서프라이즈',acc:'성장 가속',qual:'퀄리티',val:'저평가 성장',high:'신고가'};
function loadDX(){if(DX)renderDX();else $('dxB').innerHTML='<div class="sk"><i style="width:40%"></i><i style="width:80%;height:14px"></i></div><div class="sk"><i style="width:60%"></i><i style="width:70%;height:14px"></i></div>';
  if(dxbusy)return;dxbusy=1;api('dx').then(function(j){dxbusy=0;if(!j.ok)return;DX=j.d;sset('lime_dx',JSON.stringify(DX));renderDX()}).catch(function(e){dxbusy=0;if(e.message!=='auth'&&!DX)$('dxB').innerHTML='<p class="empty">불러오지 못했어요</p>'})}
function rsn(v){return v==null?'<span class="rsn">-</span>':'<span class="rsn'+(v>=80?' h':'')+'">'+v+'</span>'}
function dxRow(t,mode){var o=DX.I[t];if(!o)return '';var L=(o.L||[]).filter(function(k){return LS[k]}),sub;
  if(mode==='fall'||mode==='pull')sub='고점 대비 '+pc(o.hg);else if(mode==='acc')sub='매출 성장 '+pc(o.revQ,0)+' · 가속 +'+f(o.acc,1)+'%p';else if(mode==='sur')sub='평균 서프라이즈 '+pc(o.sur);else if(mode==='qual')sub='영업이익률 '+f(o.opm,0)+'% · 매출 '+pc(o.revT,0);else if(mode==='val')sub='PER '+f(o.pe,1)+' · 매출 '+pc(o.revT,0);else sub=(o.sub||'')+(o.hg!=null?' · 고점 '+pc(o.hg):'');
  return '<div class="row" onclick="dxOpen(\''+esc(t)+'\')">'+lgo({t:t,logo:o.logo})+'<div class="nm"><b>'+esc(t)+(o.my?' <i class="wty">보유</i>':'')+'</b><span>'+esc(sub)+'</span>'+(mode==='five'&&(L.length||o.same)?'<div class="lt">'+L.map(function(k){return '<i class="k">'+LS[k]+'</i>'}).join('')+(o.same?'<i class="hs">보유 업종 · '+esc(o.same)+'</i>':'')+'</div>':'')+'</div><div class="rt">'+rsn(o.rs)+(o.wk?'<small class="hi">주도 '+o.wk+'주째</small>':'')+'</div></div>'}
function renderDX(){var d=DX,h='';if(!d)return;
  if(d.cov<90)h+='<div class="note" style="margin:0 0 4px">'+IC('clock',15)+'데이터 모으는 중 <b>'+d.cov+'%</b> · 처음엔 하루 정도 걸려요. 모인 종목부터 보여줘요</div>';
  var nlb=d.br&&d.br.length>1?d.br[d.br.length-2].nl:null,dl=nlb!=null?d.nl-nlb:null;
  h+='<div class="dxsec"><div class="sh"><h2>시장 체력</h2><span class="mu2">'+esc(d.at)+' 기준</span></div><div class="dxm"><div><small>주도주 수</small><b>'+d.nl+'개</b>'+(dl!=null?'<em class="'+c(dl)+'">지난주 '+(dl>=0?'+':'')+dl+'</em>':'')+'</div><div><small>신고가 근처 (고점 −5%)</small><b>'+f(d.nh,1)+'%</b></div></div>'+(d.wks<2?'<p class="foot" style="padding:8px 0 0;text-align:left">주도주 변화와 추세는 기록이 2주 쌓이면 보여요 (매주 토요일 저장)</p>':'')+'</div>';
  if(d.five.length)h+='<div class="dxsec"><div class="sh"><h2>이번 주 발굴 5선</h2><span class="mu2">렌즈 점수순 · 같은 업종 최대 2개</span></div>'+d.five.map(function(t){return dxRow(t,'five')}).join('')+'</div>';
  if(d.inds.length)h+='<div class="dxsec"><div class="sh"><h2>주도 업종</h2><span class="mu2">업종 주도력 중앙값</span></div>'+d.inds.map(function(x,i){return '<div class="ind"><span class="k">'+(i+1)+'</span><div class="nm"><b>'+esc(x.k)+'</b><span>'+x.n+'종목'+(x.nl?' · 주도주 '+x.ld.map(esc).join(', ')+(x.nl>x.ld.length?' 외 '+(x.nl-x.ld.length):''):'')+'</span></div><div class="rt"><span class="rsbar"><i style="width:'+x.rs+'%"></i></span>'+rsn(x.rs)+'</div></div>'}).join('')+'</div>';
  var held={};if(M&&M.H)M.H.forEach(function(x){held[x.t]=1});var my=(d.my||[]).filter(function(t){return !M||held[t]});
  if(my.length)h+='<div class="dxsec"><div class="sh"><h2>내 종목 주도력</h2><span class="mu2">높을수록 시장보다 강함</span></div>'+my.map(function(t){var o=d.I[t];var st=o.L.indexOf('lead')>=0?'주도주'+(o.wk?' '+o.wk+'주째':''):o.L.indexOf('pull')>=0?'주도주 눌림':o.rs>=70?'시장보다 강함':o.rs>=40?'시장 수준':'시장보다 약함';
    return '<div class="row" onclick="dxOpen(\''+esc(t)+'\')">'+lgo({t:t,logo:o.logo})+'<div class="nm"><b>'+esc(t)+'</b><span>'+st+(o.hg!=null?' · 고점 '+pc(o.hg):'')+'</span></div><div class="rt"><span class="rsbar"><i style="width:'+(o.rs||0)+'%"></i></span>'+rsn(o.rs)+'</div></div>'}).join('')+'</div>';
  var ks=['lead','pull','fall','sur','acc','qual','val','high'];if(d.nw&&d.nw.length)ks.push('nw');if(d.out&&d.out.length)ks.push('out');if(ks.indexOf(DXL)<0)DXL='lead';
  var lst=DXL==='nw'?d.nw:DXL==='out'?d.out:(d.lens[DXL]||[]);
  h+='<div class="dxsec"><div class="sh"><h2>렌즈로 찾기</h2></div><div class="chips wrap" id="dxC">'+ks.map(function(k){return '<button class="chip'+(k===DXL?' on':'')+'" data-k="'+k+'">'+LENS[k][0]+'</button>'}).join('')+'</div><p class="foot" style="padding:4px 0 6px;text-align:left">'+LENS[DXL][1]+' · '+lst.length+'개</p>'+(lst.length?lst.map(function(t){return dxRow(t,DXL)}).join(''):'<p class="empty">지금은 걸린 종목이 없어요</p>')+'</div>';
  $('dxB').innerHTML=h;var C=$('dxC');if(C)C.onclick=function(e){var b=e.target.closest('.chip');if(!b)return;DXL=b.dataset.k;renderDX()}}
function dxGo(){var t=$('dxQ').value.trim().toUpperCase();if(!t)return;$('dxQ').blur();dxOpen(t)}
function dxClose(){$('md9').classList.remove('on')}
function dxOpen(t){DXD=null;DXTY='';$('md9').classList.add('on');$('dxDt').innerHTML='<h3>'+esc(t)+'</h3><div class="sk"><i style="width:50%"></i><i style="width:80%;height:14px"></i></div><div class="sk"><i style="width:70%"></i></div>';
  api('dxt','&tk='+encodeURIComponent(t)).then(function(j){if(!j.ok){$('dxDt').innerHTML='<h3>'+esc(t)+'</h3><p class="empty">'+esc(j.err||'불러오지 못했어요')+'</p>';return}DXD=j.d;dxDet()}).catch(function(e){if(e.message!=='auth')$('dxDt').innerHTML='<h3>'+esc(t)+'</h3><p class="empty">불러오지 못했어요</p>'})}
function dxDet(){var d=DXD,hg=d.h52&&d.p?(d.p/d.h52-1)*100:null,inW=(WL||[]).some(function(w){return w.t===d.t});
  function ck(v,a,b){return v==null?'<b class="na">데이터 없음</b>':v?'<b class="ok">'+IC('ok',15)+a+'</b>':'<b class="no">'+IC('no',15)+b+'</b>'}
  var h='<div class="dxd"><div class="hh">'+lgo({t:d.t,logo:d.logo})+'<div class="nm"><b>'+esc(d.t)+'</b><span>'+esc(d.n)+(d.sub?' · '+esc(d.sub):'')+'</span></div></div>'+
    '<div class="pr">'+(d.p?'$'+f(d.p):'-')+' <span class="'+c(d.dp)+'">'+(d.dp!=null?pc(d.dp):'')+'</span></div>';
  var L=(d.L||[]).filter(function(k){return LS[k]});if(L.length)h+='<div class="lt" style="margin-bottom:6px">'+L.map(function(k){return '<i class="k">'+LS[k]+'</i>'}).join('')+'</div>';
  h+='<div class="cck"><div><span>매출 성장 (최근 3분기)</span>'+ck(d.core.grow,'계속 성장','성장 멈춤')+'</div><div><span>흑자 (최근 1년 순이익)</span>'+ck(d.core.profit,'흑자','적자')+'</div><div><span>영업이익률 (1년 전 대비)</span>'+ck(d.core.margin,'개선'+(d.omT!=null?' +'+f(d.omT,1)+'%p':''),'악화'+(d.omT!=null?' '+f(d.omT,1)+'%p':''))+'</div><div><span>해자 · 10년 들고 갈 이유</span><b class="na">'+IC('edit',14)+'직접 적기</b></div></div>';
  if(d.yoy&&d.yoy.length)h+='<small class="mu2">분기 매출 성장률 (전년 같은 분기 대비)</small><div class="yoy">'+d.yoy.slice().reverse().map(function(x){return '<div><small>'+esc(x.q)+'</small><b class="'+c(x.g)+'">'+pc(x.g,0)+'</b></div>'}).join('')+'</div>';
  h+='<div class="kv"><div><small>주도력</small><b>'+(d.rs!=null?d.rs+'점':'-')+'</b></div><div><small>S&amp;P 대비 13주</small><b class="'+c(d.rs13)+'">'+pc(d.rs13)+'</b></div><div><small>고점 대비</small><b class="'+c(hg)+'">'+pc(hg)+'</b></div>'+
    '<div><small>PER</small><b>'+(d.pe?f(d.pe,1)+'배':(d.eps!=null&&d.eps<0?'적자':'-'))+'</b></div><div><small>PSR</small><b>'+(d.ps?f(d.ps,1)+'배':'-')+'</b></div><div><small>시가총액</small><b>'+bn(d.mc)+'</b></div>'+
    '<div><small>분기 매출</small><b class="'+c(d.revQ)+'">'+pc(d.revQ,0)+'</b></div><div><small>분기 EPS</small><b class="'+c(d.epsQ)+'">'+pc(d.epsQ,0)+'</b></div><div><small>영업이익률</small><b>'+(d.opm!=null?f(d.opm,1)+'%':'-')+'</b></div></div>';
  if(d.sur&&d.sur.length){var hit=d.sur.filter(function(e){return e.s!=null&&e.s>=0}).length;h+='<div class="sub2"><span>실적 서프라이즈 (최근 '+d.sur.length+'분기)</span><span class="dots">'+d.sur.map(function(e){return '<i'+(e.s!=null&&e.s>=0?'':' class="m"')+'></i>'}).join('')+'</span><span class="abl">'+hit+'/'+d.sur.length+' 비트</span></div>'}
  if(d.rec){var r=d.rec,tt=(r.b+r.h+r.s)||1;h+='<div class="sub2"><span>애널리스트 '+tt+'명</span><span class="ab"><span style="flex:'+(r.b||.01)+';background:var(--key)"></span><span style="flex:'+(r.h||.01)+';background:#C3C8CF"></span><span style="flex:'+(r.s||.01)+';background:#7C8591"></span></span><span class="abl">매수 '+Math.round(r.b/tt*100)+'%</span></div>'}
  if(inW)h+='<button class="cta ghost" style="margin-top:18px" disabled>관심종목에 있어요</button>';
  else h+='<label class="fl" style="margin-top:18px">관심에 담기 · 유형</label><div class="tyc" id="dxTy">'+['core','theme','risk'].map(function(k){return '<button data-k="'+k+'">'+TYL[k]+'</button>'}).join('')+'</div>'+
    '<label class="fl" for="dxM">관심 이유 한 줄</label><input class="in" id="dxM" name="dxM" autocomplete="off" maxlength="60" placeholder="예: 전력 장비 수요, 4분기 연속 실적 비트"><button class="cta" id="dxAdd" onclick="dxAdd()">관심종목에 담기</button>';
  $('dxDt').innerHTML=h+'</div>';var T=$('dxTy');if(T)T.onclick=function(e){var b=e.target.closest('button');if(!b)return;DXTY=b.dataset.k;[].forEach.call(T.children,function(x){x.classList.toggle('on',x===b)})}}
function dxAdd(){var d=DXD;if(!d)return;var m=$('dxM').value.trim();if(!DXTY){toast('유형을 골라주세요');return}if(!m){toast('관심 이유를 한 줄 적어주세요');return}var b=$('dxAdd');b.disabled=true;
  post({a:'wadd',tk:d.t,memo:m,ty:DXTY}).then(function(j){b.disabled=false;if(j.ok){toast(j.msg);dxClose();CAL=null;loadWatch()}else toast(j.err||'저장 실패')}).catch(function(e){b.disabled=false;if(e.message!=='auth')toast('저장하지 못했어요')})}

/* 시안 B · 라임이 표정과 한마디 */
(function(){var I='#0B1F12';
  var EY={n:'<rect x="33" y="50" width="8" height="17" rx="4" fill="'+I+'"/><rect x="58" y="44" width="8" height="17" rx="4" fill="'+I+'"/>',
    h:'<path d="M31 60 Q37 49 43 60" fill="none" stroke="'+I+'" stroke-width="4.5" stroke-linecap="round"/><path d="M56 54 Q62 43 68 54" fill="none" stroke="'+I+'" stroke-width="4.5" stroke-linecap="round"/>',
    w:'<rect x="33" y="55" width="8" height="13" rx="4" fill="'+I+'"/><rect x="58" y="49" width="8" height="13" rx="4" fill="'+I+'"/><path d="M30 50 L42 46" stroke="'+I+'" stroke-width="3.5" stroke-linecap="round"/><path d="M57 40 L69 43" stroke="'+I+'" stroke-width="3.5" stroke-linecap="round"/>',
    s:'<circle cx="37" cy="59" r="6.5" fill="'+I+'"/><circle cx="62" cy="53" r="6.5" fill="'+I+'"/><circle cx="39" cy="57" r="1.8" fill="#fff"/><circle cx="64" cy="51" r="1.8" fill="#fff"/>'};
  function buddy(){if(!M)return;var dp=M.dayP,v=M.idx&&M.idx.vix&&M.idx.vix.p,k,t,pv=pc(dp);
    if(v&&v>=30){k='s';t='시장이 겁먹었어요. 플랜 볼까요?'}
    else if(dp>=2){k='h';t='오늘 <b>'+pv+'</b>! 신나는 날이에요'}
    else if(dp>=0){k='n';t='오늘 <b>'+pv+'</b>, 잔잔한 하루예요'}
    else if(dp>-2){k='n';t='오늘 <b>'+pv+'</b>, 쉬어가는 날이에요'}
    else{k='w';t='<b>'+pv+'</b>… 괜찮아요, 긴 항해니까'}
    if(PRIV)t=t.replace(/<b>[^<]*<\/b>/,'오늘');
    $('bEye').innerHTML=EY[k];var b=$('bub');b.innerHTML=t;requestAnimationFrame(function(){b.classList.add('on')})}
  var _rh=renderHome;renderHome=function(){_rh();buddy()};if(M)buddy()})();

/* 4단계 · 탭으로 쓰는 줄(div)도 키보드로 열 수 있게 */
(function(){function mark(){[].forEach.call(document.querySelectorAll('#sc div[onclick],#sc li[onclick]'),function(el){if(!el.hasAttribute('tabindex')){el.tabIndex=0;el.setAttribute('role','button')}})}
  document.addEventListener('keydown',function(e){if((e.key==='Enter'||e.key===' ')&&e.target.getAttribute&&e.target.getAttribute('role')==='button'&&e.target.tagName!=='BUTTON'){e.preventDefault();e.target.click()}
    if(e.key==='Escape'){var m=document.querySelector('.md.on');if(m){if(m.id==='md')cl();else m.classList.remove('on')}}});
  new MutationObserver(mark).observe(document.getElementById('sc'),{childList:true,subtree:true});mark()})();

/* 바텀시트를 손가락으로 내려서 닫기 */
(function(){
  function closeMd(md){if(md.id==='md')cl();else md.classList.remove('on')}
  [].forEach.call(document.querySelectorAll('.md'),function(md){var sh=md.querySelector('.sheet');if(!sh)return;
    var y0=null,x0=0,t0=0,dy=0,id=null,ax=null;
    sh.addEventListener('touchstart',function(e){if(y0!==null||e.touches.length>1)return;
      var t=e.target,onGrab=!!t.closest('.grab');
      if(!onGrab&&(sh.scrollTop>0||t.closest('.tk,.chips,.seg,input,textarea')))return;
      var tc=e.touches[0];id=tc.identifier;y0=tc.clientY;x0=tc.clientX;t0=Date.now();dy=0;ax=onGrab?'y':null},{passive:true});
    sh.addEventListener('touchmove',function(e){if(y0===null)return;var tc=[].filter.call(e.touches,function(x){return x.identifier===id})[0];if(!tc)return;
      var my=tc.clientY-y0,mx=tc.clientX-x0;
      if(ax===null){if(Math.abs(my)<6&&Math.abs(mx)<6)return;ax=(my>0&&Math.abs(my)>Math.abs(mx))?'y':'n';if(ax==='y')sh.classList.add('drag')}
      if(ax!=='y'){y0=null;return}
      e.preventDefault();dy=my>0?my:my*0.15;sh.style.transform='translateY('+dy+'px)';
      md.style.backgroundColor='rgba(0,0,0,'+(0.4*Math.max(0.2,1-Math.max(0,dy)/sh.offsetHeight)).toFixed(3)+')'},{passive:false});
    function end(){if(y0===null)return;var v=dy/Math.max(1,Date.now()-t0),shut=dy>sh.offsetHeight*0.3||(v>0.11&&dy>24);
      y0=null;id=null;sh.classList.remove('drag');md.style.backgroundColor='';
      if(shut){closeMd(md)}
      requestAnimationFrame(function(){sh.style.transform=''})}
    sh.addEventListener('touchend',end);sh.addEventListener('touchcancel',end);
  });
})();

/* 연간 투자 수익 목표 */
var YGY=null;
function ygCard(){var w=$('ygW'),g=D.yg;if(!g||g.prof==null){w.dataset.on='0';gtabs();return}w.dataset.on='1';$('gtabY').textContent=g.y+' 투자 수익';
  var y=g.y,a=g.amt,p=g.prof,mo=g.mo||[],cm=new Date().getMonth()+1,h='<div class="sh"><h2>'+y+' 투자 수익</h2><button class="gedit" onclick="ygOpen()">'+(a?'수정':'목표 정하기')+'</button></div>';
  h+='<div class="gtop"><b class="'+(p<0?'dn':'')+'">'+(p<0?'−':'')+won(Math.abs(p))+'</b>'+(a?'<span>/ '+won(a)+'</span><em>'+(p/a*100).toFixed(1)+'%</em>':'')+'</div>';
  if(a)h+='<div class="gbar"><i style="width:'+Math.max(0,Math.min(100,p/a*100)).toFixed(1)+'%"></i>'+[25,50,75].map(function(q){return '<s style="left:'+q+'%"></s>'}).join('')+'</div>';
  var mx=Math.max.apply(null,mo.map(function(v){return Math.abs(v||0)}).concat([a||0,1]));
  h+='<div class="ygm">'+[1,2,3,4,5,6,7,8,9,10,11,12].map(function(i){var v=mo[i-1],ht=v==null?0:Math.max(2,Math.abs(v)/mx*100);return '<div class="'+(i===cm?'cur':'')+'"><span><i class="'+(v!=null&&v<0?'neg':'')+'" style="height:'+ht.toFixed(0)+'%"></i></span><small>'+i+'</small></div>'}).join('')+(a?'<s style="bottom:'+(a/mx*100*0.78+18).toFixed(0)+'px"></s>':'')+'</div>';
  var sub=[];if(a){var left=a-p,ml=12-cm;sub.push(left<=0?IC('trophy',14)+'목표 달성!':'남은 <b>'+won(left)+'</b>'+(ml>0?' · 월평균 <b>'+won(left/ml)+'</b> 필요':' · 이번 달이 마지막'))}
  sub.push('실현 수익 '+(g.real<0?'−':'')+won(Math.abs(g.real||0)));if(g.pu!=null&&g.fxn)sub.push('달러 기준 '+(g.pu<0?'−':'+')+'$'+f(Math.abs(g.pu),0)+' · 환율 영향 '+(g.prof-g.pu*g.fxn<0?'−':'+')+won(Math.abs(g.prof-g.pu*g.fxn)));if(g.start)sub.push(g.start+'부터 계산');sub.push('<button class="glk" onclick="ygOpen()">'+(a?'목표 수정':'목표 정하기')+'</button>');
  h+='<div class="gsub"><span>'+sub.join(' · ')+'</span></div>';
  if(cm===12&&!g.next)h+='<button class="ygn" onclick="ygOpen('+(y+1)+')">'+(y+1)+'년 수익 목표 미리 정하기 ›</button>';else if(g.next)h+='<p class="ygx">'+(y+1)+'년 목표 '+won(g.next)+' · 1월 1일부터 시작해요</p>';
  w.innerHTML=h;gtabs()}
function ygOpen(y){var g=D.yg||{},cy=g.y||new Date().getFullYear();YGY=y||cy;
  $('ygY').innerHTML=[cy,cy+1].map(function(v){return '<button data-v="'+v+'"'+(v===YGY?' class="on"':'')+'>'+v+'년</button>'}).join('');
  function fill(){var v=YGY===cy?g.amt:g.next;$('ygA').value=fw(v)}fill();
  $('ygY').onclick=function(e){var b=e.target.closest('button');if(!b)return;YGY=+b.dataset.v;[].forEach.call(this.children,function(x){x.classList.toggle('on',x===b)});fill()};
  $('md10').classList.add('on')}
function ygGo(){var b=$('ygGo'),a=wv($('ygA').value);b.disabled=true;
  post({a:'ygset',y:String(YGY),amt:a}).then(function(j){b.disabled=false;if(j.ok){$('md10').classList.remove('on');toast(j.msg);reloadAll(true)}else toast(j.err||'저장 실패')}).catch(function(e){b.disabled=false;if(e.message!=='auth')toast('저장하지 못했어요')})}


/* 월 돈 흐름 */
var BK=[['live','생활비','var(--mu)'],['save','적금','#8B6FE8'],['inv','투자','var(--key)'],['emg','비상금','var(--s4)']];
var LVOP=false,PAYDAY=25;function ymNow(){var d=new Date();if(d.getDate()<PAYDAY)d=new Date(d.getFullYear(),d.getMonth()-1,1);return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)}
function ymSpan(ym){var y=+ym.slice(0,4),m=+ym.slice(5),n=m===12?1:m+1;return m+'/'+PAYDAY+'~'+n+'/'+(PAYDAY-1)}
function budCard(){var w=$('budW'),B=(D&&D.bud)||{},cur=ymNow(),ym=cur,old=false;if(!(B[ym]&&B[ym].inc)){var pk=Object.keys(B).sort().filter(function(k){return k<cur&&B[k].inc}).pop();if(pk){ym=pk;old=true}}
  var r=B[ym],mo=+ym.slice(5),h='<div class="sh"><h2>'+mo+'월 월급 돈 흐름'+(ym===cur?' <span class="bing">진행 중</span>':'')+'</h2><button class="gedit" onclick="budOpen()">'+(r&&!old?'수정':'기록')+'</button></div><p class="bsp">'+ymSpan(ym)+(old?' · 지난 기록이에요. 이번 기록은 \'기록\'을 눌러 적어요':'')+'</p>';
  if(!r||!r.inc){var pv=Object.keys(B).sort().pop();h+='<button class="gnone" onclick="budOpen()"><span>'+IC('wallet',22,'si')+'</span><div><b>이번 달 돈 흐름을 적어보세요</b><small>수입을 생활비·적금·투자·비상금으로 어떻게 나눴는지 기록해요'+(pv?' · 마지막 기록 '+(+pv.slice(5))+'월':'')+'</small></div><em>›</em></button>'}
  else{var rx=r;r=Object.assign({},r,{save:Math.max(0,(r.save||0)-(r.savx||0)),inv:Math.max(0,(r.inv||0)-(r.invx||0))});var used=0;BK.forEach(function(k){used+=r[k[0]]||0});var rest=r.inc-used;
    h+='<div class="gtop"><b>'+won(r.inc)+'</b><span>수입</span><em>저축률 '+Math.round(((r.save||0)+(r.inv||0))/r.inc*100)+'%</em></div>';
    h+='<div class="bbar">'+BK.map(function(k){var v=r[k[0]]||0;return v?'<i style="flex:'+v+';background:'+k[2]+'"></i>':''}).join('')+(rest>0?'<i style="flex:'+rest+';background:var(--card)"></i>':'')+'</div>';
    var pk=Object.keys(B).sort().filter(function(k){return k<ym}).pop(),pl=pk&&B[pk].lv,lvh='';
    if(r.lv){var rl=lvNorm(r.lv);pl=pl&&lvNorm(pl);r=Object.assign({},r,{lv:rl});var L=LVC.filter(function(c){return rl[c[0]]}).sort(function(a,b){return (a[2]>b[2]?1:a[2]<b[2]?-1:0)||rl[b[0]]-rl[a[0]]}),big=null,fx=0;L.forEach(function(c){if(c[2]==='f')fx+=rl[c[0]]});
      L.forEach(function(c){var v=r.lv[c[0]],p=pl&&pl[c[0]];if(p){var d=(v/p-1)*100;if(Math.abs(d)>=15&&(!big||Math.abs(d)>Math.abs(big[1])))big=[c[0],d]}});
      lvh='<div class="lvd'+(LVOP?' on':'')+'" id="lvd"><p class="lvs">고정비 <b>'+won(fx)+'</b> · 변동비 <b>'+won((r.live||0)-fx)+'</b></p>'+L.map(function(c){var v=r.lv[c[0]];return '<div><span>'+IC(c[1],15)+c[0]+'</span><b>'+won(v)+'</b><em>'+Math.round(v/(r.live||1)*100)+'%</em></div>'}).join('')+(big?'<p>'+big[0]+' · 지난달보다 <b class="'+(big[1]>0?'up':'dn')+'">'+pc(big[1],0)+'</b></p>':'')+'</div>'}
    h+='<div class="blg">'+BK.map(function(k){var v=r[k[0]]||0,ex=k[0]==='live'&&lvh;return '<div'+(ex?' class="lvt" onclick="LVOP=!LVOP;$(\'lvd\').classList.toggle(\'on\',LVOP)"':'')+'><span><i style="background:'+k[2]+'"></i>'+k[1]+(ex?' <u>항목별 ›</u>':'')+'</span><b>'+won(v)+'</b><em>'+Math.round(v/r.inc*100)+'%</em></div>'+(ex?lvh:'')}).join('')+'<div><span>'+(rest>=0?'남은 돈':'초과')+'</span><b class="'+(rest<0?'dn':'')+'">'+won(Math.abs(rest))+'</b><em></em></div></div>'+(rx.invx||rx.savx?'<p class="bcd">'+IC('wallet',14)+'기존 현금 추가 '+[rx.invx?'투자 <b>'+won(rx.invx)+'</b>':'',rx.savx?'적금 <b>'+won(rx.savx)+'</b>':''].filter(Boolean).join(' · ')+' <span>월급 외 자금 · 남은 돈·저축률 제외</span></p>':'')+(r.card?'<p class="bcd">'+IC('card',14)+'카드대금 <b>'+won(r.card)+'</b> <span>전월 소비분 · 지출 합계 제외</span></p>':'')}
  var ks=Object.keys(B).sort().filter(function(k){return B[k].inc&&k<=cur}).slice(-6),y=ym.slice(0,4),dv=0;Object.keys(B).forEach(function(k){if(k.slice(0,4)===y)dv+=B[k].div||0});
  var sub=[];if(ks.length>1){var a=0;ks.forEach(function(k){a+=B[k].inv||0});sub.push('최근 '+ks.length+'개월 평균 투자 <b>'+won(a/ks.length)+'</b>')}if(dv)sub.push(y+' 배당·분배금 <b>'+won(dv)+'</b>');
  if(sub.length)h+='<div class="gsub"><span>'+sub.join(' · ')+'</span></div>';h+=budTrend(B);w.innerHTML=h;var due=!(B[cur]&&B[cur].inc);w.classList.toggle('todo',due);if(due)$('budTop').appendChild(w);else $('p_ast').insertBefore(w,$('p_ast').querySelector('.foot'));insCard()}
var LVC=[['관리비','home','f'],['보험','shield','f'],['구독료','tv','f'],['학자금 대출','cap','f'],['미용','cut','f'],['통신비','phone','f'],['식비','bowl','v'],['교통','train','v'],['쇼핑','bag','v'],['데이트·여가','heart','v'],['경조사·선물','gift','v'],['의료·건강','med','v'],['생활·마트','cart','v'],['세금·기부','receipt','v'],['기타','box','v']],LVO={'주거':'관리비','통신·구독':'구독료'};
function lvNorm(lv){var o={};Object.keys(lv||{}).forEach(function(k){var n=LVO[k]||k;o[n]=(o[n]||0)+lv[k]});return o}
function lvSum(){var t=0;[].forEach.call($('bLV').querySelectorAll('input'),function(i){t+=wv(i.value)});$('bLT').textContent=t?'합계 '+fw(t)+'원':'';return t}
function budFill(){var r=((D&&D.bud)||{})[$('bM').value]||{},lv=r.lv?lvNorm(r.lv):(r.live?{'기타':r.live}:{});['inc','save','inv','emg','div','card','savx','invx'].forEach(function(k){$('b_'+k).value=fw(r[k])});
  function grp(g){return LVC.filter(function(c){return c[2]===g}).map(function(c){return '<div><small>'+IC(c[1],13)+c[0]+'</small><input class="in" data-w data-c="'+c[0]+'" inputmode="numeric" autocomplete="off" value="'+fw(lv[c[0]])+'" oninput="lvSum()"></div>'}).join('')}
  $('bLV').innerHTML='<p class="lvh">고정비 <button onclick="lvPrev()">지난달 고정비 불러오기</button></p>'+grp('f')+'<p class="lvh">변동비</p>'+grp('v');lvSum();budPv()}
function lvPrev(){var B=(D&&D.bud)||{},ym=$('bM').value,pk=Object.keys(B).sort().filter(function(k){return k<ym&&B[k].lv}).pop();if(!pk){toast('불러올 지난 기록이 없어요');return}var lv=lvNorm(B[pk].lv);
  [].forEach.call($('bLV').querySelectorAll('input'),function(i){var c=LVC.filter(function(x){return x[0]===i.dataset.c})[0];if(c&&c[2]==='f'&&lv[c[0]])i.value=fw(lv[c[0]])});lvSum();toast((+pk.slice(5))+'월 고정비를 불러왔어요')}
function budOpen(){$('bM').value=ymNow();$('bM').onchange=budFill;budFill();$('md12').classList.add('on')}
function budGo(){var b=$('bGo'),o={a:'budset',ym:$('bM').value};['inc','save','inv','emg','div','card','savx','invx'].forEach(function(k){o[k]=wv($('b_'+k).value)});o.lv={};[].forEach.call($('bLV').querySelectorAll('input'),function(i){var v=wv(i.value);if(v)o.lv[i.dataset.c]=v});o.live=lvSum();
  if(!o.inc){toast('수입을 넣어주세요');return}b.disabled=true;post(o).then(function(j){b.disabled=false;if(j.ok){$('md12').classList.remove('on');toast(j.msg);var rec={};['inc','live','save','inv','emg','div','card','savx','invx'].forEach(function(k){if(o[k]>0)rec[k]=o[k]});if(rec.savx>(rec.save||0))rec.savx=rec.save;if(rec.invx>(rec.inv||0))rec.invx=rec.inv;if(Object.keys(o.lv).length)rec.lv=o.lv;D.bud=D.bud||{};D.bud[o.ym]=rec;sset('lime_d',JSON.stringify(D));budCard();savCard();if(M)goal(M);reloadAll(true)}else toast(j.err||'저장 실패')}).catch(function(e){b.disabled=false;if(e.message!=='auth')toast('저장하지 못했어요')})}
function budPv(){var g=function(k){return wv($('b_'+k).value)},inc=g('inc'),lv=lvSum(),sv=Math.max(0,g('save')-g('savx')),iv=Math.max(0,g('inv')-g('invx')),used=lv+sv+iv+g('emg'),rest=inc-used,el=$('bPv');if(!inc){el.innerHTML='';return}
  el.innerHTML='<span>'+(rest>=0?'남은 돈':'초과')+' <b class="'+(rest<0?'dn':'')+'">'+fw(Math.abs(rest))+'원</b></span><span>저축률 <b>'+Math.round((sv+iv)/inc*100)+'%</b></span>'+(g('savx')+g('invx')?'<span>기존 현금 <b>'+fw(g('savx')+g('invx'))+'원</b> 제외</span>':'')}
document.addEventListener('input',function(e){if(e.target.closest&&e.target.closest('#md12'))budPv()});

/* 룰 지킴이 (투자 룰 v2: 5·6·7·9번) */
var LEVT=/^(RAM|AMDL|TQQQ|SOXL|SQQQ|NVDL|TSLL|UPRO|TECL|FNGU|SSO|MSTU|CONL|QLD)$/;
function ruleCard(){var w=$('rkW');if(!w||!M)return;var H=M.H,HL=D.health||{},R=[],now=new Date();
  function row(st,t,d){R.push('<div class="rkr '+st+'"><i></i><span><b>'+t+'</b><small>'+d+'</small></span></div>')}
  var p=H.filter(function(h){return h.t==='PLTR'})[0];if(p){var pw=p.w*100,ca=cashAvail();
    if(pw>60)row('mu','팔란티어 '+pw.toFixed(1)+'%','밴드 50~60% 위 · 사지 않기');
    else if(pw>=50)row('ok','팔란티어 '+pw.toFixed(1)+'%','밴드 안 · 평소처럼 소액 적립');
    else row('go','팔란티어 '+pw.toFixed(1)+'%','밴드 아래 · 매수 구간'+(ca?' · 추천 '+won(ca/3):''))}
  var hr=H.filter(function(h){var x=HL[h.t]||{};return h.t!=='QLD'&&(LEVT.test(h.t)||(x.mc!=null&&x.mc<50000))}),hw=hr.reduce(function(a,h){return a+h.w*100},0);
  row(hw>10?'warn':'ok','고위험 '+hw.toFixed(1)+'% / 10%',hr.length?hr.map(function(h){return h.t}).join(' · '):'해당 종목 없음');
  var lv=H.filter(function(h){return h.t!=='QLD'&&LEVT.test(h.t)});
  row(lv.length?'warn':'ok','레버리지',lv.length?lv.map(function(h){return h.t}).join(' · ')+' 보유 중 · 추가 매수 금지':'개별·테마 레버리지 없음');
  var ad=[];H.forEach(function(h){var L=(h.hist||[]).filter(function(x){return x[1]==='매수'&&x[3]<h.avg&&(now-new Date(x[0]))<90*864e5});if(!L.length)return;
    var last=L.map(function(x){return x[0]}).sort().pop(),gap=Math.floor((now-new Date(last))/864e5);if(L.length>3||gap<14)ad.push(h.t+' '+L.length+'회'+(gap<14?' · '+(14-gap)+'일 뒤 가능':' · 횟수 초과'))});
  row(ad.length?'warn':'ok','물타기 (90일 · 최대 3회 · 2주 간격)',ad.length?ad.join(' / '):'걸린 종목 없음');
  w.innerHTML='<p class="rkh">룰 체크 <span>투자 룰 v2</span></p>'+R.join('')}
/* 가용 예수금: 적금·예금 중 이름에 '예수금' */
function cashAvail(){var S=D&&D.sav,t=0,h=0;if(!S||!S.list)return null;S.list.forEach(function(x){if(/예수금/.test(x.n)){t+=savB(x);h=1}});return h?t:null}
/* 내 보험 */
var INS0={list:[{n:'NEW 새시대 건강파트너',co:'삼성화재',cv:'실비·배상책임',m:51164,e:'2094'},{n:'태평삼대 15년만기형',co:'삼성화재',cv:'암·뇌졸중·심근경색',m:30000,e:'2033-08'},{n:'태평삼대 플러스',co:'삼성화재',cv:'뇌혈관·허혈성·유사암',m:31000,e:'2039-10'},{n:'다이렉트 운전자보험',co:'삼성화재',cv:'운전자',m:12900,e:'2027-04-01'},{n:'다이렉트 자동차보험',co:'KB손해보험',cv:'자동차 · 월 환산',m:34918,e:'2027-04-04'}],memo:'적립보험료 16,578원 포함'};
function insD(){return (D&&D.ins&&D.ins.list)?D.ins:INS0}
function insEnd(e){var m=String(e||'').match(/^(\d{4})(?:-(\d{1,2}))?(?:-(\d{1,2}))?/);if(!m)return null;var y=+m[1],mo=m[2]?+m[2]:12,d=m[3]?+m[3]:new Date(y,mo,0).getDate();return new Date(y,mo-1,d)}
function insDd(e){var t=insEnd(e);if(!t)return null;var n=new Date();n.setHours(0,0,0,0);return Math.round((t-n)/864e5)}
function insCard(){var w=$('insW');if(!w)return;$('p_ast').insertBefore(w,$('p_ast').querySelector('.foot'));var I=insD(),L=I.list,tot=0,nx=null;
  L.forEach(function(x){tot+=x.m||0;var d=insDd(x.e);if(d!=null&&d>=0&&(!nx||d<nx[1]))nx=[x,d]});
  var h='<div class="sh"><h2>내 보험</h2><button class="gedit" onclick="insOpen()">수정</button></div>';
  if(!L.length){w.innerHTML=h+'<button class="gnone" onclick="insOpen()"><span>'+IC('shield',22,'si')+'</span><div><b>가입한 보험을 적어보세요</b><small>월 보험료와 만기를 한눈에 보여줘요</small></div><em>›</em></button>';return}
  h+='<div class="gtop"><b>월 '+fw(tot)+'원</b><span>고정 지출</span></div>'+(I.memo?'<p class="imo">'+esc(I.memo)+'</p>':'');
  if(nx)h+='<p class="bcd'+(nx[1]<=60?' soon':'')+'">'+IC('clock',14)+'가장 가까운 만기 <b>'+esc(nx[0].n)+' D-'+nx[1]+'</b> <span>'+nx[0].e.replace(/-/g,'.')+'</span></p>';
  h+='<div class="blg ins">'+L.map(function(x){var d=insDd(x.e);return '<div><span>'+esc(x.n)+'<small>'+esc([x.co,x.cv].filter(Boolean).join(' · '))+'</small></span><b>'+fw(x.m)+'원</b><em>'+(d!=null&&d>=0&&d<=365?'D-'+d:(x.e?'~'+String(x.e).replace(/-/g,'.'):''))+'</em></div>'}).join('')+'</div>';w.innerHTML=h}
function isRow(x){var d=document.createElement('div');d.className='isr';d.innerHTML='<input class="in" placeholder="보험 이름" maxlength="30" value="'+esc(x.n||'')+'"><button aria-label="삭제" onclick="this.parentNode.remove()">✕</button><label class="il"><small>보험사</small><input class="in" maxlength="20" value="'+esc(x.co||'')+'"></label><label class="il"><small>보장 (선택)</small><input class="in" maxlength="30" value="'+esc(x.cv||'')+'"></label><label class="il"><small>월 보험료 (원)</small><input class="in" inputmode="numeric" data-w value="'+fw(x.m)+'"></label><label class="il"><small>만기</small><input class="in" placeholder="2033-08" maxlength="10" value="'+esc(x.e||'')+'"></label>';$('isL').appendChild(d)}
function insOpen(){var I=insD();$('isL').innerHTML='';(I.list.length?I.list:[{}]).forEach(isRow);$('isM').value=I.memo||'';$('md14').classList.add('on')}
function insGo(){var L=[].map.call($('isL').children,function(r){var i=r.querySelectorAll('input');return {n:i[0].value.trim(),co:i[1].value.trim(),cv:i[2].value.trim(),m:wv(i[3].value),e:i[4].value.trim()}}).filter(function(x){return x.n}),o={a:'insset',list:L,memo:$('isM').value.trim()};
  var b=$('isGo');b.disabled=true;post(o).then(function(j){b.disabled=false;if(j.ok){$('md14').classList.remove('on');toast(j.msg);D.ins={list:L,memo:o.memo};sset('lime_d',JSON.stringify(D));insCard()}else toast(j.err||'저장 실패')}).catch(function(e){b.disabled=false;if(e.message!=='auth')toast('저장하지 못했어요')})}
/* 적금·예금 */
function savAuto(){var S=D&&D.sav,B=(D&&D.bud)||{},a=0;if(!S)return 0;Object.keys(B).forEach(function(k){if(k>S.d)a+=Math.max(0,(B[k].save||0)-(B[k].savx||0))+(B[k].emg||0)});return a}
function savB(x){return x.u?x.b*((M&&M.fx)||D.fx||1400):x.b}
function savTot(){var S=D&&D.sav,t=0;if(!S)return 0;S.list.forEach(function(x){t+=savB(x)});return t+savAuto()}
function gMix(m,g){var a=m.tv*m.fx,p=g.pen?penSum():0,s=savTot(),t=a+p+s;if(!t)return '';return '주식 '+Math.round(a/t*100)+'%'+(p?' · 연금 '+Math.round(p/t*100)+'%':'')+(s?' · 적금·예금 '+Math.round(s/t*100)+'%':'')}
function savCard(){var w=$('savW'),S=D&&D.sav,h='<div class="sh"><h2>적금·예금</h2><button class="gedit" onclick="savOpen()">'+(S&&S.list.length?'수정':'추가')+'</button></div>';
  if(!S||!S.list.length){w.innerHTML=h+'<button class="gnone" onclick="savOpen()"><span>'+IC('bank',22,'si')+'</span><div><b>통장 잔액을 적어두세요</b><small>목표 자산에 주식·연금과 함께 합쳐서 보여줘요</small></div><em>›</em></button>';return}
  var au=savAuto();h+='<div class="gtop"><b>'+won(savTot())+'</b></div><div class="blg">'+S.list.map(function(x){return '<div><span>'+esc(x.n)+(x.u?' <small class="mu2">$'+f(x.b,0)+'</small>':'')+'</span><b>'+won(savB(x))+'</b><em></em></div>'}).join('')+(au?'<div><span>'+(+S.d.slice(5))+'월 이후 적금·비상금 기록</span><b>+'+won(au)+'</b><em></em></div>':'')+'</div>';w.innerHTML=h}
function svRow(n,b,u){var d=document.createElement('div');d.className='svr';d.innerHTML='<input class="in" placeholder="예: 청약통장" maxlength="20" value="'+esc(n||'')+'"><input class="in" inputmode="numeric" placeholder="'+(u?'달러':'원')+'" data-w value="'+fw(b)+'"><button class="cu'+(u?' on':'')+'" aria-label="통화 바꾸기" onclick="this.classList.toggle(\'on\');this.textContent=this.classList.contains(\'on\')?\'$\':\'원\'">'+(u?'$':'원')+'</button><button aria-label="삭제" onclick="this.parentNode.remove()">✕</button>';$('svL').appendChild(d)}
function savOpen(){var S=D&&D.sav;$('svL').innerHTML='';(S&&S.list.length?S.list:[{}]).forEach(function(x){svRow(x.n,x.b,x.u)});$('md13').classList.add('on')}
function savGo(){var L=[].map.call($('svL').children,function(r){var i=r.querySelectorAll('input');return {n:i[0].value.trim(),b:wv(i[1].value),u:r.querySelector('.cu').classList.contains('on')?1:0}}).filter(function(x){return x.n});
  var b=$('svGo');b.disabled=true;post({a:'savset',list:L}).then(function(j){b.disabled=false;if(j.ok){$('md13').classList.remove('on');toast(j.msg);reloadAll(true)}else toast(j.err||'저장 실패')}).catch(function(e){b.disabled=false;if(e.message!=='auth')toast('저장하지 못했어요')})}
/* 돈 흐름 추이 */
function budTrend(B){var cy=ymNow(),ks=Object.keys(B).sort().filter(function(k){return B[k].inc&&k<=cy}).slice(-12);if(ks.length<2)return '';var mx=0;ks.forEach(function(k){mx=Math.max(mx,B[k].inc)});
  var bars=ks.map(function(k){var r=B[k];return '<div><span>'+BK.map(function(c){var v=r[c[0]]||0;return v?'<i style="height:'+(v/mx*100).toFixed(1)+'%;background:'+c[2]+'"></i>':''}).join('')+'</span><small>'+(+k.slice(5))+'</small></div>'}).join('');
  var n=ks.length,pts=ks.map(function(k,i){var r=B[k],sr=((r.save||0)+(r.inv||0))/r.inc;return ((i+0.5)/n*100).toFixed(1)+','+(100-Math.min(1,sr)*100).toFixed(1)}).join(' ');
  var last=B[ks[n-1]],lr=Math.round(((last.save||0)+(last.inv||0))/last.inc*100);
  return '<div class="btr">'+bars+'<div class="btg"><i style="top:0"><em>100%</em></i><i style="top:50%"><em>50%</em></i></div><svg viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="'+pts+'" fill="none" stroke="var(--tx)" stroke-width="1.6" vector-effect="non-scaling-stroke"/></svg></div><p class="btl"><span><i></i>저축률 (최근 '+lr+'% · 점선 눈금)</span><span>막대: 생활비·적금·투자·비상금</span></p>'}

/* 원 단위 입력: 쉼표 자동 */
function wv(v){return Math.round(parseFloat(String(v||'').replace(/[^\d.]/g,''))||0)}
function fw(n){return n?Math.round(n).toLocaleString('en-US'):''}
document.addEventListener('input',function(e){var t=e.target;if(!t.hasAttribute||!t.hasAttribute('data-w'))return;var n=wv(t.value);t.value=n?n.toLocaleString('en-US'):''});
['gA','gM','ygA','b_inc','b_save','b_inv','b_emg','b_div'].forEach(function(id){var e=$(id);if(e)e.setAttribute('data-w','')});

/* 앱 스타일 확인창 */
function ask(o,cb){$('qT').textContent=o.t;$('qS').textContent=o.s||'';$('qS').style.display=o.s?'':'none';var i=$('qI');i.style.display=o.inp?'':'none';i.value='';var k=$('qOk');k.textContent=o.ok||'확인';k.className='cta'+(o.danger?' dgr':'');
  function go(){var v=i.value.trim();if(o.inp&&!v){i.focus();return}$('mdq').classList.remove('on');cb(v)}k.onclick=go;i.onkeydown=function(e){if(e.key==='Enter')go()};$('mdq').classList.add('on');if(o.inp)setTimeout(function(){i.focus()},250)}
/* 선 아이콘 */
var ICP={home:'<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',shield:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',tv:'<rect x="3" y="5" width="18" height="13" rx="2.5"/><path d="M10.5 9.2l4 2.3-4 2.3zM8 21h8"/>',cap:'<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2.2 9 2.2 12 0v-5"/>',cut:'<circle cx="6" cy="6" r="2.6"/><circle cx="6" cy="18" r="2.6"/><path d="M8.2 7.6 20 19M8.2 16.4 20 5"/>',phone:'<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18h2"/>',bowl:'<path d="M3 12h18a9 8 0 0 1-18 0z"/><path d="M9 8c0-1.6 1.6-1.6 1.6-3.2M14 8c0-1.6 1.6-1.6 1.6-3.2"/>',train:'<rect x="5" y="3" width="14" height="14" rx="3.5"/><path d="M5 10h14M8.5 21l2-4M15.5 21l-2-4M9 13.5h.01M15 13.5h.01"/>',bag:'<path d="M5 8h14l-1.2 12.5H6.2z"/><path d="M9 10V6.5a3 3 0 0 1 6 0V10"/>',heart:'<path d="M12 20s-8-4.8-8-10.5A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 8 2.5C20 15.2 12 20 12 20z"/>',gift:'<rect x="3" y="8" width="18" height="4.5" rx="1"/><path d="M5 12.5V21h14v-8.5M12 8v13M12 8C10 4 6.5 4.5 7 7c.2 1 2 1 5 1zM12 8c2-4 5.5-3.5 5-1-.2 1-2 1-5 1z"/>',box:'<path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z"/><path d="M3 7.5l9 4.5 9-4.5M12 12v9"/>',card:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h3"/>',wallet:'<rect x="3" y="6" width="18" height="14" rx="3"/><path d="M3 10h18M16 15h2"/>',bank:'<path d="M3 9.5 12 4l9 5.5z"/><path d="M5.5 10v8M10 10v8M14 10v8M18.5 10v8M3 20.5h18"/>',trophy:'<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5.5a2.5 2.5 0 0 0 2.5 4M16 6h2.5a2.5 2.5 0 0 1-2.5 4M12 13v4M8 20.5h8"/>',pen:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',edit:'<path d="M11 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-6"/><path d="M18 3l3 3-8 8h-3v-3z"/>',ok:'<circle cx="12" cy="12" r="9"/><path d="M8 12.3l2.7 2.7L16 9.5"/>',no:'<circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/>'};
function IC(k,z,cl){return '<svg class="'+(cl||'ii')+'" width="'+z+'" height="'+z+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+ICP[k]+'</svg>'}
/* 목표 카드 탭 */
var GT=sget('lime_gt')||'g';
function gtabs(){var y=$('ygW'),g=$('goalW'),on=y.dataset.on==='1';$('gtabw').style.display=on?'':'none';g.classList.toggle('gtd',on);y.classList.toggle('gtd',on);
  if(!on){g.style.display='';y.style.display='none';return}var t=GT==='y'?'y':'g';g.style.display=t==='g'?'':'none';y.style.display=t==='y'?'':'none';
  [].forEach.call($('gtab').children,function(b){b.classList.toggle('on',b.dataset.v===t)})}
$('gtab').onclick=function(e){var b=e.target.closest('button');if(!b)return;GT=b.dataset.v;sset('lime_gt',GT);gtabs();var el=$(GT==='y'?'ygW':'goalW');el.classList.remove('fdin');void el.offsetWidth;el.classList.add('fdin')};

ICP.med='<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M12 8v8M8 12h8"/>';
ICP.cart='<circle cx="9" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/><path d="M3 4h2l2.4 11h11L21 8H6.3"/>';
ICP.receipt='<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>';
