import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {existsSync,readFileSync,mkdirSync,renameSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {pathToFileURL} from 'node:url'
import {choose} from './data.mjs'

export const rate=22050
export const sha=s=>createHash('sha256').update(s).digest('hex')
const voice='Tingting',speed='208'
const exec=promisify(execFile)

export function videoPayload(q){
  return {
    id:q.id,title:q.title,group:q.group,method:q.method,
    task:q.task,input:q.input,output:q.output,pitfall:q.pitfall,
    videoIntro:q.videoIntro??null,videoOutro:q.videoOutro??null,
    time:q.time,space:q.space,code:q.code,steps:q.steps,
    personalSummary:q.personal?.stats?{
      total:q.personal.stats.total,
      accepted:q.personal.stats.accepted,
      failed:q.personal.stats.failed
    }:null
  }
}

function spoken(str){
  return str
    .replace(/O\(([^)]+)\)/g,(_,inner)=>'O '+inner.replace(/²/g,'平方').replace(/³/g,'立方').replace(/\*/g,'乘').replace(/\+/g,'加'))
    .replace(/([0-9])\s*([+＋])/g,'$1 加 ')
    .replace(/([0-9])\s*[-−]\s*(?=\d)/g,'$1 减 ')
    .replace(/[−-](?=\d)/g,'负')
    .replace(/≠|!=/g,' 不等于 ')
    .replace(/≥|>=/g,' 大于等于 ')
    .replace(/≤|<=/g,' 小于等于 ')
    .replace(/==?/g,' 等于 ')
    .replace(/→|->/g,' 到 ')
    .replace(/×/g,' 乘 ')
    .replace(/÷/g,' 除以 ')
    .replace(/[「」“”『』\x60]/g,'')
    .replace(/\s+/g,' ')
    .trim()
}

export function scenes(q){
  return [
    {kind:'intro',title:'题目与破题',text:q.videoIntro||q.task},
    ...q.steps.map((s,i)=>({...s,i,kind:'step'})),
    {kind:'outro',title:'踩坑与总结',text:q.videoOutro||q.pitfall}
  ]
}

function wavPath(str){return '.work/speech/'+sha(voice+speed+spoken(str)).slice(0,24)+'.wav'}
function readVoice(text){
  const b=readFileSync(wavPath(text))
  let offset=12
  while(offset+8<b.length && b.toString('utf8',offset,offset+4)!=='data'){
    const size=b.readUInt32LE(offset+4)
    offset+=8+size+size%2
  }
  if(offset+8>=b.length) throw Error('音频格式不符')
  const pcm = new Int16Array(b.buffer,b.byteOffset+offset+8,Math.floor(b.readUInt32LE(offset+4)/2))
  let start=0, end=pcm.length
  while (start<end && Math.abs(pcm[start])<60) start++
  while (end>start && Math.abs(pcm[end-1])<60) end--
  if (end-start<rate*.5) throw Error('空音频 '+text)
  return pcm.slice(Math.max(start-900,0),end+1600)
}
export async function prepare(q){
  mkdirSync('.work/speech',{recursive:true})
  for(const {text} of scenes(q)){
    if(existsSync(wavPath(text))) continue
    const temp=wavPath(text)+'.'+process.pid+'.wav'
    await exec('say',['-v',voice,'-r',speed,'-o',temp,'--data-format=LEI16@'+rate,spoken(text)],{timeout:60000})
    renameSync(temp,wavPath(text))
  }
}
export const fps=24
export function track(q,output) {
  const cuts=scenes(q)
  let length=0
  for(const c of cuts){
    const audio=readVoice(c.text)
    c.offset=length
    c.speechT=audio.length/rate
    c.n=Math.ceil((c.speechT+(c.kind==='outro'?1.55:0.92))*fps)
    length+=c.n
    c.audio=audio
  }
  const dst=new Float32Array(Math.ceil(length*rate/fps))
  // A quiet two-note cue marks the change of chapter, leaving the narration clear.
  function chime(t,f,volume) {
    for(let j=0;j<rate*.5;j++){
      const x=j/rate
      dst[Math.floor(t*rate)+j]+=volume*Math.sin(x*Math.PI*2*f)*Math.exp(-x*11)*Math.min(x*110,1)
    }
  }
  for(const c of cuts){
    const t=c.offset/fps
    chime(t, c.kind==='outro'?659.25:523.25,1050)
    if(c.kind!=='step') chime(t+.10,c.kind==='intro'?659.25:784,920)
    const begin=Math.round((t+.35)*rate)
    let peak=1
    for(const v of c.audio) peak=Math.max(peak,Math.abs(v))
    for(let i=0;i<c.audio.length;i++)dst[i+begin]+=c.audio[i]*Math.min(3,28200/peak)
    delete c.audio
  }
  writeFileSync(output,Int16Array.from(dst))
  return {cuts,length}
}

if(process.argv[1] && pathToFileURL(process.argv[1]).href===import.meta.url){
  const qs=choose(process.argv.slice(2))
  await Promise.all(Array.from({length:Number(process.env.JOBS||6)},async()=>{
    while(qs.length){
      const q=qs.shift()
      await prepare(q)
      console.log('旁白完成',q.id,q.title)
    }
  }))
}
