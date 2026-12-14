import {art,pick} from './core.js'
import {cue} from './assets/audio/sound.js'
export const lines=`Кот сверяет показания…
Кто слишком рано улыбнулся?
Судьба примеряет корону…
Проверяем запас печенья…
Берём паузу на чай…
Фортуна поправляет очки…
Кто спрятался за коллегой?
Кот требует пересчёта!
Бумажки бастуют…
Диван почуял неладное…
Сверяемся со звёздами…
В зале подозрительно тихо…
Кто тут строил планы?
Отговорки проходят кастинг…
Кот отклонил все отговорки.
Дежурство ищет таланты…
Один билет щекочет удачу…
Чайник замер в ожидании…
Кто выключил будильник?
Место у руля пока свободно…
Судьба засучила рукава…
Удача пошла за попкорном…
Все сделали серьёзные лица?
Тапочки затаили дыхание…
Корона уже разогрета…
Барабан знает что-то важное…
Срочно ищем добровольца…
Доброволец пока не в курсе.
Готовим грамоту за смелость…
Кажется, у кота есть любимчик…
Занавес подглядывает…`.split('\n')
const el=id=>document.getElementById(id)
export const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
export function play(list,finish){
 let stopped=false,frame,phase=-1,last=0,page=-1
 const first=pick(lines),second=pick(lines.filter(s=>s!==first))
 const notes=el('notes'),audience=el('audience')
 const slips=list.slice(0,matchMedia('(max-width: 500px)').matches?4:6).map(()=>{
 const b=document.createElement('span');b.className='slip';return b
 })
 notes.replaceChildren(...slips)
 const details=el('allNames')
 details.open=false
 details.querySelector('summary').textContent='Все участники · '+list.length
 details.querySelector('ol').replaceChildren(...list.map(p=>{const li=document.createElement('li');li.textContent=p.name;return li}))
 const start=performance.now()
 const deadline=setTimeout(stop,8950)
 function stop(){
 if(stopped)return
 stopped=true;clearTimeout(deadline);cancelAnimationFrame(frame);notes.replaceChildren();audience.replaceChildren()
 details.querySelector('ol').replaceChildren()
 el('rollcall').textContent='';el('curtain').className='';el('scene').style.filter='';finish()
 }
 el('skip').onclick=stop
 function pose(key,group,id){
 const actor=el(key),src=art(group,id)
 if(actor.getAttribute('src')===src)return
 const prev=actor.cloneNode()
 prev.removeAttribute('id');prev.className=key+' fading'
 if(actor.src){actor.after(prev);setTimeout(()=>prev.remove(),390)}
 actor.src=src
 actor.animate([{opacity:0,translate:'0 6px'},{opacity:1,translate:'0 0'}],{duration:320})
 }
 function step(now){
 const t=(now-start)/1000
 if(t>=8.9)return stop()
 const i=[.45,1.26,3.55,5,6.45,7.1,7.75,8.35].filter(x=>t>=x).length
 if(phase!==i){
 phase=i
 el('curtain').className=i===0||i===8?'closed':''
 pose('girl','host',[1,2,7,3,4,4,5,5,6][i])
 pose('cat','cat',[1,0,7,6,2,2,5,2,4][i])
 el('line').textContent=['','Итак… начинаем жеребьёвку!','Крутим барабан судьбы!',first,second][i]||''
 el('timer').textContent=i>=5&&i<=7?8-i+'…':''
 if(i===0||i===8)cue('open')
 if(i===3)cue('react')
 if(i>=5&&i<8)cue(i===7?'last':'heart')
 el('drum').style.opacity=i<2?0:1
 el('scene').style.filter=i>=5?'brightness(.73)':''
 if(i===2||i===3||i===5||i===7){
 const mood=({2:0,3:1,5:3,7:4})[i]
 audience.replaceChildren(...list.slice(0,5).map(p=>{
 const img=new Image();img.alt='';img.src=mood?art('moods',p.id+'-'+mood):art('thumbs',p.id);return img
 }))
 }
 }
 if(t>1.2&&t<6.4&&(t<3.48||t>3.9)&&t-last>.076+.04*Math.max(0,t-4)){cue('roll');last=t}
 const next=Math.floor(Math.max(0,t-1.26)/1.12)
 if(page!==next&&i<5){
 page=next
 const offset=list.length<=slips.length?0:Math.floor(next*list.length/5)
 slips.forEach((b,j)=>{
 const n=(offset+j)%list.length,name=list[n].name
 b.textContent=name.length>13?'№ '+(n+1):name
 if(j===0&&name.length>13&&name.length<=42){
 b.textContent=name
 b.classList.add('long-note')
 }else b.classList.remove('long-note')
 })
 const focus=list[(offset+next)%list.length]
 el('rollcall').textContent='№ '+(list.indexOf(focus)+1)+' · '+focus.name
 }
 const angle=21*(1-Math.pow(1-Math.min(1,t/8.4),2)),radius=notes.clientWidth*.29
 slips.forEach((b,j)=>{
 const a=angle+j*6.283/slips.length
 if(b.classList.contains('long-note')){b.style.transform='translate(-50%,-50%) rotate(-6deg)';return}
 b.style.transform='translate(-50%,-50%) translate('+radius*Math.cos(a)+'px,'+radius*Math.sin(a)+'px) rotate('+Math.sin(a*2)*17+'deg) scale('+(.86+.14*Math.cos(a))+')'
 })
 frame=requestAnimationFrame(step)
 }
 step(start)
}
export function celebrate(){
 cue('final')
 if(reduced())return
 for(let i=0;i<80;i++){
 const c=document.createElement('i')
 c.style.cssText='pointer-events:none;position:fixed;top:-20px;width:9px;height:17px;left:'+Math.random()*98+'%;background:'+pick(['gold','#f24','#fe9','#fff'])
 document.body.append(c)
 c.animate([{transform:'none'},{transform:'translateY(108vh) rotate(680deg) rotateY(500deg)'}],{duration:1400+Math.random()*2200,delay:Math.random()*500}).onfinish=()=>c.remove()
 }
}
