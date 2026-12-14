export function random(n,source=crypto){
 if(!Number.isInteger(n)||n<1||n>2**32)throw RangeError()
 const limit=Math.floor(2**32/n)*n, a=new Uint32Array(1)
 do source.getRandomValues(a);while(a[0]>=limit)
 return a[0]%n
}
export const pick=a=>a[random(a.length)]
export const ids=Array.from({length:24},(_,i)=>i)
export function avatar(list,old){
 const used=new Set(list.map(p=>p.id))
 const free=ids.filter(i=>!used.has(i)&&i!==old)
 return pick(free.length?free:ids.filter(i=>i!==old))
}
export function parse(text,previous=[]){
 const names=text.split(/\r?\n/).map(x=>x.trim().replace(/\s+/gu,' ')).filter(Boolean)
 const used=new Set(),map=new Map()
 previous.forEach(p=>{if(!map.has(p.name))map.set(p.name,[])
 map.get(p.name).push(p)})
 const list=names.map(name=>{
 const match=map.get(name)?.shift()
 if(match)used.add(match)
 return match||{name}
 })
 list.forEach((p,i)=>{if(p.id==null&&previous[i]&&!used.has(previous[i]))p.id=previous[i].id})
 let free=ids.filter(i=>!list.some(p=>p.id===i))
 for(const p of list)if(p.id==null)p.id=free.length?free.splice(random(free.length),1)[0]:random(24)
 return normalizeCast(list)
}
export const calendar=d=>new Date(d+'T12:00:00Z')
export const pretty=d=>calendar(d).toLocaleDateString('ru-RU',{timeZone:'UTC',dateStyle:'long'})
export const art=(group,key)=>'assets/'+group+'/'+key+'.webp'
export function swapOrAssign(list,p,id,repeat=false){
 const other=list.find(x=>x!==p&&x.id===id)
 if(other&&!repeat)other.id=p.id
 p.id=id
}
export function normalizeCast(list){
 const occupied=new Set()
 const spare=ids.filter(id=>!list.some(p=>p.id===id))
 for(const p of list){
 if(occupied.has(p.id)&&!p.intentional&&spare.length)p.id=spare.splice(random(spare.length),1)[0]
 occupied.add(p.id)
 }
 return list
}
