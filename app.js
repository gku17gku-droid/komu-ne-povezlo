import {board} from './support.js'
import {pick,parse,pretty,art,avatar} from './core.js'
import {render,mixPreview,reactions} from './gallery.js'
import {quote} from './quotes.js'
import {play,celebrate,reduced} from './show.js'
import {toggle,beginSound,silence} from './assets/audio/sound.js'
import {load,card} from './card.js'
const $=id=>document.getElementById(id)
let people=[],busy=false,message='',generation=0
const now=new Date()
$('date').value=new Date(+now-now.getTimezoneOffset()*60000).toISOString().slice(0,10)
function sync(){
 people=parse($('names').value,people)
 $('count').textContent=people.length
 $('notice').textContent=new Set(people.map(p=>p.name.toLowerCase())).size<people.length?'Имена совпадают. Уточните их, чтобы различать участников.':''
 render(people)
}
sync()
$('names').oninput=sync
$('names').onblur=()=>{$('names').value=people.map(p=>p.name).join('\n')}
$('close').onclick=()=>$('gallery').close()
$('shuffle').onclick=()=>{
 if(!people.length){mixPreview();return}
 const updated=[]
 for(const p of people){p.intentional=false;p.id=avatar(updated,updated.length===23?null:p.id);updated.push(p)}
 render(people)
}
document.getElementById("sound").onclick=toggle
function page(id){
 document.getElementById("quick").classList.toggle("performing",id==="show")
 document.getElementById("result").append(document.getElementById("tips"))
 for(const key of ['home','show','result'])$(key).hidden=key!==id
 document.getElementById('pages').scrollTop=0
}
function buttonCleanup(){
 $('tiara').hidden=true
 $('tiara').getAnimations().forEach(a=>a.cancel())
}
function home(){
 silence()
 current=null; buttonCleanup(); $("faces").replaceChildren();$("feedback").textContent="";$("card").height=1350
 generation++;page('home');$('names').focus();message='';$('announce').textContent=''
 $('card').getContext('2d').clearRect(0,0,1080,1350)
 $('card').removeAttribute('aria-label')
}
$('edit').onclick=home
$('reset').onclick=()=>{
 if(confirm('Удалить всех участников и результат?')){
 $('names').value='';$('holiday').checked=false;sync();home()
 }}
board()
let current=null,idle
// After the first interaction, warm up only the cast of this draw.
function warmup(){
 if(document.querySelector('style')||location.protocol==='file:'||navigator.connection?.saveData)return
 const group=Array.from(new Set(people.map(p=>p.id)))
 const paths=[...group.map(id=>'moods/'+id+'-5'),...['stage/velvet','lottery/glass','host/2','cat/0','cat/3','decorations/crown','decorations/scroll','decorations/date']]
 for(const file of paths){
 const img=new Image()
 img.fetchPriority='low'
 img.src='assets/'+file+'.webp'
 }
}
$('names').addEventListener('change',warmup)
function rest(){
 clearTimeout(idle)
 $('duo').hidden=true;$('mascot').style.visibility=''
 if(!reduced())idle=setTimeout(()=>{
 if(busy||$('home').hidden)return
 $('idleHost').src=art('host',0);$('idleCat').src=art('cat',1)
 $('duo').hidden=false;$('mascot').style.visibility='hidden'
 },15000)
}
rest()
$('home').addEventListener('input',rest)
$('home').addEventListener('click',rest)
function resume(){
 generation++;busy=false
 for(const key of ['draw','again'])$(key).disabled=false
 $('loading').hidden=true
}
$('cancel').onclick=resume
async function start(e){
 e?.preventDefault()
 if(busy)return
 if(people.length<2){$('notice').textContent='Добавьте хотя бы двух участников.';$('names').focus();return}
 busy=true
 beginSound()
 buttonCleanup()
 const round=++generation,date=$('date').value
 const list=people.map(p=>({...p})),chosen=pick(list)
 const duplicate=list.filter(p=>p.name.toLowerCase()===chosen.name.toLowerCase()).length>1
 const name=duplicate?chosen.name+' · № '+(list.indexOf(chosen)+1):chosen.name
 const winner={...chosen,name,date,quote:quote(date,$('holiday').checked)}
 const button=$('result').hidden?$('draw'):$('again')
 const status=button===$('draw')?$('notice'):$('feedback')
 button.disabled=true
 $('loading').hidden=false
 const buffer=document.createElement('canvas')
 buffer.width=1080;buffer.height=1350
 try{
 const ready=card(buffer,winner)
 const critical=reduced()?[]:['lottery/glass','stage/velvet','host/2','cat/0']
 await Promise.all([ready,...critical.map(k=>load('assets/'+k+'.webp'))])
 }catch(error){
 if(round!==generation)return
 status.textContent=error.message.includes('печати')?error.message:'Не удалось загрузить сцену. Проверьте соединение и повторите.'
 resume();return
 }
 if(round!==generation)return
 $('loading').hidden=true
 function finish(){
 if(round!==generation)return
 current=winner
 $('card').getContext('2d').drawImage(buffer,0,0)
 message=buffer.getAttribute('aria-label')
 $('card').setAttribute('aria-label',message)
 $('happy').src=art('host',6);$('feedback').textContent=''
 page('result');$('announce').textContent=message;$('copy').focus({preventScroll:true})
 reactions(list,chosen)
 $('tiara').hidden=true
 if(!reduced()){
 const target=$('card').getContext('2d')
 // Animate a separate crown over a matching uncrowned canvas.
 target.drawImage(buffer,0,0)
 const base=document.createElement('canvas');base.width=1080;base.height=1350
 card(base,winner,false).then(()=>{
 if(round!==generation)return
 target.drawImage(base,0,0)
 document.getElementById("tiara").style.top=((Number(base.dataset.crown)-149)/13.5)+'%'
 $('tiara').hidden=false
 const drop=$('tiara').animate([{transform:'translateY(-165%) rotate(-20deg)',opacity:0},{offset:.7,transform:'translateY(5%) rotate(5deg)',opacity:1},{transform:'none'}],{duration:950,easing:'ease-out'})
 drop.onfinish=()=>{if(round===generation){target.drawImage(buffer,0,0);$('tiara').hidden=true}}
 }).catch(()=>target.drawImage(buffer,0,0))
 }
 celebrate();busy=false;button.disabled=false
 for(const [delay,id] of [[2100,8],[4400,9]])setTimeout(()=>{if(generation===round)$('happy').src=art('host',id)},delay)
 }
 if(reduced())return finish()
 page('show');$('skip').focus({preventScroll:true});play(list,finish)
}
for(const type of ['input','change','click'])$('home').addEventListener(type,e=>{
 if(busy&&!$('home').hidden&&!e.target.closest('#draw'))resume()
},true)
$('edit').addEventListener('click',()=>{resume();rest()})
$('reset').addEventListener('click',()=>{resume();rest()})
document.querySelector("#home form").onsubmit=start
$('again').onclick=start
$('copy').onclick=async()=>{
 try{await navigator.clipboard.writeText(message);$('feedback').textContent='Итог скопирован!'}
 catch{
 const t=document.createElement('textarea');t.value=message;t.readOnly=true;t.setAttribute('aria-label','Итог для копирования')
 $('feedback').replaceChildren('Скопируйте выделенный текст',t);t.focus();t.select()
 if(document.execCommand?.('copy')){$('feedback').textContent='Итог скопирован!';$('copy').focus()}
 }
}
$('share').onclick=async()=>{
 try{await navigator.share({text:message})}
 catch(e){if(e.name!=='AbortError'){$('feedback').textContent='Отправка недоступна. Скопируйте итог или скачайте открытку.';$('copy').focus()}}
}
async function download(height){
 const winner=current
 if(!winner)return
 const c=document.createElement('canvas');c.width=1080;c.height=height
 try{
 await card(c,winner)
 const blob=await new Promise(r=>c.toBlob(r,'image/png'))
 if(!blob)throw Error()
 if(current!==winner||$('download').open)return
 const a=document.createElement('a');a.href=URL.createObjectURL(blob)
 a.download='Дежурный-'+winner.date+'-1080x'+height+'.png'
 document.body.append(a);a.click();a.remove()
 $('png').src=a.href;await $('png').decode();$('download').showModal()
 document.getElementById("download").addEventListener('close',()=>{setTimeout(()=>URL.revokeObjectURL(a.href),3000);if(!$('download').open&&$('png').src===a.href)$('png').removeAttribute('src')},{once:true})
 }catch{$('feedback').textContent='Ошибка сохранения. Попробуйте ещё раз.'}
}
$('save').onclick=()=>download(1350)
$('story').onclick=()=>download(1920)
window.addEventListener('pageshow',event=>{if(event.persisted)location.reload()})

// Move the same controls into the top layer while a modal is open.
const quick=$('quick')
const modalStack=[]
new MutationObserver(records=>{
 for(const {target} of records){
  if(target.tagName!=='DIALOG')continue
  const at=modalStack.indexOf(target)
  if(at!==-1)modalStack.splice(at,1)
  if(target.open)modalStack.push(target)
 }
 const owner=modalStack.at(-1)||document.body
 if(quick.parentNode!==owner)owner.prepend(quick)
}).observe(document.body,{attributes:true,attributeFilter:['open'],subtree:true})
$('friends').addEventListener('click',event=>{
 event.preventDefault()
 document.querySelectorAll('dialog[open]').forEach(box=>box.close())
 if($('result').hidden)$('home').after($('tips'))
 const target=$('ledger').parentElement
 target.tabIndex=-1
 requestAnimationFrame(()=>{
  target.focus({preventScroll:true})
  target.scrollIntoView({block:'center'})
 })
})
