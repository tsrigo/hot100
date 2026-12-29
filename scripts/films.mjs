import {choose} from './data.mjs'
import {track,prepare,fps,sha,videoPayload} from './speech.mjs'
import {spawn,execFileSync} from 'node:child_process'
import {once} from 'node:events'
import {existsSync,readFileSync,writeFileSync,renameSync,mkdirSync,unlinkSync} from 'node:fs'
import {filmmaker} from './draw-film.mjs'
import {fileURLToPath} from 'node:url'

const version=['src/diagram.mjs','scripts/speech.mjs','scripts/draw-film.mjs','scripts/films.mjs'].map(path=>sha(readFileSync(path))).join('')
export const stamp=q=>sha(version+JSON.stringify(videoPayload(q)))
mkdirSync('.work/movies',{recursive:true})
mkdirSync('videos',{recursive:true})
const info=q=>'videos/'+q.id+'.json'
const movie=q=>'videos/'+q.id+'.mp4'
const pending=q=>!existsSync('videos/'+q.id+'.webp')||!existsSync(movie(q))||!existsSync(info(q))||JSON.parse(readFileSync(info(q))).source!==stamp(q)
async function render(q){
  const tmp='.work/movies/'+q.id
  await prepare(q)
  const timeline=track(q,tmp+'.pcm')
  const {cuts,length}=timeline,draw=filmmaker(q,timeline)
  // Key motions run at 24fps. Held poses sample at 4fps, expanded to CFR by FFmpeg.
  const keys=[]
  const segments=[]
  for(const cut of cuts){
    for(let i=0;i<cut.n;){
      const stride=i<18||cut.n-i<=6?1:Math.min(6,cut.n-6-i)
      if(segments.at(-1)?.stride!==stride)segments.push({begin:keys.length,offset:cut.offset+i,stride})
      keys.push([cut,i])
      i+=stride
    }
  }
  let expr=String(length)
  for(let i=segments.length-1;i>=0;i--){
    const s=segments[i]
    expr='if(lt(N,'+(segments[i+1]?.begin??keys.length)+'),'+s.offset+'+(N-'+s.begin+')*'+s.stride+','+expr+')'
  }
  const args=['-y','-nostdin','-v','error','-f','rawvideo','-s','1280x720','-pixel_format','rgba','-framerate',String(fps),'-i','pipe:0','-f','s16le','-ar','22050','-ac','1','-i',tmp+'.pcm','-filter_threads','2','-vf',"setpts='"+expr+"',format=yuv420p,fps="+fps,'-c:v','libx264','-threads','3','-crf','18','-preset','veryfast','-g','48','-c:a','aac','-b:a','96k','-ar','44100','-movflags','+faststart','-metadata','title='+q.id+'. '+q.title+' · AlgoStep',tmp+'.partial.mp4']
  const proc=spawn('ffmpeg',args,{stdio:['pipe','ignore','inherit']})
  const exit=once(proc,'close')
  for(const [c,i] of keys){
    const canvas=draw(c,i)
    if(i===24&&c.kind==='intro') writeFileSync(tmp+'.webp',canvas.toBuffer('image/webp',90))
    if(!proc.stdin.write(canvas.data())) await once(proc.stdin,'drain')
  }
  proc.stdin.end()
  if((await exit)[0]!==0) throw Error('编码失败 '+q.id)
  const meta=JSON.parse(execFileSync('ffprobe',['-v','error','-of','json','-show_streams','-show_format',tmp+'.partial.mp4']))
  if(!meta.streams.find(s=>s.codec_name==='aac')||meta.streams[0].codec_name!=='h264'||Math.abs(Number(meta.streams[0].duration)-length/fps)>.11) throw Error('成片不完整 '+q.id+' '+meta.streams[0].duration+' '+length/fps)
  const chapters=cuts.map(c=>({title:c.title||(c.kind==='intro'?'题目与破题':'踩坑与总结'),at:+(c.offset/fps).toFixed(3)}))
  writeFileSync(tmp+'.json',JSON.stringify({source:stamp(q),duration:+(length/fps).toFixed(3),chapters}))
  renameSync(tmp+'.partial.mp4',movie(q))
  renameSync(tmp+'.webp','videos/'+q.id+'.webp')
  renameSync(tmp+'.json',info(q))
  unlinkSync(tmp+'.pcm')
  console.log(new Date().toLocaleTimeString(),q.id,q.title,(length/fps).toFixed(1)+'s')
}
if(process.argv[1] && fileURLToPath(import.meta.url)===process.argv[1]){
  const [flag,...args]=process.argv.slice(2)
  if(flag==='--one') await render(choose(args)[0])
  else if(flag==='--sample'){
    const q=choose(args)[0]
    await prepare(q)
    const t=track(q,'.work/sample.pcm'),draw=filmmaker(q,t)
    t.cuts.forEach((c,i)=>writeFileSync('.work/sample-'+q.id+'-'+i+'.png',draw(c,48).toBuffer('image/png')))
  }else{
    const qs=choose(process.argv.slice(2)).filter(pending)
    console.log('待生成',qs.length)
    await Promise.all(Array.from({length:Number(process.env.JOBS||4)},async()=>{
      while(qs.length){
        const q=qs.shift()
        const proc=spawn(process.execPath,[fileURLToPath(import.meta.url),'--one',String(q.id)],{stdio:'inherit'})
        if((await once(proc,'close'))[0])throw Error('中断于 '+q.id)
      }
    }))
  }
}
