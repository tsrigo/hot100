// Check the actual canvas drawing commands. No screenshots, speech or MP4s needed.
import assert from 'node:assert/strict'
import {createCanvas} from '@napi-rs/canvas'
import {board} from '../src/diagram.mjs'
import {lessons} from '../scripts/data.mjs'
import {filmmaker} from '../scripts/draw-film.mjs'
import {fps,scenes} from '../scripts/speech.mjs'

const stats={steps:0,frames:0,jumps:0,scenes:0,codeRows:0}
const noSpaces=s=>s.replace(/\s+/g,'')

// The renderer only scales/translates, and all text has a middle baseline.
// Use the body of the font (92% of the em) and allow one pixel of antialiasing.
function overlaps(a,b){
  return Math.min(a.right,b.right)-Math.max(a.left,b.left)>1 &&
    Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1
}

function observe(canvas){
  const ctx=canvas.getContext('2d')
  const {fillText,roundRect}=ctx
  const labels=[]
  let where,measureOnly

  function check(box){
    const {left,top,right,bottom,name}=box
    if(!(left>=0&&top>=0&&right<=canvas.width&&bottom<=canvas.height&&
        left<=right&&top<=bottom))assert.fail(where+' 越界或尺寸异常 '+JSON.stringify(box))
    for(const prev of labels){
      if(overlaps(box,prev))assert.fail(where+' 遮挡 '+prev.name+' / '+name)
    }
  }

  ctx.fillText=function(name,x,y,max=Infinity){
    const {a,d,e,f}=ctx.getTransform()
    const size=Number(ctx.font.match(/([.\d]+)px/)[1])
    const natural=ctx.measureText(name).width
    const width=Math.min(max,natural)*a
    const offset=ctx.textAlign==='right'?width:ctx.textAlign==='center'?width/2:0
    const left=x*a+e-offset,mid=y*d+f,dy=size*d*.46
    if(size<12||max<natural*.85)assert.fail(where+' 字号太小或文字被压扁 '+name)
    const box={name,left,right:left+width,top:mid-dy,bottom:mid+dy,mid,size,
      bold:parseInt(ctx.font,10)>=600}
    check(box)
    labels.push(box)
    if(!measureOnly)fillText.apply(ctx,arguments)
  }
  ctx.roundRect=function(x,y,w,h){
    const {a,d,e,f}=ctx.getTransform()
    check({name:'矩形',left:x*a+e,top:y*d+f,right:(x+w)*a+e,bottom:(y+h)*d+f})
    if(!measureOnly)return roundRect.apply(ctx,arguments)
    return ctx
  }

  // Instrument only this context. Intermediate motion frames need measurements
  // but no rasterized text. Still paint the stationary board and film samples.
  return function inspect(location,render,motion=false){
    where=location
    measureOnly=motion
    labels.length=0
    render(ctx)
    assert.ok(labels.length,where+' 空画面')
    return labels
  }
}

function checkBoards(){
  const inspect=observe(createCanvas(640,340))
  const duration=.66 // same transition duration as scripts/draw-film.mjs
  for(const {id,steps} of lessons){
    for(const [i,step] of steps.entries()){
      const where=`#${id} 步骤 ${i+1}`
      const labels=inspect(where,ctx=>board(ctx,step,{id}))
      const pointers=step.views.flatMap(v=>Object.values(v.pointers))
      for(const tag of pointers)assert.ok(labels.some(l=>l.name===tag),where+' 缺少指针 '+tag)
      for(const v of step.views){
        const values=v.values.flat()
        for(const k of [...v.focus,...v.done,...Object.keys(v.pointers)]){
          assert.ok(values[k]!==undefined,where+' 下标无效 '+v.label+'['+k+']')
        }
        assert.ok(!v.focus.some(k=>v.done.includes(k)),where+' 同一位置既高亮又完成')
      }
      stats.steps++

      // Every forward transition, plus all possible origins for pointer labels
      // when users navigate backward, restart or jump between nonadjacent steps.
      const origins=new Set([i-1])
      if(pointers.length)for(let j=0;j<steps.length;j++)if(j!==i)origins.add(j)
      for(const j of origins){
        if(j!==i-1)stats.jumps++
        for(let frame=0;frame<fps*duration;frame++){
          const time=frame/fps
          inspect(where+` 来自步骤 ${j+1} 帧 ${frame}`,ctx=>{
            board(ctx,step,{id,prev:steps[j],night:true,time,progress:time/duration})
          },true)
          stats.frames++
        }
      }
    }
  }
}

function checkCode(where,labels,cut,source){
  // The right-hand code panel has a number/continuation mark and body per row.
  const rows=labels.filter(t=>t.left>=750&&t.mid>166&&t.mid<577)
  assert.ok(rows.length>=2&&rows.length<=20&&rows.length%2===0,where+' 代码行数异常')
  const [lo,hi=lo]=[cut.line].flat()
  const lines=new Map()
  let num
  for(let i=0;i<rows.length;i+=2){
    const marker=rows[i],body=rows[i+1]
    assert.ok(marker.mid===body.mid&&body.bottom<=539,where+' 代码行错位或越界')
    if(marker.name==='↳'){
      assert.ok(num&&body.name.trim().length>=5,where+' 续行过短或缺少起始行')
    }else{
      const next=Number(marker.name)
      assert.ok(source[next-1]!==undefined&&(!num||next===num+1),where+' 缺失代码行')
      num=next
    }
    assert.equal(body.bold,num>=lo&&num<=hi,where+' 高亮行不符 L'+num)
    lines.set(num,(lines.get(num)??'')+body.name)
    stats.codeRows++
  }
  for(let n=lo;n<=hi;n++)assert.ok(lines.has(n),where+' 未展示 L'+n)
  for(const [n,line] of lines){
    assert.equal(noSpaces(line),noSpaces(source[n-1]),where+' 代码内容不符 L'+n)
  }
}

function checkFilms(){
  for(const q of lessons){
    // Use a synthetic timeline to sample each chapter after its animation.
    const n=5*fps
    const cuts=scenes(q).map((c,i)=>({...c,offset:i*n,n}))
    const draw=filmmaker(q,{cuts,length:cuts.length*n})
    const inspect=observe(draw(cuts[0],0))
    const source=q.code.split('\n')
    for(const [i,cut] of cuts.entries()){
      const where=`#${q.id} 视频镜头 ${i+1}`
      const labels=inspect(where,()=>draw(cut,2*fps))
      const subtitle=labels.filter(t=>t.mid>577).map(t=>t.name).join('')
      assert.equal(noSpaces(subtitle),noSpaces(cut.text),where+' 字幕内容不符')
      if(cut.kind==='step')checkCode(where,labels,cut,source)
      if(cut.kind==='intro'){
        const title=labels.filter(t=>t.size>=37).map(t=>t.name).join('')
        assert.equal(title,q.title,where+' 题名不完整')
      }
      stats.scenes++
    }
  }
}

assert.equal(lessons.length,100)
checkBoards()
checkFilms()
console.log(`视觉检查通过，${lessons.length} 题，${stats.steps} 个步骤，${stats.jumps} 种额外指针跳转，${stats.frames} 帧过渡，${stats.scenes} 个视频镜头，${stats.codeRows} 行代码排版。`)
