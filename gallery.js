import {art,ids,avatar,swapOrAssign} from './core.js'
let preview=[12,0,14,3,15,2]
export function mixPreview(){preview=[];while(preview.length<6)preview.push(avatar(preview.map(id=>({id}))));render([])}
const titles='С кофе|Начальник|Соня в капюшоне|Весельчак|Хитрец|Меломан|Дипломат|Красавчик|Строитель|Шеф-повар|Ворчун|Студент|Розовая хитрюга|Кофеманка|Деловая леди|Оптимистка|Недовольная блондинка|Меломанка|Хитрая брюнетка|Соня в пижаме|Озорница|Модница|Бабушка|На спа-процедуре'.split('|')
function portrait(id,label,fn){
 const b=document.createElement('button'),img=new Image()
 b.type='button';b.onclick=fn;b.title=label;b.setAttribute('aria-label',label)
 img.alt='';img.loading='lazy';img.src=art('thumbs',id);b.append(img)
 return b
}
export function render(list){
 const cast=document.querySelector('#cast'),dialog=document.querySelector('dialog'),grid=document.querySelector('#grid')
 function open(p,i){
 const select=(id,repeat=false)=>{swapOrAssign(list,p,id,repeat);p.intentional=repeat;dialog.close();render(list);cast.children[i]?.focus()}
 const who=document.querySelector('#who');who.textContent=p.name+' · № '+(i+1)
 document.querySelector("#look").hidden=false;document.querySelector("#look").onclick=()=>emotions(p.id)
 const full=new Set(list.map(x=>x.id)).size===24
 document.querySelector('#random').textContent=full?'Случайный обмен':'Случайный образ'
 document.querySelector('#random').onclick=()=>select(avatar(list,p.id))
 grid.replaceChildren(...ids.map(id=>{
 const other=list.find(x=>x!==p&&x.id===id)
 const b=portrait(id,titles[id]+(other?' · занят':''),()=>{
 if(!other||id===p.id)return select(id)
 document.querySelector('#swapText').textContent='Образ уже у участника «'+other.name+'» (№ '+(list.indexOf(other)+1)+'). Обменяться или выбрать одинаковые образы?'
 const box=document.querySelector('#swap');box.showModal()
 document.querySelector('#exchange').onclick=()=>{box.close();select(id)}
 document.querySelector('#repeat').onclick=()=>{box.close();select(id,true)}
 })
 if(other)b.append('Занят')
 b.setAttribute('aria-pressed',id===p.id);return b
 }))
 dialog.showModal();dialog.scrollTop=0
 }
 const needsNumbers=new Set(list.map(x=>x.name.toLowerCase())).size<list.length||list.length>24
 const rows=list.length?list:preview.map(id=>({id}))
 cast.replaceChildren(...rows.map((p,i)=>{
 const b=portrait(p.id,p.name?'Изменить образ — '+p.name:'Посмотреть коллекцию',()=>open(p,i))
 if(p.name)b.append((needsNumbers?String(i+1)+'. ':'')+p.name)
 return b
 }))
 document.querySelector('#random').hidden=!list.length
 document.querySelector("#look").hidden=!list.length
 if(!list.length)cast.querySelectorAll('button').forEach(b=>b.onclick=()=>{
 document.querySelector('#who').textContent='Добавьте имена, чтобы назначить образы'
 grid.replaceChildren(...ids.map(id=>{const el=portrait(id,titles[id],()=>dialog.close());return el}))
 dialog.showModal()
 })
}
export function reactions(list,winner){
 const faces=document.querySelector('#faces')
 const seen=new Set()
 const rows=[winner,...list.filter(p=>p!==winner)]
 faces.replaceChildren()
 for(const p of rows){
 if(seen.has(p.id))continue
 seen.add(p.id)
 const role=p===winner?'Дежурный':'Облегчение'
 const b=portrait(p.id,p.name+' · '+role+' · посмотреть эмоции',()=>emotions(p.id))
 b.firstChild.src=art('moods',p.id+'-'+(p===winner?5:2))
 b.append(p.name)
 faces.append(b)
 }
}
export function emotions(id){
 const box=document.querySelector('#emotions')
 box.querySelector('h2').textContent=titles[id]
 box.querySelector('div').replaceChildren(...['Ожидание','Волнение','Облегчение','Удивление','Возмущение','Вот и смена…'].map((title,i)=>{
 const f=document.createElement('figure'),im=new Image()
 im.alt='';im.src=i?art('moods',id+'-'+i):art('characters',id)
 f.append(im,title);return f
 }))
 box.showModal()
}
