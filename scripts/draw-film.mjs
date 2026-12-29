import {createCanvas,GlobalFonts} from '@napi-rs/canvas'
import {board,rect,label,ease,mono,ui} from '../src/diagram.mjs'
import {fps} from './speech.mjs'

if(!GlobalFonts.families.some(f=>f.family.includes('Hiragino Sans GB'))){
  GlobalFonts.registerFromPath('/System/Library/Fonts/Hiragino Sans GB.ttc','Hiragino Sans GB')
}
const W=1280,H=720
const base=createCanvas(W,H)
const b=base.getContext('2d')
let bg=b.createLinearGradient(0,20,1200,700)
bg.addColorStop(0,'#121e39');bg.addColorStop(.72,'#0b1429');bg.addColorStop(1,'#102039')
b.fillStyle=bg;b.fillRect(0,0,W,H)
for(let x=0;x<W;x+=25)for(let y=0;y<580;y+=25){
  b.fillStyle='#243352';b.fillRect(x,y,1.6,1.6)
}
const white='#f6f9ff',sub='#a6b7d4',periwinkle='#96b5ff',green='#7fe5c6',amber='#f7cb75'
const pad=n=>String(n).padStart(2,'0')
function wrap(ctx,str,limit,size){
  const lines=[]
  ctx.font='500 '+size+'px '+ui
  for(const token of str.match(/[\w.+-]+|./gu)||[]){
    let i=Math.max(lines.length-1,0)
    if(lines[i]&&ctx.measureText(lines[i]+token).width>limit&&!/^[，。；、！？）：:,]/.test(token))i++
    lines[i]=(lines[i]||'')+token
  }
  return lines
}

function fitSubtitle(ctx,str){
  const tiers=[
    {size:26,limit:1120,step:37,maxLines:2},
    {size:24,limit:1140,step:33,maxLines:3},
    {size:20,limit:1160,step:27,maxLines:4},
  ]
  for(const tier of tiers){
    const lines=wrap(ctx,str,tier.limit,tier.size)
    if(lines.length<=tier.maxLines) return {...tier,lines}
  }
  const fallback=wrap(ctx,str,1180,18)
  const lines=fallback.length>4?[...fallback.slice(0,3),fallback.slice(3).join('')]:fallback
  return {size:18,limit:1180,step:25,lines}
}

function exampleRows(ctx,value){
  ctx.font='500 23px '+mono
  const rows=[]
  while(value&&rows.length<2&&ctx.measureText(value).width>505){
    let end=0
    while(end<value.length&&ctx.measureText(value.slice(0,end+1)).width<=505)end++
    const part=value.slice(0,end)
    const group=part.lastIndexOf('],')+2
    const token=Math.max(part.lastIndexOf(','),part.lastIndexOf('，'),part.lastIndexOf(' '))+1
    const cut=group>=end*.52?group:token>=end*.52?token:end
    rows.push(value.slice(0,cut))
    value=value.slice(cut).trimStart()
  }
  return [...rows,value]
}

// Wrap at Python token boundaries instead of stretching each line and its indent
// independently. A continuation belongs to the original numbered line.
function codeRows(ctx,code,lo,hi=lo){
  const lines=code.split('\n')
  const start=Math.min(Math.max(0,lines.length-10),Math.max(lo-5,0))
  const selected=lines.slice(start,start+10)
  const indent=Math.min(...selected.filter(l=>l.trim()).map(l=>l.search(/\S/)))
  const source=selected.map(l=>l.slice(indent))
  ctx.font='650 17px '+mono
  const width=386,cols=Math.floor(width/ctx.measureText('M').width)
  const compact=source.some(line=>ctx.measureText(line).width>width)
  const groups=source.map((line,i)=>{
    const num=start+i+1,active=num>=lo&&num<=hi
    const spaces=line.length-line.trimStart().length
    const base=' '.repeat(compact?Math.ceil(spaces/2):spaces)
    const rows=[]
    let prefix=base,rest=line.trimStart()
    while(rest.length+prefix.length>cols){
      const room=cols-prefix.length
      const breaks=[...rest.matchAll(/\s+|(?<=[,(])(?=\S)/g)]
        .map(m=>m.index).filter(k=>k>0&&k<=room)
      const balanced=breaks.filter(k=>k>=room*.4&&rest.length-k>=8)
      const preferred=balanced.filter(k=>rest[k-1]===','||
        /^\s+(and|or|for|if|else|=)\s/.test(rest.slice(k)))
      const cut=preferred.at(-1)??balanced.at(-1)??breaks.at(-1)??Math.max(1,room)
      rows.push({num,active,text:prefix+rest.slice(0,cut),continued:rows.length>0})
      rest=rest.slice(cut).trimStart()
      prefix=base+'  '
    }
    rows.push({num,active,text:prefix+rest,continued:rows.length>0})
    return rows
  })
  // Keep complete source lines above and below the focused block.
  let first=0,last=groups.length
  let count=groups.flat().length
  while(count>10){
    const above=lo-(start+first+1),below=start+last-hi
    if(above<=0&&below<=0)break
    count-=(above>below?groups[first++]:groups[--last]).length
  }
  return groups.slice(first,last).flat()
}

export function filmmaker(q,{cuts,length}){
  const canvas=createCanvas(W,H),g=canvas.getContext('2d')
  const txt=(s,x,y,size,color=white,m=900,weight=500,align='left',font=ui)=>label(g,s,x,y,size,color,m,weight,align,font)
  const box=(...args)=>rect(g,...args)
  const codeByStep=q.steps.map(s=>codeRows(g,q.code,...[s.line].flat()))
  const input=exampleRows(g,q.input),output=exampleRows(g,q.output)
  const subtitleByCut=new Map(cuts.map(c=>[c,fitSubtitle(g,c.text)]))
  g.font='700 53px '+ui
  const titleSize=Math.min(53,Math.floor(53*576/g.measureText(q.title).width))
  const pstats=q.personal?.stats
  const badgeText=pstats&&pstats.total>0
    ?(pstats.failed>0?`个人记录：共 ${pstats.total} 次提交 · ${pstats.accepted} 次 AC · ${pstats.failed} 次踩坑`:`个人记录：${pstats.accepted} 次提交全部一次通过`)
    :null
  function chapter(c,p,t){
    const end=c.kind==='outro'
    txt(end?'踩坑复盘与总结':'HOT 100   /   '+q.group,66,151,24,end?green:periwinkle,525,650)
    if(!end&&titleSize<37){
      const mid=Math.ceil(q.title.length/2)
      const split=q.title.indexOf('的',mid-2)+1
      const at=Math.abs(split-mid)<=2?split:mid
      txt(q.title.slice(0,at),64,204+10*(1-p),43,white,576,700)
      txt(q.title.slice(at),64,254+10*(1-p),43,white,576,700)
      txt(q.method,66,316,28,sub,545,550)
    }else{
      txt(end?'记住这些关键点':q.title,64,222+18*(1-p),end?50:titleSize,white,576,700)
      txt(q.method,66,294,28,sub,545,550)
    }
    if(end&&badgeText){
      txt(badgeText,66,338,18,pstats.failed>0?amber:green,545,550)
    }
    const lines=end?output:input
    txt(end?'示例输出':'示例输入',66,384,20,green,150,600)
    lines.forEach((s,i)=>txt(s,65,427+37*i,23,white,505,500,'left',mono))
    const s=end?q.steps.at(-1):q.steps[0]
    g.save()
    g.translate(615+(1-p)*38,160+Math.sin(t*.9)*4)
    g.scale(.96,.96)
    board(g,s,{night:true,id:q.id,progress:p,time:t})
    g.restore()
    if(end) txt('时间  '+q.time+'     /     空间  '+q.space,917,538,20,green,555,550,'center',mono)
  }
  function step(c,p,t){
    const prev=q.steps[c.i-1]
    txt(pad(c.i+1)+' / '+pad(q.steps.length),54,117,24,green,134,600,'left',mono)
    txt(c.title,196,115+(1-p)*13,34,white,510,650)
    g.save()
    g.translate(32,163)
    g.scale(1.087,1.087)
    board(g,c,{night:true,id:q.id,progress:t/.66,prev,time:t})
    g.restore()
    box(750,95,483,444,20,'#101c33','#2e4463')
    txt('Python 3',782,135,22,periwinkle,180,650,'left',mono)
    const [lo,hi]=[c.line].flat()
    txt('L'+lo+(hi?' – '+hi:''),1200,135,19,sub,180,500,'right',mono)
    box(777,166,429,1,0,'#2a3c58')
    codeByStep[c.i].forEach(({num,active,text,continued},i)=>{
      const y=199+i*34
      if(active){
        box(765,y-17,452*p,33,5,'#223d69')
        box(765,y-17,4,33,2,green)
      }
      txt(continued?'↳':num,800,y,16,active?green:'#768ba9',42,500,'right',mono)
      txt(text,818,y,17,active?white:'#b1bfd6',386,active?650:400,'left',mono)
    })
  }
  return function draw(c,frame){
    const t=frame/fps,p=ease(t/.62)
    const pos=(c.offset+frame)/length
    g.drawImage(base,0,0)
    txt('AlgoStep',53,48,25,periwinkle,160,700)
    txt('/    '+q.id+'. '+q.title,196,48,22,sub,775,550)
    txt(q.group,1228,48,20,sub,225,600,'right')
    if(c.kind==='step')step(c,p,t)
    else chapter(c,p,t)
    box(0,577,W,143,0,'#090f20')
    const subLayout=subtitleByCut.get(c)||fitSubtitle(g,c.text)
    const nlines=subLayout.lines.length
    subLayout.lines.forEach((s,i)=>txt(s,640,649+subLayout.step*(i-(nlines-1)/2),subLayout.size,white,1185,500,'center'))
    const w=(W-104-9*(cuts.length-1))/cuts.length
    cuts.forEach((v,i)=>{
      const x=52+(w+9)*i
      box(x,575,w,4,1,'#2f4261')
      const a=Math.max(0,Math.min(1,(pos*length-v.offset+1)/v.n))
      if(a)box(x,575,w*a,4,1,v===c?green:'#7e9ef0')
    })
    return canvas
  }
}
