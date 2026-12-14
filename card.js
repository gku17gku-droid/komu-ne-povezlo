import {art,pretty} from './core.js'
const cache=new Map()
export function load(src){
 if(!cache.has(src)){
 const im=new Image();im.src=src
 cache.set(src,im.decode().then(()=>im).catch(e=>{cache.delete(src);throw e}))
 }
 return cache.get(src)
}
export async function card(canvas,{name,id,date,quote},withCrown=true){
 const g=canvas.getContext('2d')
 const [bg,sign,crown,cal,scroll,person,cat]=await Promise.all(['stage/bg','decorations/sign','decorations/crown','decorations/date','decorations/scroll','moods/'+id+'-5','cat/3'].map(k=>load('assets/'+k+'.webp')))
 await document.fonts.load('bold 40px Play')
 function fit(im,x,bottom,w,h){
 const scale=Math.min(w/im.width,h/im.height)
 g.drawImage(im,x-im.width*scale/2,bottom-im.height*scale,im.width*scale,im.height*scale)
 }
 function label(value,x,y,w,h,size,color='#77140c'){
 let lines
 const words=value.split(' ')
 do{
 g.font='bold '+size+'px Play'
 lines=['']
 for(const word of words){
 let tail=lines.at(-1)
 if(tail&&g.measureText(tail+' '+word).width>w)lines.push('')
 if(lines.at(-1))lines[lines.length-1]+=' '
 for(const char of word){
 if(g.measureText(lines.at(-1)+char).width>w)lines.push('')
 lines[lines.length-1]+=char
 }}
 if(lines.length*size*1.18<=h)break
 size=Math.max(1,Math.min(size-1,Math.ceil(size*Math.sqrt(h/(lines.length*size*1.18))))) 
 }while(size>=1&&size!==1)
 if(size===1)throw Error('Слишком длинное имя для печати')
 g.fillStyle=color;g.textAlign='center';g.textBaseline='middle'
 lines.forEach((s,i)=>g.fillText(s,x,y+(i-(lines.length-1)/2)*size*1.14,w))
 }
 const tall=canvas.height===1920, wide=name.length>52
 g.drawImage(bg,0,0,1080,canvas.height)
 if(tall)g.translate(0,115)
 const beam=g.createRadialGradient(530,600,0,540,650,560)
 beam.addColorStop(0,'#ffcb71');beam.addColorStop(1,'#ffb52600')
 g.fillStyle=beam;g.fillRect(0,0,1080,1100)
 g.drawImage(sign,30,-35,1020,310)
 label('Кому не повезло?',540,110,740,51,39)
 label('Дежурный найден!',540,179,810,85,69)
 const base=tall?1180:wide?818:920
 fit(person,461,base,668,base-335)
 const crownBottom=base-Math.min(668*person.height/person.width,base-335)+47
 canvas.dataset.crown=String(crownBottom)
 if(withCrown)fit(crown,461,crownBottom,216,149)
 fit(cat,872,base-3,357,wide&&!tall?228:300)
 g.save();g.translate(914,tall?560:wide?416:437);g.rotate(.06)
 g.drawImage(cal,-139,-154,278,292)
 const [day,month]=pretty(date).split(' ')
 label(day,0,-13,185,91,78);label(month,0,53,203,50,37);label(date.slice(0,4),0,100,180,40,32)
 g.restore()
 const start=base-61, end=tall?1420:1053
 g.save();g.filter='saturate(1.7) brightness(.93)'
 g.drawImage(scroll,14,start,1052,end-start+28);g.restore()
 label(name,540,(start+end+28)/2,740,(end-start+28)*.56,81)
 const qh=tall?364:306
 g.drawImage(scroll,4,end-17,1072,qh)
 label(quote,540,end-17+qh/2,777,qh*.56,49,'#47200e')
 canvas.setAttribute('aria-label','Дежурный найден! '+name+' — '+pretty(date)+' '+quote)
}
