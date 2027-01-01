/* 이용 코드 — 형식 BK-종류-무작위4-확인2 (종류: 숫자=글 건수, M숫자=월정액 개월)
   정적 사이트라 코드를 완벽히 막을 수는 없어요. 손님이 쉽게 만들어 쓰지 못하게 하는 정도예요. */
window.BKCODE=(()=>{
  const SALT='bk#2027-siheugi';const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const h=s=>{let x=0x811c9dc5;for(const c of s){x^=c.charCodeAt(0);x=Math.imul(x,0x01000193)>>>0}return x};
  const chk=body=>{const v=h(body+SALT);return A[v%32]+A[(v>>>5)%32]};
  function make(kind){const r=[...crypto.getRandomValues(new Uint8Array(4))].map(b=>A[b%32]).join('');const body=`BK-${kind}-${r}`;return body+'-'+chk(body)}
  function parse(code){const c=String(code||'').toUpperCase().replace(/\s/g,'');const m=c.match(/^BK-(M?\d{1,3})-([A-Z2-9]{4})-([A-Z2-9]{2})$/);if(!m)return null;
    if(chk(`BK-${m[1]}-${m[2]}`)!==m[3])return null;return m[1][0]==='M'?{code:c,months:+m[1].slice(1)}:{code:c,posts:+m[1]}}
  return{make,parse};
})();
