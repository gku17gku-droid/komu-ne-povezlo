// Only publish a reviewed, allow-listed aggregate. No payment API in the page.
export function board(snapshot=null){
 const root=document.getElementById('ledger')
 if(!snapshot)return
 const {totalKopecks,count,publicGifts,anonymousCount}=snapshot
 if(![totalKopecks,count,anonymousCount].every(v=>Number.isSafeInteger(v)&&v>=0)
   ||!Array.isArray(publicGifts)||publicGifts.length+anonymousCount!==count
   ||publicGifts.some(g=>!g.nickname||!Number.isSafeInteger(g.kopecks)||g.kopecks<=0))return
 const money=n=>(n/100).toLocaleString('ru',{style:'currency',currency:'RUB'})
 root.replaceChildren()
 const rows=['Всего — '+money(totalKopecks),'Подтверждённых донатов — '+count,
 ...publicGifts.map(g=>g.nickname+' · '+money(g.kopecks)),'Анонимных — '+anonymousCount]
 for(const row of rows){const p=document.createElement('p');p.textContent=row;root.append(p)}
}
