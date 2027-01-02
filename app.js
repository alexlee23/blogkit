(()=>{
'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const won=n=>(Number(n)||0).toLocaleString('ko-KR')+'원';
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),2400)};
const clean=s=>String(s||'').replace(/\s+/g,' ').trim();
const TRADES=window.TRADES, STR=window.STRENGTHS;
const LS='blogkit-v2';

/* ---------------- 상태 ---------------- */
const F=['biz','phone','bizArea','years','bizAddr','job','place','memo','cause','mat','cost','tips'];
const BIZ=['biz','phone','bizArea','years','bizAddr'];
let st={trade:'bath',steps:[],useFaq:true,mapw:'biz',str:[],sym:[],res:[],btype:'아파트',days:'',wm:true,month:{},hist:[]};
let photos=[]; let out=null;
function save(){try{const o={...st};F.forEach(k=>o[k]=$('#'+k).value);localStorage.setItem(LS,JSON.stringify(o))}catch(e){}}
function load(){try{const o=JSON.parse(localStorage.getItem(LS)||'null');if(!o)return false;F.forEach(k=>{if(o[k]!=null)$('#'+k).value=o[k]});st={...st,...o};return true}catch(e){return false}}

/* ---------------- 칩 ---------------- */
function chips(el,items,sel,multi,key){
  $(el).innerHTML=items.map((it,i)=>{const l=Array.isArray(it)?it[0]:it;const on=multi?sel.includes(l):sel===l;return`<button type="button" class="${on?'on':''}" data-chip="${key}" data-v="${esc(l)}">${esc(l)}</button>`}).join('');
}
function renderChips(){
  const t=TRADES[st.trade];
  chips('#strengths',STR,st.str,true,'str');
  chips('#jobs',t.jobs||[],$('#job').value,false,'job');
  chips('#syms',t.sym||[],st.sym,true,'sym');
  chips('#ress',t.res||[],st.res,true,'res');
  chips('#btypes',['아파트','빌라','오피스텔','주택','상가','사무실','기타'],st.btype,false,'btype');
  chips('#dayChips',['당일','1일','2일','3일','4일','5일','1주일','2주 이상'],st.days,false,'days');
}
document.addEventListener('click',e=>{
  const c=e.target.closest('[data-chip]');if(!c)return;const k=c.dataset.chip,v=c.dataset.v;
  if(['str','sym','res'].includes(k)){const a=st[k];const i=a.indexOf(v);i>=0?a.splice(i,1):a.push(v)}
  else if(k==='job'){$('#job').value=v}
  else if(k==='btype')st.btype=v;
  else if(k==='days')st.days=st.days===v?'':v;
  renderChips();save();
});
$('#job').addEventListener('input',()=>renderChips());

/* ---------------- 업종·공정 ---------------- */
function renderTrades(){$('#trades').innerHTML=Object.entries(TRADES).map(([k,t])=>`<button type="button" data-tr="${k}" class="${k===st.trade&&st.tradePicked?'on':''}">${esc(t.label)}</button>`).join('')}
function setTrade(k,fill){
  st.trade=k;const t=TRADES[k];renderTrades();
  st.steps=t.steps.map(([n,d])=>({on:true,name:n,memo:'',def:d}));
  if(fill){$('#tips').value=t.tips;st.sym=[];st.res=[];$('#job').value=(t.jobs&&t.jobs[0])||t.job||''}
  renderSteps();renderChips();renderPhotos();save();
}
function renderSteps(){
  $('#steps').innerHTML=st.steps.map((s,i)=>`<div class="st"><div class="hd"><input type="checkbox" data-son="${i}" ${s.on?'checked':''} aria-label="${esc(s.name)} 넣기"><input class="nm" data-sname="${i}" value="${esc(s.name)}" aria-label="공정 이름"><button class="sm" type="button" data-sup="${i}" aria-label="위로">↑</button><button class="sm" type="button" data-sdel="${i}" aria-label="빼기">×</button></div><textarea rows="1" data-smemo="${i}" placeholder="한 일 (비우면: ${esc(s.def||'')})">${esc(s.memo)}</textarea></div>`).join('');
}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-tr]');if(b){st.tradePicked=true;setTrade(b.dataset.tr,true);showRnd();toast(TRADES[b.dataset.tr].label+' 틀로 바꿨어요. 🎲 랜덤 버튼도 눌러 볼 수 있어요');return}
  const u=e.target.closest('[data-sup]');if(u){const i=+u.dataset.sup;if(i>0){[st.steps[i-1],st.steps[i]]=[st.steps[i],st.steps[i-1]];renderSteps();renderPhotos();save()}return}
  const d=e.target.closest('[data-sdel]');if(d){st.steps.splice(+d.dataset.sdel,1);renderSteps();renderPhotos();save()}
});
$('#steps').addEventListener('input',e=>{const t=e.target;
  if(t.dataset.sname!=null){st.steps[+t.dataset.sname].name=t.value;renderPhotosSel()}
  if(t.dataset.smemo!=null)st.steps[+t.dataset.smemo].memo=t.value;save()});
$('#steps').addEventListener('change',e=>{const t=e.target;if(t.dataset.son!=null){st.steps[+t.dataset.son].on=t.checked;renderPhotos();save()}});
$('#addStep').onclick=()=>{st.steps.push({on:true,name:'새 공정',memo:'',def:''});renderSteps();renderPhotosSel();save()};

/* ---------------- 사진 ---------------- */
const onSteps=()=>st.steps.map((s,i)=>s.on&&clean(s.name)?'s'+i:null).filter(Boolean);
function stageLabel(v){return v==='before'?'시공 전':v==='after'?'완성':(st.steps[+v.slice(1)]?.name||'작업')}
function stageOptions(sel){
  const o=[['before','시공 전'],...onSteps().map(v=>[v,'공정: '+stageLabel(v)]),['after','완성']];
  return o.map(([v,l])=>`<option value="${v}" ${v===sel?'selected':''}>${esc(l)}</option>`).join('');
}
function autoStages(){
  const on=onSteps(),n=photos.length;const nAfter=n>=3?Math.max(1,Math.round(n*0.2)):1;
  photos.forEach((p,i)=>{if(p.manual)return;
    if(i===0)p.stage='before';else if(i>=n-nAfter)p.stage='after';
    else{const mid=Math.max(1,n-1-nAfter);p.stage=on.length?on[Math.min(on.length-1,Math.floor((i-1)/mid*on.length))]:'after'}});
}
function renderPhotos(){
  autoStages();
  const cls=s=>s==='before'?'stg-before':s==='after'?'stg-after':'stg-mid';
  $('#photos').innerHTML=photos.map((p,i)=>`<li class="${cls(p.stage)}" draggable="true" data-pi="${i}"><img src="${p.url}" alt="사진 ${i+1}"><b class="n">${i+1}</b>
   <select data-pst="${i}" aria-label="사진 ${i+1} 단계">${stageOptions(p.stage)}</select>
   <input data-pcap="${i}" value="${esc(p.cap)}" placeholder="설명 (선택)">
   <div class="ctl"><button type="button" data-pup="${i}" aria-label="앞으로">◀</button><button type="button" data-pdel="${i}" aria-label="빼기">✕</button><button type="button" data-pdn="${i}" aria-label="뒤로">▶</button></div></li>`).join('');
  $('#phCount').textContent=photos.length+'장';$('#clearPh').hidden=!photos.length;$('#phEmpty').hidden=!!photos.length;
  $('#photoTools').hidden=!photos.length||!out;
  cmpPreview();
}
function renderPhotosSel(){$$('[data-pst]').forEach(s=>{s.innerHTML=stageOptions(photos[+s.dataset.pst].stage)})}
function addFiles(list){let n=0;for(const f of list){if(!/^image\//.test(f.type))continue;if(photos.length>=40){toast('사진은 40장까지예요');break}photos.push({file:f,url:URL.createObjectURL(f),stage:'after',cap:'',manual:false});n++}if(n)toast(`사진 ${n}장을 넣었어요`);renderPhotos()}
$('#drop').onclick=()=>$('#files').click();
$('#drop').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();$('#files').click()}};
$('#files').onchange=e=>{addFiles(e.target.files);e.target.value=''};
['dragover','dragenter'].forEach(t=>$('#drop').addEventListener(t,e=>{e.preventDefault();$('#drop').classList.add('hot')}));
['dragleave','drop'].forEach(t=>$('#drop').addEventListener(t,e=>{e.preventDefault();$('#drop').classList.remove('hot')}));
$('#drop').addEventListener('drop',e=>addFiles(e.dataTransfer.files));
// 끌어서 순서 바꾸기 (a4print '고른 이미지'와 같은 방식)
let dragFrom=-1;
$('#photos').addEventListener('dragstart',e=>{const li=e.target.closest('li[data-pi]');if(!li)return;dragFrom=+li.dataset.pi;li.classList.add('dragging');try{e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',String(dragFrom))}catch(_){}});
$('#photos').addEventListener('dragend',e=>{dragFrom=-1;$$('#photos li').forEach(l=>l.classList.remove('dragging','drop-target'))});
$('#photos').addEventListener('dragover',e=>{if(dragFrom<0)return;const li=e.target.closest('li[data-pi]');e.preventDefault();$$('#photos li').forEach(l=>l.classList.toggle('drop-target',l===li))});
$('#photos').addEventListener('drop',e=>{if(dragFrom<0)return;e.preventDefault();e.stopPropagation();const li=e.target.closest('li[data-pi]');const to=li?+li.dataset.pi:photos.length-1;
  if(to!==dragFrom){const [m]=photos.splice(dragFrom,1);photos.splice(to,0,m)}dragFrom=-1;renderPhotos()});
$('#clearPh').onclick=()=>{if(!confirm(`고른 사진 ${photos.length}장을 모두 뺄까요?`))return;photos.forEach(p=>URL.revokeObjectURL(p.url));photos=[];renderPhotos();toast('사진을 모두 뺐어요')};
$('#photos').addEventListener('change',e=>{const t=e.target;if(t.dataset.pst!=null){const p=photos[+t.dataset.pst];p.stage=t.value;p.manual=true;const li=t.closest('li');if(li)li.className=p.stage==='before'?'stg-before':p.stage==='after'?'stg-after':'stg-mid';cmpPreview()}});
$('#photos').addEventListener('input',e=>{const t=e.target;if(t.dataset.pcap!=null)photos[+t.dataset.pcap].cap=t.value});
$('#photos').addEventListener('click',e=>{
  const mv=(i,j)=>{if(j<0||j>=photos.length)return;[photos[i],photos[j]]=[photos[j],photos[i]];renderPhotos()};
  const u=e.target.closest('[data-pup]');if(u)return mv(+u.dataset.pup,+u.dataset.pup-1);
  const d=e.target.closest('[data-pdn]');if(d)return mv(+d.dataset.pdn,+d.dataset.pdn+1);
  const x=e.target.closest('[data-pdel]');if(x){const i=+x.dataset.pdel;URL.revokeObjectURL(photos[i].url);photos.splice(i,1);renderPhotos()}
});

/* ---------------- 주소 한 칸 → 지역·동·건물 ---------------- */
const HO=/\d+\s*동\s*\d+\s*호|\d{2,4}\s*호|\d+-\d+호/;
function region(){
  const raw=clean($('#place').value.replace(HO,''));const tk=raw.split(' ').filter(Boolean);
  let city=[],dong='',bld=[];
  for(const t of tk){if(!dong&&/[동읍면리가]$/.test(t)&&!/(아파트|빌라|타운|맨션|오피스텔)$/.test(t)&&city.length)dong=t;else if(!dong)city.push(t);else bld.push(t)}
  if(!dong&&city.length>=2){dong=city[1];bld=city.slice(2);city=[city[0]]}
  const noProv=city.filter(t=>!/(도|특별자치도)$/.test(t)||city.length===1);
  const si=(noProv[0]||'').replace(/(특별시|광역시|특별자치시)$/,'');
  const gu=noProv.slice(1).join(' ');
  const metro=/^(서울|인천|부산|대구|광주|대전|울산)/.test(si);
  const g0=(gu.split(' ')[0]||'').replace(/(구|군)$/,'');const siShort=metro&&g0.length>=2?g0:metro?si:(si.length>2&&/[시군]$/.test(si)?si.slice(0,-1):si);
  const area2=metro&&gu?si+' '+gu:[siShort,gu].filter(Boolean).join(' ');
  return{raw,area2,city:city.join(' '),dong,bld:bld.join(' '),siShort,gu,short:[siShort,dong].filter(Boolean).join(' '),full:[city.join(' '),dong].filter(Boolean).join(' ')};
}
function showParsed(){const R=region();$('#addrWarn').hidden=!HO.test($('#place').value);
  $('#parsed').innerHTML=R.raw?`지역 <b>${esc(R.area2)||'-'}</b> · 동 <b>${esc(R.dong)||'-'}</b> · 건물 <b>${esc(R.bld)||'(없음)'}</b>`:'';mapLink()}
$('#place').addEventListener('input',showParsed);
function mapQ(){const w=st.mapw;if(w==='none')return'';if(w==='biz')return clean($('#bizAddr').value)||clean($('#biz').value);const R=region();return clean(R.full+' '+R.bld)}
function mapLink(){const q=mapQ();const a=$('#mapLink');a.hidden=!q;a.href=q?'https://map.naver.com/p/search/'+encodeURIComponent(q):'#'}
$$('input[name=mapw]').forEach(r=>r.addEventListener('change',()=>{st.mapw=r.value;mapLink();save()}));
$('#bizAddr').addEventListener('input',mapLink);$('#biz').addEventListener('input',mapLink);

/* ---------------- 문장 생성 ---------------- */
function rng(seed){let s=seed>>>0||1;return()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return((s>>>0)%100000)/100000}}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const shuffle=(r,a)=>a.map(v=>[r(),v]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);
const jo=(w,a,b)=>{const c=w.charCodeAt(w.length-1);if(c<0xAC00||c>0xD7A3)return w+a;return w+(((c-0xAC00)%28)?a:b)};
const 은=w=>jo(w,'은','는');
const sent=s=>{s=clean(s);if(!s)return'';return/[.!?"']$/.test(s)?s:s+'.'};
const lines=s=>String(s||'').split(/\n+/).map(clean).filter(Boolean);
const val=k=>String($('#'+k).value).trim();
function validate(){
  if(!st.tradePicked){toast('1단계에서 업종을 먼저 골라 주세요');$('#trades').scrollIntoView({behavior:'smooth',block:'center'});return false}
  const need=[['biz','업체명'],['phone','연락처'],['place','공사한 곳'],['job','공사 이름']];
  for(const [k,l] of need)if(!clean(val(k))){toast(l+'을(를) 적어 주세요');$('#'+k).focus();return false}
  if(!region().dong){toast('공사한 곳에 동 이름까지 적어 주세요 (예: 부천시 상동)');$('#place').focus();return false}
  if(!photos.length){toast('3단계에서 사진을 한 장 이상 골라 주세요');$('#drop').scrollIntoView({behavior:'smooth',block:'center'});return false}
  return true;
}
function build(seed){
  const t=TRADES[st.trade],r=rng(seed),R=region(),B=R.bld,bt=st.btype==='기타'?'현장':st.btype;
  const d={};F.forEach(k=>d[k]=val(k));
  const place=clean([R.short,B||bt].join(' ')),placeFull=clean([R.full,B||bt].join(' '));
  const job=clean(d.job),kw=clean(R.siShort+' '+job);
  const symS=(t.sym||[]).filter(x=>st.sym.includes(x[0])).map(x=>x[1]);
  const resS=(t.res||[]).filter(x=>st.res.includes(x[0])).map(x=>x[1]);
  const strS=STR.filter(x=>st.str.includes(x[0])).map(x=>x[1]);
  const blocks=[];const P=x=>blocks.push({t:'p',text:x}),H=x=>blocks.push({t:'h',text:x}),BL=()=>blocks.push({t:'blank'}),Bd=x=>blocks.push({t:'b',text:x});
  const used=new Set();
  const defCap=(s,k)=>{const base=s==='before'?['시공 전 모습','작업 전 현장 상태','처음 방문했을 때 모습']:s==='after'?['시공 완료 모습','완성된 모습','마무리된 현장']:[stageLabel(s)+' 작업',stageLabel(s)+' 과정',stageLabel(s)+' 진행 중'];return base[k%base.length]};
  const putPhotos=stage=>{let k=0;photos.forEach((p,i)=>{if(p.stage===stage&&!used.has(i)){used.add(i);blocks.push({t:'photo',n:i+1,cap:clean(p.cap)||defCap(stage,k++)})}})};
  let sec=0;const S=x=>{sec++;BL();H(sec+'. '+x)};

  if(st.demoMode){Bd('[체험용 예시 글입니다. 실제 업체 정보와 현장 사진으로 다시 만들어 주세요]');BL()}
  P(pick(r,['안녕하세요.','안녕하세요, 반갑습니다.','안녕하세요. 오늘도 현장 이야기를 들고 왔습니다.']));
  P(clean(`${d.bizArea?d.bizArea+'에서 ':''}${d.years?d.years+'년째 ':''}${t.short==='시공'?'현장 시공':t.label} 일을 하고 있는 ${d.biz}입니다.`));
  BL();
  P(pick(r,['혹시 이런 고민 있으신가요?','이런 문제로 고민하고 계신가요?','요즘 이런 문의를 자주 받습니다.']));
  const qs=shuffle(r,(t.worries||[]).slice()).slice(0,3);qs.forEach(w=>P('"'+w+'"'));
  BL();
  P(`오늘 소개해 드릴 현장은 ${placeFull} ${job} 현장입니다.`.replace(/\s+/g,' '));
  if(symS.length)P(pick(r,['이번 고객님께서는 ','연락 주신 고객님께서는 ','이번 현장 고객님께서는 '])+symS.join(' ').replace(/(하셨|했)어요\. (?=\S)/g,'$1고, ').replace(/^(.)/,m=>m));
  else P(pick(r,[`고객님께서 ${job} 상담을 요청해 주셨습니다.`,`${job} 문의를 주셔서 현장을 방문했습니다.`]));
  P(pick(r,['어떻게 해결했는지 처음부터 하나씩 보여 드리겠습니다.','시공 전 모습부터 완성까지 순서대로 소개해 드릴게요.','공사 전 상태부터 마무리까지 차근차근 보여 드리겠습니다.']));

  S(`${place} ${job}, 시공 전 모습`);putPhotos('before');
  if(d.cause)lines(d.cause).forEach(l=>P(sent(l)));
  else P(pick(r,['먼저 현장 상태부터 꼼꼼하게 확인했습니다.','작업 전에 현장 상태를 먼저 살펴봤습니다.','방문해서 가장 먼저 문제 부위와 주변 상태를 확인했습니다.']));
  P(pick(r,[`현장을 직접 보고 고객님과 작업 범위를 정한 뒤 ${job} 작업을 시작했습니다.`,`상태를 확인한 뒤 고객님과 상의해 ${job} 작업 방향을 정했습니다.`]));

  S(t.info[0]);P(t.info[1]);
  const on=st.steps.map((s,i)=>({...s,i})).filter(s=>s.on&&clean(s.name));
  if(on.length){
    S(st.days==='당일'?`당일에 끝낸 작업 순서`:st.days?`전체 공사 기간은 ${st.days}`:`${job} 진행 순서`);
    P(`이번 ${R.dong} ${은(job)} ${st.days==='당일'?'당일에 모두 마쳤습니다. 순서는 다음과 같습니다.':st.days?st.days+' 일정으로 진행했습니다. 순서는 다음과 같습니다.':'아래 순서로 진행했습니다.'}`.replace(/\s+/g,' '));
    P(on.map((s,k)=>`${k+1}) ${clean(s.name)}`).join('  '));
  }
  on.forEach(s=>{S(clean(s.name));putPhotos('s'+s.i);const m=lines(s.memo);if(m.length)m.forEach(l=>P(sent(l)));else if(s.def)P(s.def)});
  if(d.mat){S('사용한 자재와 규격');lines(d.mat).forEach(l=>P('- '+l.replace(/^[-·•]\s*/,'')));P(pick(r,['자재는 현장 상태와 고객님 취향에 맞춰 함께 골랐습니다.','자재는 고객님과 샘플을 보며 함께 정했습니다.']))}
  S(`${place} ${job}, 시공 완료`);putPhotos('after');
  const withCmp=hasCmp();if(withCmp)blocks.push({t:'photo',n:photos.length+1,cmp:true,cap:`${R.dong} ${job} 시공 전후 비교`.replace(/\s+/g,' ')});
  if(resS.length)resS.forEach(l=>P(l));else P(pick(r,[`${job} 작업을 깔끔하게 마무리했습니다.`,`모든 작업을 마치고 고객님과 함께 결과를 확인했습니다.`]));
  if(d.memo){BL();lines(d.memo).forEach(l=>Bd(sent(l)))}
  photos.forEach((p,i)=>{if(!used.has(i)){used.add(i);blocks.push({t:'photo',n:i+1,cap:clean(p.cap)||'현장 사진'})}});
  const tl=lines(d.tips);if(tl.length){S(pick(r,[`${job} 후 이렇게 관리해 주세요`,'오래 깨끗하게 쓰는 관리 팁','시공 후 관리 방법']));tl.forEach(l=>P('- '+sent(l.replace(/^[-·•]\s*/,''))))}
  if(st.useFaq){S(`${kw} 자주 묻는 질문`);t.faq.forEach(([q,a])=>{Bd('Q. '+q);P('A. '+a);BL()});blocks.pop()}
  S(`${kw} 비용 안내`);
  if(d.cost)P(`이번 현장은 ${d.cost} 정도로 진행했습니다. 같은 ${jo(job,'이라도','라도')} 현장 상태와 범위, 자재에 따라 비용이 달라질 수 있으니 정확한 금액은 현장 확인 후 안내해 드립니다.`);
  else P(`${job} 비용은 현장 상태와 작업 범위, 자재에 따라 달라집니다. 사진을 보내 주시거나 방문 상담 후 정확한 견적을 안내해 드립니다.`);
  S('마무리');
  P(pick(r,[`${R.area2} ${R.dong} 근처에서 ${job} 때문에 고민이시면 편하게 연락 주세요.`,`${R.short} 주변에서 ${job} 알아보고 계신다면 부담 없이 문의 주세요.`,`${R.siShort} 지역에서 ${job} 필요하시면 언제든 연락 주세요.`]).replace(/\s+/g,' '));
  strS.forEach(l=>P(l));
  P(pick(r,['현장 상태를 먼저 정확히 확인하고, 꼭 필요한 작업만 정직하게 안내해 드리겠습니다.','처음 상담부터 마무리까지 책임지고 꼼꼼하게 시공하겠습니다.','작은 부분까지 신경 써서 오래 쓰실 수 있게 시공하겠습니다.']));
  BL();Bd(d.biz);P('연락처: '+d.phone);if(d.bizAddr)P('주소: '+d.bizAddr);if(d.bizArea)P('시공 지역: '+d.bizArea);
  P('이번 시공 현장: '+clean(R.full+' '+B));
  const mq=mapQ();if(mq)blocks.push({t:'map',q:mq});

  const hook=pick(r,[st.days==='당일'?'당일 해결 후기':st.days&&st.days!=='2주 이상'?`${st.days} 만에 완성한 후기`:'꼼꼼하게 마친 후기','시공 전후 비교','현장 시공 후기']);
  const titles=[...new Set([
    clean(`${R.siShort} ${R.dong} ${B} ${job} 시공 후기`),
    clean(`${R.area2} ${R.dong} ${B||bt} ${job}, ${hook}`),
    clean(`${R.dong} ${B||bt} ${job} 후기, ${t.short} 과정과 비용 안내`)
  ])];
  const nz=s=>String(s).replace(/[^0-9A-Za-z가-힣]/g,'');
  const tags=[...new Set([nz(R.siShort+job),nz(R.dong+job),B?nz(B+job):'',nz(R.siShort+t.short),nz(R.dong+t.short),R.gu?nz(R.gu.replace(/[구군]$/,'')+job):'',nz(job),...t.tags,nz(job+'후기'),nz(R.siShort+job+'비용'),nz(d.biz)].filter(x=>x&&x.length>1))].slice(0,15);
  return{titles,blocks,tags,kw,kw2:clean(R.dong+' '+job),photoCount:photos.length+(withCmp?1:0),cmp:withCmp,date:new Date().toISOString().slice(0,10)};
}

/* ---------------- 출력 ---------------- */
function toHTML(o){return o.blocks.map(b=>{
  if(b.t==='blank')return'<p><br></p>';
  if(b.t==='h')return`<p><b><span style="font-size:19px">${esc(b.text)}</span></b></p>`;
  if(b.t==='b')return`<p><b>${esc(b.text)}</b></p>`;
  if(b.t==='photo')return`<p class="phmark"><span style="color:#e8590c"><b>▶ 사진 ${b.n}${b.cmp?' (전후 비교)':''} 넣는 곳 (사진을 넣고 이 줄은 지우세요)</b></span></p><p style="text-align:center"><b>${esc(b.cap)}</b></p>`;
  if(b.t==='map')return`<p><br></p><p class="mapmark"><span style="color:#1d4ed8"><b>▶ 지도 넣는 곳: 블로그 '장소' 버튼 → "${esc(b.q)}" 검색 (넣고 이 줄은 지우세요)</b></span></p>`;
  return`<p>${esc(b.text)}</p>`}).join('')}
function toText(o){return o.blocks.map(b=>{
  if(b.t==='blank')return'';
  if(b.t==='photo')return`▶ 사진 ${b.n}${b.cmp?' (전후 비교)':''} 넣는 곳 (사진을 넣고 이 줄은 지우세요)\n${b.cap}`;
  if(b.t==='map')return`\n▶ 지도 넣는 곳: 블로그 '장소' 버튼 → "${b.q}" 검색 (넣고 이 줄은 지우세요)`;
  return b.text}).join('\n')}
function render(keepTitle){
  if(!out)return;
  $('#outEmpty').hidden=true;$('#outBody').hidden=false;$('#regen').disabled=false;
  const cur=keepTitle&&out.titles.includes($('#title').value)?$('#title').value:out.titles[0];
  $('#titles').innerHTML=out.titles.map((t,i)=>`<label><input type="radio" name="tp" value="${i}" ${t===cur?'checked':''}><span>${esc(t)} <small class="mute">(${t.length}자)</small></span></label>`).join('');
  $('#title').value=cur;$('#preview').innerHTML=toHTML(out);
  $('#tagbox').textContent=out.tags.map(t=>'#'+t).join(' ');
  $('#kwLine').innerHTML=`이 글의 핵심 검색어: <b>${esc(out.kw)}</b> · <b>${esc(out.kw2)}</b>`;
  $('#photoTools').hidden=!photos.length;$('#shareBtn').hidden=!(navigator.canShare);
  check();
}
document.addEventListener('change',e=>{if(e.target.name==='tp'){$('#title').value=out.titles[+e.target.value];check()}});
$('#title').addEventListener('input',check);
const cnt=(h,n)=>{if(!n)return 0;let c=0,i=0;while((i=h.indexOf(n,i))>=0){c++;i+=n.length}return c};
function check(){
  if(!out)return;const t=$('#title').value,txt=toText(out),R=region(),job=clean($('#job').value);
  const body=txt.replace(/▶[^\n]*\n?/g,''),kwN=cnt(body,job),dN=cnt(body,R.dong);
  const rows=[
    [`제목 ${t.length}자 (20~40자 권장)`,t.length>=15&&t.length<=42],
    ['제목 앞쪽에 지역 이름',(t.indexOf(R.siShort)>-1&&t.indexOf(R.siShort)<10)||(t.indexOf(R.dong)>-1&&t.indexOf(R.dong)<10)],
    ['제목에 공사 이름',!!job&&t.includes(job)],
    ['제목에 특수문자 없음',!/[★☆◆◇■□●○▶◀【】♥♡※✔|#~^]/.test(t)],
    [`본문 ${body.length.toLocaleString()}자 (1,500자 이상 권장)`,body.length>=1500],
    [`본문에 공사 이름 ${kwN}번 (4~15번 적당)`,kwN>=4&&kwN<=15],
    [`본문에 동네 이름 ${dN}번 (3번 이상)`,dN>=3],
    [`사진 ${out.photoCount}장 (10장 이상 권장)`,out.photoCount>=10],
    ['손님 문제 고름',st.sym.length>0],
    ['사장님 한마디(실제 경험)',!!clean($('#memo').value)],
    [`태그 ${out.tags.length}개 (10~15개)`,out.tags.length>=10&&out.tags.length<=15],
    ['손님 집 호수 없음',!HO.test(txt)]];
  $('#check').innerHTML='<b style="font-size:15px">상위 노출 점검</b>'+rows.map(([l,ok])=>`<div><span>${esc(l)}</span><span class="${ok?'good':'bad'}">${ok?'좋음':'보완'}</span></div>`).join('');
}

/* ---------------- 내가 만든 글 ---------------- */
function renderHist(){const h=st.hist||[];$('#histN').textContent=h.length;
  $('#hist').innerHTML=h.map((x,i)=>`<div><span>${esc(x.date)} · ${esc(x.titles[0])}</span><button class="sm" type="button" data-hopen="${i}">다시 보기</button></div>`).join('')||'<p class="mute">아직 없어요.</p>'}
document.addEventListener('click',e=>{const b=e.target.closest('[data-hopen]');if(b){out=JSON.parse(JSON.stringify(st.hist[+b.dataset.hopen]));out.photoCount=out.photoCount||0;render(false);toast('예전 글을 불러왔어요');$('#out').scrollIntoView({behavior:'smooth'})}});
function pushHist(o){st.hist=[{titles:o.titles,blocks:o.blocks,tags:o.tags,kw:o.kw,kw2:o.kw2,photoCount:o.photoCount,date:o.date},...(st.hist||[])].slice(0,30);renderHist()}

/* ---------------- 버튼 ---------------- */
function countMonth(){const m=new Date().toISOString().slice(0,7);st.month=st.month||{};st.month[m]=(st.month[m]||0)+1;$('#monthCount').textContent=st.month[m]}
$('#gen').onclick=()=>{if(!validate())return;if(!useCredit())return;out=build(Math.floor(Math.random()*1e9)+1);window.__bk_last=out;render(false);countMonth();pushHist(out);save();genLabel();
  $('#genMsg').textContent=st.demoMode?'체험용 글이 완성됐어요. 실제 정보로 만들 땐 랜덤 내용을 고쳐 주세요.':'글이 완성됐어요. 확인하고 복사하세요.';if(innerWidth<1000)$('#out').scrollIntoView({behavior:'smooth'})};
$('#regen').onclick=()=>{if(!validate())return;out=build(Math.floor(Math.random()*1e9)+1);window.__bk_last=out;render(false);if(st.hist&&st.hist.length){st.hist[0]={...st.hist[0],titles:out.titles,blocks:out.blocks,tags:out.tags};renderHist();save()}toast('다른 문장으로 다시 만들었어요')};
async function copyText(text,what){try{await navigator.clipboard.writeText(text);toast(what+' 복사했어요. 블로그에 붙여넣으세요')}catch(e){fallbackCopy(text,false);toast(what+' 복사했어요')}}
function fallbackCopy(content,isHtml){const el=document.createElement(isHtml?'div':'textarea');if(isHtml){el.contentEditable='true';el.innerHTML=content}else el.value=content;
  el.style.cssText='position:fixed;left:-9999px;top:0;white-space:pre-wrap';document.body.appendChild(el);
  if(isHtml){const rg=document.createRange();rg.selectNodeContents(el);const s=getSelection();s.removeAllRanges();s.addRange(rg)}else el.select();
  try{document.execCommand('copy')}catch(e){}el.remove()}
$('#cpTitle').onclick=()=>copyText($('#title').value,'제목을');
$('#cpText').onclick=()=>out&&copyText(toText(out),'본문 글자를');
$('#cpHtml').onclick=async()=>{if(!out)return;const html=toHTML(out).replace(/ class="(phmark|mapmark)"/g,''),txt=toText(out);
  try{await navigator.clipboard.write([new ClipboardItem({'text/html':new Blob([html],{type:'text/html'}),'text/plain':new Blob([txt],{type:'text/plain'})})]);toast('본문을 서식 그대로 복사했어요. 블로그 본문에 붙여넣으세요')}
  catch(e){fallbackCopy(html,true);toast('본문을 복사했어요. 블로그 본문에 붙여넣으세요')}};
$('#cpTags').onclick=()=>out&&copyText(out.tags.map(t=>'#'+t).join(' '),'태그를');
$('#cpMapQ').onclick=()=>{const q=mapQ();if(!q){toast('지도 넣지 않음으로 되어 있어요');return}copyText(q,'지도 검색어를')};
$('#cpAcct').onclick=()=>copyText(`${CONFIG.bankName} ${CONFIG.accountNo} ${CONFIG.accountHolder}`,'계좌를');
$('#wm').onchange=()=>{st.wm=$('#wm').checked;save()};

/* ---------------- 전후 비교 사진 ---------------- */
function cmpPair(){const b=photos.findIndex(p=>p.stage==='before');let f=-1;photos.forEach((p,i)=>{if(p.stage==='after')f=i});return b>-1&&f>-1&&b!==f?[b,f]:null}
const hasCmp=()=>st.cmp!==false&&!!cmpPair();
const loadImg=src=>new Promise((ok,no)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=no;im.src=src});
async function cmpCanvas(cell){const pr=cmpPair();if(!pr)return null;
  const [A,B]=await Promise.all(pr.map(i=>loadImg(photos[i].url)));
  const g=Math.round(cell*.03),W=cell*2+g*3,H=cell+g*2;const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
  x.fillStyle='#fff';x.fillRect(0,0,W,H);
  [[A,'시공 전','#5f6670'],[B,'시공 후','#2d6cdf']].forEach(([im,lb,col],k)=>{const s=Math.min(im.naturalWidth,im.naturalHeight),sx=(im.naturalWidth-s)/2,sy=(im.naturalHeight-s)/2,dx=g+k*(cell+g);
    x.drawImage(im,sx,sy,s,s,dx,g,cell,cell);const fs=Math.max(12,Math.round(cell/16));x.font=`800 ${fs}px sans-serif`;const tw=x.measureText(lb).width;
    x.fillStyle=col;x.beginPath();x.roundRect?x.roundRect(dx+fs*.6,g+fs*.6,tw+fs*1.2,fs*1.9,fs*.95):x.rect(dx+fs*.6,g+fs*.6,tw+fs*1.2,fs*1.9);x.fill();x.fillStyle='#fff';x.fillText(lb,dx+fs*1.2,g+fs*1.9)});
  const biz=clean($('#biz').value),ph=clean($('#phone').value);
  if(st.wm&&biz&&!st.demoMode){const fs=Math.max(11,Math.round(cell/30));x.font=`700 ${fs}px sans-serif`;const tx=`${biz}  ${ph}`;const tw=x.measureText(tx).width;x.fillStyle='rgba(0,0,0,.45)';x.fillRect(W-g-tw-fs*1.4,H-g-fs*2.1,tw+fs*1.4,fs*2.1);x.fillStyle='#fff';x.fillText(tx,W-g-tw-fs*.7,H-g-fs*.7)}
  return c}
let cmpTick=0;
async function cmpPreview(){const w=$('#cmpWrap');if(!w)return;w.hidden=photos.length<2;$('#cmpOn').checked=st.cmp!==false;const img=$('#cmpPrev');
  if(photos.length<2||st.cmp===false){img.hidden=true;return}
  if(!cmpPair()){img.hidden=true;$('#cmpMsg').textContent="사진 단계에서 '시공 전' 사진과 '완성' 사진이 하나씩 있어야 만들어져요.";return}
  $('#cmpMsg').textContent="'시공 전' 첫 사진과 '완성' 마지막 사진을 나란히 붙여 글의 시공 완료 부분에 넣어요.";
  const my=++cmpTick;try{const c=await cmpCanvas(300);if(my!==cmpTick||!c)return;img.src=c.toDataURL('image/jpeg',.8);img.hidden=false}catch(e){img.hidden=true}}
$('#cmpOn').onchange=()=>{st.cmp=$('#cmpOn').checked;save();cmpPreview();if(out)toast('글 만들기를 다시 누르면 반영돼요')};

/* ---------------- 사진 정리 (번호·크기·위치정보 제거·업체명) ---------------- */
const pad=n=>String(n).padStart(2,'0');
async function processPhotos(){
  const biz=clean($('#biz').value),ph=clean($('#phone').value),res=[];
  for(let i=0;i<photos.length;i++){
    const p=photos[i];const img=await new Promise((ok,no)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=no;im.src=p.url});
    const sc=Math.min(1,1280/img.naturalWidth);const W=Math.round(img.naturalWidth*sc),H=Math.round(img.naturalHeight*sc);
    const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.drawImage(img,0,0,W,H);
    if(st.wm&&biz){const fs=Math.max(14,Math.round(W/48));x.font=`700 ${fs}px sans-serif`;const tx=`${biz}  ${ph}`;const tw=x.measureText(tx).width;
      x.fillStyle='rgba(0,0,0,.45)';x.fillRect(W-tw-fs*1.4,H-fs*2.1,tw+fs*1.4,fs*2.1);x.fillStyle='#fff';x.fillText(tx,W-tw-fs*.7,H-fs*.7)}
    const blob=await new Promise(ok=>c.toBlob(ok,'image/jpeg',.88));
    res.push({name:`${pad(i+1)}_${stageLabel(p.stage).replace(/[\\/:*?"<>|\s]/g,'')}.jpg`,blob});
  }
  if(hasCmp()){const c=await cmpCanvas(640);if(c){const blob=await new Promise(ok=>c.toBlob(ok,'image/jpeg',.88));res.push({name:`${pad(photos.length+1)}_전후비교.jpg`,blob})}}
  return res;
}
const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
const crc32=u=>{let c=0xFFFFFFFF;for(let i=0;i<u.length;i++)c=CRC[(c^u[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0};
async function makeZip(files){
  const enc=new TextEncoder(),parts=[],central=[];let off=0;
  for(const f of files){const data=new Uint8Array(await f.blob.arrayBuffer()),name=enc.encode(f.name),crc=crc32(data);
    const h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint16(8,0,true);h.setUint32(14,crc,true);h.setUint32(18,data.length,true);h.setUint32(22,data.length,true);h.setUint16(26,name.length,true);
    parts.push(h,name,data);
    const c=new DataView(new ArrayBuffer(46));c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,0x0800,true);c.setUint32(16,crc,true);c.setUint32(20,data.length,true);c.setUint32(24,data.length,true);c.setUint16(28,name.length,true);c.setUint32(42,off,true);
    central.push(c,name);off+=30+name.length+data.length}
  const csize=central.reduce((a,b)=>a+(b.byteLength),0);const e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,csize,true);e.setUint32(16,off,true);
  return new Blob([...parts,...central,e],{type:'application/zip'});
}
$('#zipBtn').onclick=async()=>{if(!photos.length)return;toast('사진을 정리하는 중이에요...');try{const fs=await processPhotos();const z=await makeZip(fs);const a=document.createElement('a');a.href=URL.createObjectURL(z);a.download=`${clean(region().dong)||'현장'}_${clean($('#job').value).replace(/\s/g,'')}_사진.zip`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000);toast(`사진 ${fs.length}장을 ZIP으로 받았어요`)}catch(e){toast('사진 정리에 실패했어요. 다시 눌러 주세요')}};
$('#shareBtn').onclick=async()=>{try{const fs=(await processPhotos()).map(f=>new File([f.blob],f.name,{type:'image/jpeg'}));if(navigator.canShare&&navigator.canShare({files:fs}))await navigator.share({files:fs,title:'시공 사진'});else toast('이 휴대폰에서는 공유가 안 돼요. ZIP으로 받아 주세요')}catch(e){if(e&&e.name!=='AbortError')toast('공유를 못 했어요. ZIP으로 받아 주세요')}};

/* ---------------- 예시·초기화 ---------------- */
/* ---------------- 랜덤으로 채워 보기 (가상 정보만) ---------------- */
const RND={biz:['하늘결','맑은손','바른','든든','새봄','한결','온누리','믿음'],tail:{bath:'욕실공방',leak:'누수탐지',drain:'설비',paper:'도배장판',interior:'인테리어',water:'방수',aircon:'에어컨케어',elec:'전기',grout:'줄눈',clean:'클린',window:'샷시',etc:'집수리'},
 place:['부천시 원미구 상동 ○○아파트','인천 부평구 산곡동 ○○아파트','수원시 영통구 영통동 ○○빌라','안양시 동안구 평촌동 ○○아파트','고양시 일산동구 백석동 ○○아파트','김포시 장기동 ○○아파트','대전 서구 둔산동 ○○빌딩','광명시 철산동 ○○아파트','성남시 분당구 정자동 ○○오피스텔','화성시 동탄2동 ○○아파트'],
 memo:['현장에서 보니 생각보다 손볼 곳이 많아서 꼼꼼하게 정리하고 마무리했습니다','작업 전후 사진을 고객님께 같이 보여 드렸더니 무척 좋아하셨어요','보이지 않는 부분까지 확인하고 작업해서 오래 쓰실 수 있을 거예요']};
const rpick=a=>a[Math.floor(Math.random()*a.length)];
function samplePhoto(i,n,label){return new Promise(ok=>{const c=document.createElement('canvas');c.width=960;c.height=720;const x=c.getContext('2d');
  const g=x.createLinearGradient(0,0,960,720);g.addColorStop(0,`hsl(${20+i*23},55%,78%)`);g.addColorStop(1,`hsl(${40+i*23},45%,62%)`);x.fillStyle=g;x.fillRect(0,0,960,720);
  x.fillStyle='rgba(0,0,0,.55)';x.font='700 64px sans-serif';x.textAlign='center';x.fillText(`체험용 사진 ${i+1}/${n}`,480,340);x.font='500 40px sans-serif';x.fillText(label,480,410);
  c.toBlob(b=>ok(new File([b],`sample${i+1}.jpg`,{type:'image/jpeg'})),'image/jpeg',.8)})}
async function randomFill(){
  const k=st.trade;const t=TRADES[k];st.steps=t.steps.map(([n,d])=>({on:true,name:n,memo:'',def:d}));renderSteps();$('#tips').value=t.tips;
  const mb=me&&users()[me]&&users()[me].biz;if(mb&&mb.biz){$('#biz').value=mb.biz;$('#phone').value=mb.phone||$('#phone').value}else{$('#biz').value=`${rpick(RND.biz)} ${RND.tail[k]} (가상 업체)`;$('#phone').value='010-0000-0000'}
  $('#job').value=rpick(t.jobs||[t.job]);$('#place').value=rpick(RND.place);
  const bt=/빌라/.test($('#place').value)?'빌라':/빌딩/.test($('#place').value)?'사무실':/오피스텔/.test($('#place').value)?'오피스텔':'아파트';st.btype=bt;
  st.days=rpick(['당일','1일','2일','3일']);
  const sh=a=>a.slice().sort(()=>Math.random()-.5);st.sym=sh(t.sym||[]).slice(0,2).map(x=>x[0]);st.res=sh(t.res||[]).slice(0,2).map(x=>x[0]);
  $('#memo').value=rpick(RND.memo);
  photos.forEach(p=>URL.revokeObjectURL(p.url));photos=[];
  const on=st.steps.filter(s=>s.on).map(s=>s.name);const n=Math.min(12,on.length+3);
  const labels=['시공 전',...on.slice(0,n-3),'완성','완성'];
  const files=await Promise.all(labels.slice(0,n).map((l,i)=>samplePhoto(i,n,l)));
  files.forEach(f=>photos.push({file:f,url:URL.createObjectURL(f),stage:'after',cap:'',manual:false,demo:true}));
  st.demoMode=true;renderChips();showParsed();renderPhotos();genLabel();save();
  toast('랜덤 체험 내용으로 채웠어요. 아래 글 만들기를 눌러 보세요');
}
const PIPS={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
const face=n=>{$('#diceFace').innerHTML=[...Array(9)].map((_,i)=>PIPS[n].includes(i)?`<b class="${n===1?'one':''}"></b>`:'<span></span>').join('')};
function rollDice(){return new Promise(done=>{const d=$('#dice');d.hidden=false;d.classList.remove('out','roll');void d.offsetWidth;d.classList.add('roll');
  let n=1;face(1+Math.floor(Math.random()*6));const iv=setInterval(()=>{n=1+Math.floor(Math.random()*6);face(n)},85);
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  setTimeout(()=>{clearInterval(iv);face(n);setTimeout(()=>{d.classList.add('out');setTimeout(()=>{d.hidden=true;d.classList.remove('out','roll')},380);done(n)},still?200:350)},still?500:1150)})}
let rolling=false;
async function diceFill(){if(rolling)return;rolling=true;const p=randomFill();await rollDice();await p;rolling=false}
$('#demo').onclick=diceFill;$('#demo2').onclick=()=>{window.scrollTo({top:0,behavior:'smooth'});diceFill()};
function showRnd(){const on=!!st.tradePicked;$('#rndBox').hidden=!on;$('#demo2').hidden=!on;$('#rndLabel').textContent=`${TRADES[st.trade].label} 랜덤으로 채워 보기`}
['biz','phone','place'].forEach(id=>$('#'+id).addEventListener('input',()=>{if(st.demoMode&&!/가상 업체|○○/.test($('#biz').value+$('#place').value)){st.demoMode=false;genLabel()}}));
$('#files').addEventListener('change',()=>{if(st.demoMode){photos=photos.filter(p=>!p.demo);renderPhotos();if(!/가상 업체/.test($('#biz').value)){st.demoMode=false;genLabel()}}});

/* ---------------- 무료 1회·이용 코드 ---------------- */
const PK='blogkit-pay';
let pay={free:0,credits:0,until:'',used:[]};
try{pay={...pay,...JSON.parse(localStorage.getItem(PK)||'{}')}}catch(e){}
const savePay=()=>{try{localStorage.setItem(PK,JSON.stringify(pay))}catch(e){}};
const today=()=>new Date().toISOString().slice(0,10);
const monthlyOn=()=>pay.until&&pay.until>=today();
const freeLeft=()=>Math.max(0,(CONFIG.freeTries??1)-pay.free);
function genLabel(){const b=$('#gen');
  if(st.demoMode)b.textContent='체험용 글 만들기 (무료)';
  else if(monthlyOn())b.textContent=`글 만들기 (월정액 ~${pay.until})`;
  else if(pay.credits>0)b.textContent=`글 만들기 (남은 ${pay.credits}건)`;
  else if(freeLeft()>0)b.textContent=`무료로 만들어 보기 (${freeLeft()}회)`;
  else b.textContent='글 만들기 (이용 코드 필요)';
  payState();}
function useCredit(){
  if(st.demoMode)return true;
  if(monthlyOn())return true;
  if(pay.credits>0){pay.credits--;savePay();return true}
  if(freeLeft()>0){pay.free++;savePay();return true}
  toast('무료 1회를 모두 쓰셨어요. 이용 코드를 넣으면 계속 만들 수 있어요');location.hash='payment';return false;
}
function payState(){const el=$('#payState');if(!el)return;
  el.innerHTML=monthlyOn()?`월정액 이용 중이에요 (<b>${pay.until}</b>까지).`:pay.credits>0?`남은 글 <b>${pay.credits}건</b>이 있어요.`:freeLeft()>0?`무료로 만들어 보기 <b>${freeLeft()}회</b>가 남아 있어요.`:'무료 1회를 모두 쓰셨어요. 아래 안내대로 입금하고 이용 코드를 넣어 주세요.'}
$('#codeBtn').onclick=()=>{const c=BKCODE.parse($('#codeIn').value);
  if(!c){toast('코드가 맞지 않아요. 받은 코드를 그대로 넣어 주세요');return}
  if(pay.used.includes(c.code)){toast('이 기기에서 이미 넣은 코드예요');return}
  pay.used.push(c.code);
  if(c.months){const base=monthlyOn()?new Date(pay.until):new Date();base.setMonth(base.getMonth()+c.months);pay.until=base.toISOString().slice(0,10);toast(`월정액이 ${pay.until}까지 켜졌어요`)}
  else{pay.credits+=c.posts;toast(`글 ${c.posts}건이 충전됐어요`);
    if(couponOn()&&confirm(`이번 결제에 가입 쿠폰(${CONFIG.joinCouponPct||50}%)을 쓰셨나요? 쓰셨다면 '확인'을 눌러 주세요`)){const u=users();u[me].coupon={...u[me].coupon,used:true,usedOn:today()};saveUsers(u);renderCoupon()}}
  savePay();genLabel();$('#codeIn').value='';setTimeout(()=>{location.hash='write'},900)};
$('#cpAcct2').onclick=()=>copyText(`${CONFIG.bankName} ${CONFIG.accountNo} ${CONFIG.accountHolder}`,'계좌를');

$('#resetAll').onclick=()=>{if(!confirm('현장 내용과 사진을 지울까요? (업체 정보는 남겨 둬요)'))return;
  ['place','memo','cause','mat','cost'].forEach(k=>$('#'+k).value='');photos.forEach(p=>URL.revokeObjectURL(p.url));photos=[];st.days='';setTrade(st.trade,true);
  out=null;st.demoMode=false;$('#outEmpty').hidden=false;$('#outBody').hidden=true;$('#regen').disabled=true;showParsed();genLabel();save();toast('지웠어요')};
document.addEventListener('input',e=>{if(F.includes(e.target.id))save()});
$('#useFaq').onchange=()=>{st.useFaq=$('#useFaq').checked;save()};

/* ---------------- 사진까지 한 번에 복사 ---------------- */
async function shrink(file,maxW,q){const url=URL.createObjectURL(file);try{const img=await new Promise((ok,no)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=no;im.src=url});
  const sc=Math.min(1,maxW/img.naturalWidth);const c=document.createElement('canvas');c.width=Math.round(img.naturalWidth*sc);c.height=Math.round(img.naturalHeight*sc);c.getContext('2d').drawImage(img,0,0,c.width,c.height);return c.toDataURL('image/jpeg',q)}finally{URL.revokeObjectURL(url)}}
function htmlWithImages(o,imgs){return o.blocks.map(b=>{
  if(b.t==='photo'){const src=imgs[b.n-1];return(src?`<p style="text-align:center"><img src="${src}" style="max-width:100%"></p>`:`<p><span style="color:#e8590c"><b>▶ 사진 ${b.n} 넣는 곳</b></span></p>`)+`<p style="text-align:center"><b>${esc(b.cap)}</b></p>`}
  if(b.t==='blank')return'<p><br></p>';if(b.t==='h')return`<p><b><span style="font-size:19px">${esc(b.text)}</span></b></p>`;if(b.t==='b')return`<p><b>${esc(b.text)}</b></p>`;
  if(b.t==='map')return`<p><br></p><p><span style="color:#1d4ed8"><b>▶ 지도 넣는 곳: 블로그 '장소' 버튼 → "${esc(b.q)}" 검색</b></span></p>`;return`<p>${esc(b.text)}</p>`}).join('')}
$('#cpAll').onclick=async()=>{if(!out)return;const msg=$('#cpAllMsg');
  const files=photos.map(p=>p.file).filter(Boolean);
  if(!files.length){msg.textContent='사진이 없어서 글만 복사해요.'}
  else msg.textContent='사진을 블로그용 크기로 줄이는 중이에요...';
  try{const imgs=[];for(const p of photos)imgs.push(p.file?await shrink(p.file,900,.72):(p.data||''));
    if(out.blocks.some(b=>b.cmp)&&cmpPair()){const c=await cmpCanvas(450);if(c)imgs[photos.length]=c.toDataURL('image/jpeg',.72)}
    const html=`<div>${htmlWithImages(out,imgs)}</div>`;const kb=Math.round(html.length/1024);
    try{await navigator.clipboard.write([new ClipboardItem({'text/html':new Blob([html],{type:'text/html'}),'text/plain':new Blob([toText(out)],{type:'text/plain'})})])}catch(e){fallbackCopy(html,true)}
    window.__bk_cpall={kb,imgs:imgs.filter(Boolean).length};
    msg.textContent=`글과 사진 ${imgs.filter(Boolean).length}장을 복사했어요 (약 ${kb.toLocaleString()}KB). 블로그 본문에 붙여넣으세요. 사진이 안 들어가면 '사진 한 번에 받기'로 올려 주세요.`;toast('글과 사진을 복사했어요')}
  catch(e){msg.textContent='복사에 실패했어요. 본문 복사 버튼을 써 주세요.'}};

/* ---------------- 간편 회원 (이 기기 전용) ---------------- */
const UK='blogkit-users',SK='blogkit-session';
const users=()=>{try{return JSON.parse(localStorage.getItem(UK)||'{}')}catch(e){return{}}};
const saveUsers=u=>localStorage.setItem(UK,JSON.stringify(u));
let me=localStorage.getItem(SK)||'';if(me&&!users()[me])me='';
async function hashPw(id,pw){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('bk:'+id+':'+pw));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
const idOk=id=>/^[A-Za-z0-9]{1,8}$/.test(id);
let dupChecked='';
function openAcct(tab){$('#acct').hidden=false;$('#jMax').textContent=CONFIG.maxSaved;$('#jDays').textContent=CONFIG.keepDays;setTab(tab||'join')}
function setTab(t){$('#joinForm').hidden=t!=='join';$('#loginForm').hidden=t!=='login';$('#tabJoin').classList.toggle('on',t==='join');$('#tabLogin').classList.toggle('on',t==='login');$('#acctTitle').textContent=t==='join'?'회원가입':'로그인'}
$('#tabJoin').onclick=()=>setTab('join');$('#tabLogin').onclick=()=>setTab('login');$('#acctX').onclick=()=>$('#acct').hidden=true;
$('#acct').addEventListener('click',e=>{if(e.target.id==='acct')$('#acct').hidden=true});
$('#loginBtn').onclick=()=>{if(me){if(confirm(`${me}님, 로그아웃할까요?`)){me='';localStorage.removeItem(SK);acctUI();toast('로그아웃했어요')}}else openAcct('join')};
$('#jId').addEventListener('input',()=>{dupChecked='';$('#jIdMsg').textContent=''});
$('#jDup').onclick=()=>{const id=$('#jId').value.trim();if(!idOk(id)){$('#jIdMsg').textContent='영문·숫자로 8글자 이하만 쓸 수 있어요.';return}
  if(users()[id]){$('#jIdMsg').textContent='이미 있는 아이디예요. 다른 아이디를 써 주세요.';dupChecked='';return}dupChecked=id;$('#jIdMsg').innerHTML='<b style="color:var(--ok)">쓸 수 있는 아이디예요.</b>'};
$('#jGo').onclick=async()=>{const id=$('#jId').value.trim(),pw=$('#jPw').value,em=$('#jEmail').value.trim();
  if(!idOk(id))return toast('아이디는 영문·숫자 8글자 이하예요');if(dupChecked!==id)return toast('아이디 중복확인을 눌러 주세요');
  if(pw.length<2)return toast('비밀번호는 2글자 이상이에요');if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em))return toast('이메일 주소를 확인해 주세요');
  const u=users();u[id]={pw:await hashPw(id,pw),email:em,created:new Date().toISOString().slice(0,10),biz:{biz:$('#jBiz').value.trim(),phone:$('#jPhone').value.trim(),bizArea:$('#jArea').value.trim(),years:$('#jYears').value.trim(),bizAddr:$('#jAddr').value.trim()},coupon:{pct:CONFIG.joinCouponPct||50,used:false,issued:today()}};
  saveUsers(u);me=id;localStorage.setItem(SK,id);$('#acct').hidden=true;autofill();acctUI();toast(`${id}님, 가입을 환영해요. 첫 결제 ${CONFIG.joinCouponPct||50}% 쿠폰을 드렸어요`)};
$('#lGo').onclick=async()=>{const id=$('#lId').value.trim(),pw=$('#lPw').value;const u=users()[id];
  if(!u||u.pw!==await hashPw(id,pw))return toast('아이디나 비밀번호가 맞지 않아요');me=id;localStorage.setItem(SK,id);$('#acct').hidden=true;autofill();acctUI();toast(`${id}님, 반가워요`)};
function autofill(){const u=users()[me];if(!u)return;Object.entries(u.biz||{}).forEach(([k,v])=>{if(v&&$('#'+k)&&!clean($('#'+k).value)){$('#'+k).value=v}});if(st.demoMode&&u.biz&&u.biz.biz){$('#biz').value=u.biz.biz;$('#phone').value=u.biz.phone||$('#phone').value}save();mapLink()}
// 업체 정보가 바뀌면 회원 정보에도 반영
BIZ.forEach(k=>$('#'+k).addEventListener('change',()=>{if(!me||st.demoMode)return;const u=users();if(!u[me])return;u[me].biz={...(u[me].biz||{}),[k]:$('#'+k).value.trim()};saveUsers(u)}));

/* ---------------- 내 저장 글 (IndexedDB, 사진은 가장 작게) ---------------- */
const DAY=864e5;
function idb(){return new Promise((ok,no)=>{const r=indexedDB.open('blogkit',1);r.onupgradeneeded=()=>r.result.createObjectStore('posts',{keyPath:'key'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
async function dbAll(){const d=await idb();return new Promise(ok=>{const q=d.transaction('posts').objectStore('posts').getAll();q.onsuccess=()=>ok(q.result||[]);q.onerror=()=>ok([])})}
async function dbPut(v){const d=await idb();return new Promise(ok=>{const t=d.transaction('posts','readwrite');t.objectStore('posts').put(v);t.oncomplete=()=>ok()})}
async function dbDel(k){const d=await idb();return new Promise(ok=>{const t=d.transaction('posts','readwrite');t.objectStore('posts').delete(k);t.oncomplete=()=>ok()})}
async function myPosts(){const now=Date.now();const all=await dbAll();for(const x of all)if(x.exp<now)await dbDel(x.key);return all.filter(x=>x.exp>=now&&x.user===me).sort((a,b)=>b.saved-a.saved)}
async function renderMine(){if(!me){$('#mineBox').hidden=true;return}$('#mineBox').hidden=false;const L=await myPosts();
  $('#mineInfo').textContent=`${L.length}/${CONFIG.maxSaved}편 · 저장한 날부터 ${CONFIG.keepDays}일 보관`;
  $('#mine').innerHTML=L.map(x=>`<div><span>${esc(x.titles[0])} <small class="mute">(사진 ${x.imgs.length}장 · ${Math.max(0,Math.ceil((x.exp-Date.now())/DAY))}일 남음)</small></span><span class="row"><button class="sm" type="button" data-mopen="${x.key}">열기</button><button class="sm" type="button" data-mdel="${x.key}">삭제</button></span></div>`).join('')||'<p class="mute">아직 저장한 글이 없어요. 글을 만든 뒤 💾 내 글에 저장을 누르세요.</p>'}
$('#saveMine').onclick=async()=>{if(!out)return;if(!me){toast('회원가입(무료)하면 글을 저장할 수 있어요');openAcct('join');return}
  const L=await myPosts();if(L.length>=CONFIG.maxSaved){if(!confirm(`저장은 ${CONFIG.maxSaved}편까지예요. 가장 오래된 글을 지우고 저장할까요?`))return;await dbDel(L[L.length-1].key)}
  toast('사진을 가장 작은 크기로 줄여 저장하는 중이에요...');
  const imgs=[];for(const p of photos)if(p.file)imgs.push(await shrink(p.file,480,.5));
  const now=Date.now();await dbPut({key:me+':'+now,user:me,saved:now,exp:now+CONFIG.keepDays*DAY,titles:out.titles,blocks:out.blocks,tags:out.tags,kw:out.kw,kw2:out.kw2,imgs,caps:photos.map(p=>p.cap),stages:photos.map(p=>p.stage)});
  renderMine();toast(`내 글에 저장했어요 (${CONFIG.keepDays}일 보관)`)};
document.addEventListener('click',async e=>{
  const o=e.target.closest('[data-mopen]');if(o){const x=(await myPosts()).find(v=>v.key===o.dataset.mopen);if(!x)return;
    photos.forEach(p=>URL.revokeObjectURL(p.url));photos=[];
    for(let i=0;i<x.imgs.length;i++){const b=await (await fetch(x.imgs[i])).blob();const f=new File([b],`saved${i+1}.jpg`,{type:'image/jpeg'});photos.push({file:f,url:URL.createObjectURL(f),stage:x.stages[i]||'after',cap:x.caps[i]||'',manual:true})}
    out={titles:x.titles,blocks:x.blocks,tags:x.tags,kw:x.kw,kw2:x.kw2,photoCount:x.imgs.length};renderPhotos();render(false);toast('저장한 글을 불러왔어요');return}
  const d=e.target.closest('[data-mdel]');if(d){if(!confirm('이 글을 지울까요?'))return;await dbDel(d.dataset.mdel);renderMine();toast('지웠어요')}
});
function acctUI(){$('#loginBtn').textContent=me?`${me}님 · 로그아웃`:'로그인·회원가입';renderMine();renderCoupon()}

/* ---------------- 가입 쿠폰 (결제 1회 할인) ---------------- */
const cpnOf=()=>{const u=me&&users()[me];return u&&u.coupon||null};
const couponOn=()=>{const c=cpnOf();return!!(c&&!c.used)};
function renderCoupon(){const pct=CONFIG.joinCouponPct||50,k=1-pct/100,c=cpnOf();
  const p=n=>won(Math.round(CONFIG.price*n*k));
  const html=couponOn()?`🎁 <b>${esc(me)}</b>님 가입 쿠폰 <b>${pct}%</b> (1회): 이번 한 번은 할인된 금액만 입금하세요. 글 1건 <b>${p(1)}</b> · 10건 <b>${p(10)}</b> · 30건 <b>${p(30)}</b> (월정액 제외). 코드를 요청할 때 <b>"가입 쿠폰 사용, 아이디 ${esc(me)}"</b>라고 같이 적어 주세요.`
    :c?`가입 쿠폰(${pct}%)은 ${esc(c.usedOn||'')}에 쓰셨어요.`
    :`🎁 회원가입(무료)하면 <b>첫 결제를 ${pct}% 할인</b>해 드려요 (1회). <button class="sm" type="button" data-join>가입하기</button>`;
  ['#cpnBox','#cpnLine'].forEach(s=>{const el=$(s);if(el)el.innerHTML=html});
  const hc=$('#heroCpn');if(hc)hc.textContent=couponOn()?`🎁 ${pct}% 쿠폰 있음 (결제 1회)`:c?'회원 이용 중':`🎁 회원가입하면 첫 결제 ${pct}% 할인`;
  const jc=$('#jCpn');if(jc)jc.innerHTML=`🎁 가입하면 <b>첫 결제 ${pct}% 할인 쿠폰(1회)</b>을 드려요.`}
document.addEventListener('click',e=>{if(e.target.closest('[data-join]'))openAcct('join')});

/* ---------------- 결제 표시 ---------------- */
function payInfo(){
  $('#heroPrice').textContent=`글 1건 ${won(CONFIG.price)}`;$('#pPrice').textContent=won(CONFIG.price);$('#cmpPrice').textContent=`글 1건 ${won(CONFIG.price)} · 월정액 ${CONFIG.monthly}`;
  $('#pMonthly').textContent=CONFIG.monthly;
  $('#pBank').textContent=CONFIG.bankName;$('#pAcct').textContent=CONFIG.accountNo;$('#pHolder').textContent=CONFIG.accountHolder;$('#pContact').textContent=CONFIG.contact;
  $('#taxNote').textContent=CONFIG.taxNotice;$('#taxNote2').textContent=CONFIG.taxNotice;
  $('#pp1').textContent=won(CONFIG.price);$('#pp10').textContent=won(CONFIG.price*10);$('#pp30').textContent=won(CONFIG.price*30);$('#ppM').textContent=CONFIG.monthly;
  const masked=/\*/.test(CONFIG.accountNo);$('#cpAcct').hidden=masked;$('#cpAcct2').hidden=masked;$('#maskNote').hidden=!masked;
  $('#qBank').textContent=CONFIG.bankName;$('#qAcct').textContent=CONFIG.accountNo;$('#qHolder').textContent=CONFIG.accountHolder;$('#qContact').textContent=CONFIG.contact;
  const m=new Date().toISOString().slice(0,7);$('#monthCount').textContent=(st.month&&st.month[m])||0;
  document.querySelectorAll('[data-qr]').forEach(el=>{el.hidden=!CONFIG.qrImage;if(CONFIG.qrImage)el.querySelector('img').src=CONFIG.qrImage});
  renderCoupon();renderFaq();
}

/* ---------------- 자주 묻는 질문 ---------------- */
function renderFaq(){const P=won(CONFIG.price),pct=CONFIG.joinCouponPct||50,ct=CONFIG.contact;
  const G=[['가격·결제',[
    ['가격은 얼마인가요?',`글 1건에 ${P}이에요. 10건은 ${won(CONFIG.price*10)}, 30건은 ${won(CONFIG.price*30)}이고, 월정액은 ${CONFIG.monthly}이에요. AI 사용료나 프로그램 설치비 같은 추가 비용은 없어요.`],
    ['돈 내기 전에 써 볼 수 있나요?',`네. 기기마다 ${CONFIG.freeTries??1}번은 무료로 실제 글을 만들 수 있어요. 업종을 고른 뒤 🎲 랜덤 버튼으로 채운 체험용 글은 횟수 제한 없이 무료예요(체험용 문구가 함께 들어가요).`],
    ['가입 쿠폰은 어떻게 쓰나요?',`회원가입하면 ${pct}% 할인 쿠폰 1장을 드려요. 결제 안내에 할인된 금액이 보이니 그 금액만 입금하시고, 코드를 요청할 때 "가입 쿠폰 사용, 아이디"를 같이 적어 주세요. 쿠폰은 업체(입금자명)마다 한 번이고 월정액에는 쓸 수 없어요.`],
    ['결제는 어떻게 하나요?',`결제 안내의 토스 QR을 찍어 입금하신 뒤 ${ct}로 업체명, 입금자명, 원하는 건수를 보내 주시면 이용 코드를 보내 드려요. 코드를 '결제·이용 코드' 화면에 넣으면 바로 쓸 수 있어요.`],
    ['환불되나요?','이용 코드를 넣기 전이라면 전액 돌려 드려요. 코드를 넣은 뒤에는 쓰지 않은 건수만큼 돌려 드려요. 문의처로 연락 주세요.'],
    ['현금영수증은요?',CONFIG.taxNotice]]],
  ['사용법',[
    ['블로그에 자동으로 올라가나요?','아니요. 완성된 글을 복사해서 사장님 블로그 글쓰기 화면에 직접 붙여넣는 방식이에요. 그래서 블로그 아이디나 비밀번호를 알려 주실 필요가 없어요.'],
    ['휴대폰으로도 되나요?','네. 현장에서 찍은 사진을 휴대폰에서 바로 골라 글을 만들 수 있어요. 앱 설치도 필요 없어요.'],
    ['사진은 몇 장 넣어야 하나요?','한 장부터 40장까지 넣을 수 있고, 검색에 잘 걸리려면 10장 이상을 권해요. 시공 전 사진과 완성 사진이 있으면 둘을 나란히 붙인 전후 비교 사진도 자동으로 만들어 드려요.'],
    ['붙여넣었는데 사진이 안 들어가요','블로그에 따라 붙여넣은 사진을 받지 않기도 해요. 그럴 땐 \'사진 한 번에 받기(ZIP)\'로 번호 붙은 사진을 받아 사진 자리에 순서대로 넣어 주세요.'],
    ['같은 글을 여러 블로그에 써도 되나요?','그대로 여러 곳에 올리면 비슷한 글로 보여 검색에서 불리할 수 있어요. \'다른 문장으로 다시\'를 눌러 문장을 바꿔 쓰세요.'],
    ['검색 상위 노출이 보장되나요?','보장할 수는 없어요. 상위에 뜨는 시공 후기 글의 형식과 점검표를 맞춰 드리지만, 순위는 블로그의 활동 이력에도 달려 있어요.'],
    ['우리 업종이 목록에 없어요','\'기타 시공\'을 고르고 공사 이름을 직접 적으면 같은 형식으로 글이 만들어져요.']]],
  ['회원·사진 보관',[
    ['꼭 가입해야 하나요?',`아니요. 가입 없이도 글을 만들 수 있어요. 가입하면 업체 정보가 자동으로 채워지고, 글을 ${CONFIG.maxSaved}편까지 저장할 수 있고, ${pct}% 쿠폰도 드려요.`],
    ['다른 휴대폰에서 로그인이 안 돼요','간편 회원은 가입한 기기(브라우저)에만 저장돼요. 다른 기기에서는 그 기기에서 새로 가입해 주세요.'],
    ['저장한 글은 얼마나 보관되나요?',`회원은 ${CONFIG.maxSaved}편까지 저장할 수 있고, 저장한 날부터 ${CONFIG.keepDays}일 뒤 자동으로 지워져요. 사진은 가장 작은 크기로 줄여서 보관해요.`],
    ['사진이나 정보가 어디로 보내지나요?','아니요. 사진과 입력한 내용은 사장님 휴대폰·PC 안에서만 처리돼요. 사진을 정리해 받거나 복사할 때는 사진 속 위치 정보(GPS)도 지워져서 손님 집 위치가 새어 나가지 않아요.'],
    ['브라우저 기록을 지웠더니 남은 건수가 없어졌어요',`남은 건수와 회원 정보는 그 기기에 저장돼서, 기록을 지우면 함께 지워져요. 받은 이용 코드를 갖고 ${ct}로 연락 주세요.`]]]];
  $('#faqList').innerHTML='<span class="chip">도움말</span>'+G.map(([g,L])=>`<h2>${esc(g)}</h2>`+L.map(([q,t])=>`<details><summary>${esc(q)}</summary><p>${esc(t)}</p></details>`).join('')).join('')+'<div class="row" style="margin-top:22px"><a href="#write"><button class="pri" type="button">글 만들러 가기</button></a><a href="#payment"><button type="button">결제·이용 코드</button></a></div>';}

/* ---------------- 시작 ---------------- */
const had=load();renderTrades();
if(had&&Array.isArray(st.steps)&&st.steps.length){renderSteps();renderChips()}else setTrade(st.trade||'bath',true);
if(clean($('#bizArea').value)||st.str.length)$('#bizSum').textContent='(입력됨)';
$('#useFaq').checked=st.useFaq!==false;$('#wm').checked=st.wm!==false;
$$('input[name=mapw]').forEach(r=>r.checked=r.value===st.mapw);
if(!/가상 업체/.test($('#biz').value))st.demoMode=false;
showParsed();payInfo();renderPhotos();renderHist();genLabel();showRnd();acctUI();
})();

/* ---------------- 샘플 글 (블로그식 목록·본문) ---------------- */
(()=>{
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const S=window.SAMPLES||[];let filt='전체';
function list(){
  const trades=['전체',...new Set(S.map(x=>x.trade))];
  $('#sFilter').innerHTML=trades.map(t=>`<button type="button" data-sf="${esc(t)}" class="${t===filt?'on':''}">${esc(t)} ${t==='전체'?S.length:S.filter(x=>x.trade===t).length}</button>`).join('');
  const rows=S.filter(x=>filt==='전체'||x.trade===filt).sort((a,b)=>b.date.localeCompare(a.date));
  $('#sGrid').innerHTML=rows.map(x=>`<a class="scard" href="#sample/${esc(x.id)}"><div class="thumb">${esc(x.trade)}<span>사진 ${x.photos}장</span></div><div class="bd"><span class="chip">${esc(x.trade)}</span> <small class="mute">${esc(x.area)} · ${esc(x.date)}</small><h3>${esc(x.title)}</h3><p>${esc(x.summary)}</p></div></a>`).join('')||'<p class="empty">샘플이 없어요.</p>';
}
function post(id){
  const x=S.find(v=>v.id===id);if(!x){location.hash='samples';return}
  let n=0;
  const body=x.body.map(([t,v])=>{
    if(t==='blank')return'<div class="gap"></div>';
    if(t==='h')return`<p class="sh">${esc(v)}</p>`;
    if(t==='b')return`<p><b>${esc(v)}</b></p>`;
    if(t==='photo'){n++;return`<figure><div class="ph2">사진 ${n}</div><figcaption>${esc(v)}</figcaption></figure>`}
    if(t==='map')return`<div class="mapbox">📍 ${esc(v)} — 네이버 블로그 '장소' 버튼으로 넣는 자리</div>`;
    return`<p>${esc(v)}</p>`;
  }).join('');
  $('#sPost').innerHTML=`<div class="backbar" style="margin:0 0 10px"><a href="#samples" class="mute">← 샘플 목록</a></div>
   <span class="chip">${esc(x.trade)}</span>
   <h1>${esc(x.title)}</h1>
   <div class="meta"><div class="av">${esc(x.company.name.slice(0,1))}</div><div><b style="color:var(--ink)">${esc(x.company.name)}</b><br>${esc(x.date)} · 샘플 글 (사진 자리는 회색 상자로 표시)</div></div>
   <div class="txt">${body}</div>
   <div class="stags">${x.tags.map(t=>'#'+esc(t)).join(' ')}</div>
   <div class="row" style="margin-top:22px"><a href="#write"><button class="pri" type="button">이런 글 만들러 가기</button></a><a href="#samples"><button type="button">다른 샘플 보기</button></a></div>`;
}
function route(){
  const h=decodeURIComponent(location.hash.slice(1));
  const isS=h==='samples'||h.startsWith('sample/'),isP=h==='payment',isF=h==='faq';
  $('#pageMain').hidden=isS||isP||isF;$('#pageSamples').hidden=!isS;$('#pagePay').hidden=!isP;$('#pageFaq').hidden=!isF;
  if(isP||isF){window.scrollTo(0,0);return}
  if(!isS){if(h&&h!=='payment'){const el=document.getElementById(h);if(el)setTimeout(()=>el.scrollIntoView(),0)}return}
  if(h.startsWith('sample/')){$('#sList').hidden=true;$('#sPost').hidden=false;post(h.slice(7))}
  else{$('#sList').hidden=false;$('#sPost').hidden=true;list()}
  window.scrollTo(0,0);
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-sf]');if(b){filt=b.dataset.sf;list()}});
addEventListener('hashchange',route);route();
})();
