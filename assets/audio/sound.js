import {clips} from './clips.js'
let context, player, wanted=false, mode='', attempt=0, pending, feedbackTimer
const voices=new Set(), buffers=new Map()
function indication(active,warning=''){
 const button=document.getElementById('sound')
 button.setAttribute('aria-pressed',String(active))
 document.getElementById('waves').setAttribute('d',active?'M17 8q4 4 0 8m3-11q6 7 0 14':'M17 10l5 5m0-5-5 5')
 const info=document.getElementById('soundInfo')
 info.textContent=warning
 clearTimeout(feedbackTimer)
 if(warning)feedbackTimer=setTimeout(()=>{info.textContent=''},5200)
}
export function silence(){
 for(const voice of voices){
  voice.onended=null
  voice.stop()
  voice.disconnect()
 }
 voices.clear()
 mediaSequence++;player?.pause()
}
function disable(warning=''){
 attempt++;wanted=false;mode=''
 clearTimeout(pending);silence();indication(false,warning)
}
function failure(){
 disable('Браузер не запустил звук. Проверьте разрешение на звук и нажмите ещё раз.')
}
function webNote(key){
 if(!buffers.has(key)){
  // clips.js contains PCM16 WAV with a fixed 44-byte header.
  const bytes=atob(clips[key])
  const buf=context.createBuffer(1,(bytes.length-44)/2,24000)
  const data=buf.getChannelData(0)
  for(let i=0,j=44;i<data.length;i++,j+=2){
   const code=bytes.charCodeAt(j)|(bytes.charCodeAt(j+1)<<8)
   data[i]=(code<<16>>16)/32768
  }
  buffers.set(key,buf)
 }
 const source=context.createBufferSource()
 source.buffer=buffers.get(key)
 source.connect(context.destination)
 source.onended=()=>{voices.delete(source);source.disconnect()}
 voices.add(source)
 source.start()
}
let mediaSequence=0
function mediaNote(key){
 const serial=++mediaSequence,token=attempt
 const failed=()=>{if(serial===mediaSequence&&token===attempt&&wanted)failure()}
 try{
  player??=new Audio()
  player.pause()
  player.src='data:audio/wav;base64,'+clips[key]
  player.play().then(()=>{
   if(serial!==mediaSequence||token!==attempt)return
   clearTimeout(pending);mode='media';indication(true)
  },failed)
 }catch{failed()}
}
function useMedia(token,key){
 if(!wanted||token!==attempt)return
 silence();mode='starting-media'
 clearTimeout(pending)
 pending=setTimeout(()=>{if(token===attempt)failure()},2000)
 mediaNote(key)
}
function activate(confirm){
 const token=++attempt
 clearTimeout(pending)
 if(mode==='media'){if(confirm)mediaNote('on');return}
 mode='starting'
 try{
  if(!context||context.state==='closed'){
   const Engine=window.AudioContext||window.webkitAudioContext
   if(!Engine)return useMedia(token,'on')
   context=new Engine()
   context.onstatechange=()=>{
    if(!wanted||mode!=='web')return
    if(context.state!=='running'){
     silence();mode='interrupted';indication(false,'Звук приостановлен. Нажмите на динамик, чтобы продолжить.')
    }
   }
  }
  const clock=context.currentTime
  // Both resume and the source start happen within the trusted tap.
  const resumed=context.resume()
  if(confirm||context.state!=='running')webNote('on')
  const check=()=>{
   if(!wanted||attempt!==token||mode!=='starting')return
   if(context.state==='running'&&context.currentTime>clock){
    mode='web';indication(true);clearTimeout(pending);return
   }
   setTimeout(check,40)
  }
  pending=setTimeout(()=>useMedia(token,'on'),950)
  Promise.resolve(resumed).then(check,()=>useMedia(token,'on'))
  check()
 }catch{useMedia(token,'on')}
}
export function toggle(){
 if(wanted&&mode!=='interrupted'){disable();return}
 wanted=true
 indication(false)
 activate(true)
}
export function beginSound(){
 silence()
 if(wanted&&mode!=='media'&&(mode!=='web'||context.state!=='running'))activate(false)
}
export function cue(key){
 if(!wanted||document.hidden)return
 if(key==='final')silence()
 if(mode==='media')return mediaNote(key)
 if(context?.state==='running'&&(mode==='web'||mode==='starting')){
  try{webNote(key)}catch{useMedia(attempt,key)}
 }
}
globalThis.window?.addEventListener('pagehide',()=>disable())
globalThis.document?.addEventListener('visibilitychange',()=>{
 if(document.hidden&&wanted)silence()
})
