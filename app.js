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
function renderTrades(){$('#trades').innerHTML=Object.entries(TRADES).map(([k,t])=>`<button type="button" data-tr="${k}" class="${k===st.trade?'on':''}">${esc(t.label)}</button>`).join('')}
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
  const b=e.target.closest('[data-tr]');if(b){setTrade(b.dataset.tr,true);toast(TRADES[b.dataset.tr].label+' 틀로 바꿨어요');return}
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
  $('#photos').innerHTML=photos.map((p,i)=>`<div class="ph"><div class="im"><img src="${p.url}" alt="사진 ${i+1}"><b>${i+1}</b></div><div>
   <select data-pst="${i}" aria-label="사진 ${i+1} 단계">${stageOptions(p.stage)}</select>
   <input data-pcap="${i}" value="${esc(p.cap)}" placeholder="설명 (선택)" style="margin-top:6px">
   <div class="ctl"><button class="sm" type="button" data-pup="${i}">↑</button><button class="sm" type="button" data-pdn="${i}">↓</button><button class="sm" type="button" data-pdel="${i}">빼기</button></div></div></div>`).join('');
  $('#photoTools').hidden=!photos.length||!out;
}
function renderPhotosSel(){$$('[data-pst]').forEach(s=>{s.innerHTML=stageOptions(photos[+s.dataset.pst].stage)})}
function addFiles(list){let n=0;for(const f of list){if(!/^image\//.test(f.type))continue;if(photos.length>=40){toast('사진은 40장까지예요');break}photos.push({file:f,url:URL.createObjectURL(f),stage:'after',cap:'',manual:false});n++}if(n)toast(`사진 ${n}장을 넣었어요`);renderPhotos()}
$('#drop').onclick=()=>$('#files').click();
$('#drop').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();$('#files').click()}};
$('#files').onchange=e=>{addFiles(e.target.files);e.target.value=''};
['dragover','dragenter'].forEach(t=>$('#drop').addEventListener(t,e=>{e.preventDefault();$('#drop').classList.add('hot')}));
['dragleave','drop'].forEach(t=>$('#drop').addEventListener(t,e=>{e.preventDefault();$('#drop').classList.remove('hot')}));
$('#drop').addEventListener('drop',e=>addFiles(e.dataTransfer.files));
$('#photos').addEventListener('change',e=>{const t=e.target;if(t.dataset.pst!=null){const p=photos[+t.dataset.pst];p.stage=t.value;p.manual=true}});
$('#photos').addEventListener('input',e=>{const t=e.target;if(t.dataset.pcap!=null)photos[+t.dataset.pcap].cap=t.value});
$('#photos').addEventListener('click',e=>{
  const mv=(i,j)=>{if(j<0||j>=photos.length)return;[photos[i],photos[j]]=[photos[j],photos[i]];photos[i].manual=photos[j].manual=true;renderPhotos()};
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
  const need=[['biz','업체명'],['phone','연락처'],['place','공사한 곳'],['job','공사 이름']];
  for(const [k,l] of need)if(!clean(val(k))){toast(l+'을(를) 적어 주세요');if(BIZ.includes(k))$('#bizCard').open=true;$('#'+k).focus();return false}
  if(!region().dong){toast('공사한 곳에 동 이름까지 적어 주세요 (예: 부천시 상동)');$('#place').focus();return false}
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
  return{titles,blocks,tags,kw,kw2:clean(R.dong+' '+job),photoCount:photos.length,date:new Date().toISOString().slice(0,10)};
}

/* ---------------- 출력 ---------------- */
function toHTML(o){return o.blocks.map(b=>{
  if(b.t==='blank')return'<p><br></p>';
  if(b.t==='h')return`<p><b><span style="font-size:19px">${esc(b.text)}</span></b></p>`;
  if(b.t==='b')return`<p><b>${esc(b.text)}</b></p>`;
  if(b.t==='photo')return`<p class="phmark"><span style="color:#e8590c"><b>▶ 사진 ${b.n} 넣는 곳 (사진을 넣고 이 줄은 지우세요)</b></span></p><p style="text-align:center"><b>${esc(b.cap)}</b></p>`;
  if(b.t==='map')return`<p><br></p><p class="mapmark"><span style="color:#1d4ed8"><b>▶ 지도 넣는 곳: 블로그 '장소' 버튼 → "${esc(b.q)}" 검색 (넣고 이 줄은 지우세요)</b></span></p>`;
  return`<p>${esc(b.text)}</p>`}).join('')}
function toText(o){return o.blocks.map(b=>{
  if(b.t==='blank')return'';
  if(b.t==='photo')return`▶ 사진 ${b.n} 넣는 곳 (사진을 넣고 이 줄은 지우세요)\n${b.cap}`;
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
$('#gen').onclick=()=>{if(!validate())return;out=build(Math.floor(Math.random()*1e9)+1);window.__bk_last=out;render(false);countMonth();pushHist(out);save();
  $('#genMsg').textContent='글이 완성됐어요. 확인하고 복사하세요.';if(innerWidth<1000)$('#out').scrollIntoView({behavior:'smooth'})};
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
$('#demo').onclick=()=>{
  if(!confirm('예시 내용으로 채울까요? 지금 적은 현장 내용은 바뀌어요.'))return;
  setTrade('paper',true);$('#job').value='도배 장판';$('#place').value='인천 부평구 산곡동 ○○아파트';st.btype='아파트';st.days='2일';st.sym=['이사 전','곰팡이'];st.res=['밝아짐','곰팡이 처리','일정 맞춤'];
  $('#memo').value='벽지를 걷어 보니 곰팡이가 안쪽까지 번져 있어서, 반나절 말리고 방습 처리까지 한 뒤 마감했습니다';
  if(!clean($('#biz').value)){$('#biz').value='예시도배(가상 업체)';$('#phone').value='010-0000-0000';$('#bizArea').value='인천 부평·계양';$('#years').value='15';st.str=['당일 방문','무료 견적']}
  renderChips();showParsed();save();toast('예시로 채웠어요. 사진을 넣고 글 만들기를 눌러 보세요')};
$('#resetAll').onclick=()=>{if(!confirm('현장 내용과 사진을 지울까요? (업체 정보는 남겨 둬요)'))return;
  ['place','memo','cause','mat','cost'].forEach(k=>$('#'+k).value='');photos.forEach(p=>URL.revokeObjectURL(p.url));photos=[];st.days='';setTrade(st.trade,true);
  out=null;$('#outEmpty').hidden=false;$('#outBody').hidden=true;$('#regen').disabled=true;showParsed();save();toast('지웠어요')};
document.addEventListener('input',e=>{if(F.includes(e.target.id))save()});
$('#useFaq').onchange=()=>{st.useFaq=$('#useFaq').checked;save()};

/* ---------------- 결제 표시 ---------------- */
function payInfo(){
  $('#heroPrice').textContent=`글 1건 ${won(CONFIG.price)}`;$('#pPrice').textContent=won(CONFIG.price);$('#cmpPrice').textContent=`글 1건 ${won(CONFIG.price)} · 월정액 ${CONFIG.monthly}`;
  $('#pMonthly').textContent=CONFIG.monthly;
  $('#pBank').textContent=CONFIG.bankName;$('#pAcct').textContent=CONFIG.accountNo;$('#pHolder').textContent=CONFIG.accountHolder;$('#pContact').textContent=CONFIG.contact;
  $('#taxNote').textContent=CONFIG.taxNotice;
  const m=new Date().toISOString().slice(0,7);$('#monthCount').textContent=(st.month&&st.month[m])||0;
}

/* ---------------- 시작 ---------------- */
const had=load();renderTrades();
if(had&&Array.isArray(st.steps)&&st.steps.length){renderSteps();renderChips()}else setTrade(st.trade||'bath',true);
if(had&&clean($('#biz').value)&&clean($('#phone').value)){$('#bizCard').open=false;$('#bizSum').textContent=`(${clean($('#biz').value)} · 눌러서 고치기)`}
$('#useFaq').checked=st.useFaq!==false;$('#wm').checked=st.wm!==false;
$$('input[name=mapw]').forEach(r=>r.checked=r.value===st.mapw);
showParsed();payInfo();renderPhotos();renderHist();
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
  const isS=h==='samples'||h.startsWith('sample/');
  $('#pageMain').hidden=isS;$('#pageSamples').hidden=!isS;
  if(!isS){if(h){const el=document.getElementById(h);if(el)setTimeout(()=>el.scrollIntoView(),0)}return}
  if(h.startsWith('sample/')){$('#sList').hidden=true;$('#sPost').hidden=false;post(h.slice(7))}
  else{$('#sList').hidden=false;$('#sPost').hidden=true;list()}
  window.scrollTo(0,0);
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-sf]');if(b){filt=b.dataset.sf;list()}});
addEventListener('hashchange',route);route();
})();
