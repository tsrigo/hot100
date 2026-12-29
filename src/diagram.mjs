// Canvas coordinates are expressed in a common 640 × 340 space.
// Both the review board and the film renderer use these layouts.
const light = {
  ink:'#1d2b48',muted:'#687890',edge:'#c4d0e0',line:'#96a9c6',paper:'#ffffff',
  blue:'#3864ed',onBlue:'#ffffff',halo:'#e0eaff',mint:'#047e68',pale:'#e0f7ef',teal:'#80d2ba',chip:'#edf2ff',accent:'#315bd5'
}
const dark = {
  ink:'#f3f7ff',muted:'#a7b6d0',edge:'#496282',line:'#7690b4',paper:'#223352',
  blue:'#91b0ff',onBlue:'#081735',halo:'#2a4271',mint:'#7df0ca',pale:'#183f40',teal:'#377c79',chip:'#253a62',accent:'#b5ccff'
}
export const ease=t=>1-(1-Math.max(0,Math.min(t,1)))**3
export const ui='"Arial","PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif'
export const mono='"Menlo","Consolas","PingFang SC","Hiragino Sans GB",monospace'
export function label(ctx,value,x,y,size,color,max=600,weight=500,align='center',font=ui){
  ctx.font=weight+' '+size+'px '+font
  ctx.fillStyle=color
  ctx.textBaseline='middle'
  ctx.textAlign=align
  ctx.fillText(String(value),x,y,max)
}
export function rect(ctx,x,y,w,h,r,fill,border,stroke=1.6){
  ctx.beginPath()
  ctx.roundRect(x,y,w,h,Math.min(r,w/2,h/2))
  if(fill){ctx.fillStyle=fill;ctx.fill()}
  if(border){ctx.lineWidth=stroke;ctx.strokeStyle=border;ctx.stroke()}
}
function line(ctx,x,y,tx,ty,c,width=2){
  ctx.strokeStyle=c
  ctx.lineWidth=width
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(tx,ty);ctx.stroke()
}
export function board(ctx,step,{night=false,progress=1,prev=null,id=0,time=0}={}){
  const c=night?dark:light
  const p=ease(progress)
  const views=step.views
  ctx.save()
  ctx.lineCap='round'
  ctx.lineJoin='round'
  const text=(...args)=>label(ctx,...args)
  const pos=(v,i)=>v.focus.includes(i)?2:v.done.includes(i)?1:0
  function tile(v,i,val,x,y,w,h,r=10,size=22,old=null){
    const state=pos(v,i),active=state===2,done=state===1
    ctx.save()
    const oldVal=old?.values?.flat()?.[i]
    if((active&&!old?.focus.includes(i))||val!==oldVal){
      ctx.translate(x,y)
      const k=1+Math.sin(p*Math.PI)*.075
      ctx.scale(k,k)
      ctx.translate(-x,-y)
      ctx.globalAlpha*=.53+.47*p
    }
    if(active){
      const glow=4+(night?1.5*Math.sin(time*3):0)
      rect(ctx,x-w/2-glow,y-h/2-glow,w+glow*2,h+glow*2,r+glow,c.halo)
    }
    if(!night && h>33){
      ctx.shadowColor=active?'rgba(31,69,201,.18)':'rgba(37,58,103,.055)'
      ctx.shadowBlur=6;ctx.shadowOffsetY=3
    }
    rect(ctx,x-w/2,y-h/2,w,h,r,active?c.blue:done?c.pale:c.paper,active?c.blue:done?c.teal:c.edge,1.5)
    ctx.shadowColor='transparent'
    text(val??'∅',x,y+1,Math.min(size,h*.57),active?c.onBlue:done?c.mint:c.ink,w-8,600)
    ctx.restore()
  }
  function pointer(x,y,txt,maxW=75,color=c.blue){
    ctx.save()
    ctx.globalAlpha*=.5+.5*p
    text(txt,x,y-21,16,color,maxW,650)
    ctx.fillStyle=color
    ctx.beginPath();ctx.moveTo(x-5,y-9);ctx.lineTo(x+5,y-9);ctx.lineTo(x,y-2);ctx.closePath();ctx.fill()
    ctx.restore()
  }
  function arrows(x,y,x2,y2,txt){
    const bend=Math.min(x,x2)-31
    ctx.save()
    ctx.setLineDash([5,5])
    ctx.lineDashOffset=-time*12
    ctx.beginPath();ctx.moveTo(x,y);ctx.bezierCurveTo(x-18,y+36,bend,y2-28,x2,y2)
    ctx.strokeStyle=c.blue;ctx.lineWidth=1.8;ctx.stroke()
    ctx.restore()
    line(ctx,x2,y2,x2-9,y2-1,c.blue)
    line(ctx,x2,y2,x2-3,y2-8,c.blue)
    text(txt,bend-18,(y+y2)/2+1,14,c.accent,58,600)
  }
  // Preserve left-to-right label order. Crossing pointers fade into their new slots.
  function pointerOrigins(view, old){
    const origins = {}
    if(!old || old.values.length !== view.values.length) return origins
    let last = -1
    for(const [slot,tag] of Object.entries(view.pointers)){
      const from = Number(Object.keys(old.pointers).find(k=>old.pointers[k]===tag) ?? slot)
      if(from <= last) return {}
      origins[slot] = from
      last = from
    }
    return origins
  }
  function twoSum(){
    const [a,b]=views
    const xx=i=>208+84*i
    const origins=pointerOrigins(a,prev?.views[0])
    const y=84
    text('nums',xx(0)-54,y,18,c.muted,100,550,'right',mono)
    a.values.forEach((value,i)=>{
      tile(a,i,value,xx(i),y,66,62,11,26,prev?.views[0])
      text(i,xx(i),y+51,15,c.muted,36,500,'center',mono)
      const tag=a.pointers[i]
      if(tag){
        const from=origins[i]??i
        pointer(xx(from)*(1-p)+xx(i)*p,y-34,tag)
      }
    })
    const by=219
    text(b.label,xx(0)-54,by,17,c.muted,90,550,'right')
    if(b.label==='哈希表'){
      const focus=a.focus[0]
      if(b.focus.length){
        const j=b.focus[0]
        const target=xx(0)-22+132*j
        arrows(xx(focus)-27,y+37,target,by-30,focus===2?'命中':'存入')
      }
      const x0=xx(0)-33
      for(let i=0;i<2;i++){
        const x=x0+i*132
        if(i<b.values.length){
          const tinted=b.focus.includes(i)
          rect(ctx,x,by-24,118,48,9,tinted?c.chip:c.paper,tinted?c.blue:c.edge)
          const [key,value]=String(b.values[i]).split(' → ')
          text(key,x+25,by+1,21,c.accent,30,650)
          text('→',x+59,by,19,c.muted)
          text(value,x+93,by+1,21,c.ink,30,600)
        }else{
          ctx.save();ctx.setLineDash([5,5])
          rect(ctx,x,by-24,118,48,9,null,c.edge)
          ctx.restore()
        }
      }
    }else b.values.forEach((v,i)=>tile(b,i,v,xx(i),by,66,50))
  }
  function row(v,old,cy,band,index){
    const ary=v.values,n=ary.length
    const origins=pointerOrigins(v,old)
    const isList=v.type==='list'
    const wmax=Math.max(0,...ary.map(value=>Array.from(String(value)).reduce((n,z)=>n+(/[^\x00-\xff]/.test(z)?1.7:1),0)))
    const keywidth=Math.max(78,Math.min(130,v.label.length*16+15))
    const room=610-keywidth, gap=isList?24:11
    const w=Math.min((room+gap)/Math.max(n,1)-gap,Math.max(isList?56:62,Math.min(350,25+wmax*12)))
    const showIndex=!isList&&index===0&&band>102&&n>=2
    const tags=Object.keys(v.pointers).length>0
    const h=Math.min(isList?w:56,band-(tags?39:15)-(showIndex?25:0))
    const cx=320+keywidth/2-10
    const left=cx-(w+gap)*(n-1)/2
    const y=cy+(tags?12:0)-(showIndex?6:0)
    text(v.label,n?left-w/2-19:cx-56,y+1,16,c.muted,keywidth-13,550,'right')
    if(!n) text('∅',cx,y,23,c.muted)
    ary.forEach((value,i)=>{
      const x=left+(w+gap)*i
      if(isList&&i>0){
        const end=x-w/2-4
        line(ctx,end-gap+8,y,end,y,c.line)
        line(ctx,end-5,y-4,end,y,c.line)
        line(ctx,end-5,y+4,end,y,c.line)
      }
      tile(v,i,value,x,y,w,h,isList?h:9,Math.min(23,w*.57),old)
      if(showIndex)text(i,x,y+h/2+19,14,c.muted,w,500,'center',mono)
      if(v.pointers[i]){
        const start=left+(w+gap)*(origins[i]??i)
        pointer(x*p+(1-p)*start,y-h/2-4,v.pointers[i],w+gap-1)
      }
    })
  }
  function structure(v,old,cy,band){
    const a=v.values
    if(v.type==='grid'){
      const nr=a.length,nc=Math.max(...a.map(z=>z.length))
      const size=Math.min(62,(band-4)/nr,435/nc)
      const x=345-size*(nc-1)/2
      text(v.label,x-size/2-18,cy,16,c.muted,132,550,'right')
      a.forEach((arr,i)=>arr.forEach((val,j)=>{
        const num=i*nc+j,yy=cy+size*(i-(nr-1)/2),xx=x+j*size
        tile(v,num,val,xx,yy,size-6,size-6,6,21,old)
        if(v.pointers[num]) text(v.pointers[num],xx,yy-size*.33,11,c.accent,size-3)
      }))
    }else{
      const levels=Math.floor(Math.log2(a.length))+1
      const gap=Math.min(86,band/levels),d=Math.min(gap-9,48)
      const coord=i=>{
        const level=Math.floor(Math.log2(i+1))
        const dx=Math.min(490,100*2**(levels-1))
        return [320+dx*((i+1.5)/2**level-1.5),cy+gap*(level-(levels-1)/2)]
      }
      text(v.label,24,cy-band/2+24,16,c.muted,158,550,'left')
      a.forEach((val,i)=>{
        if(i===0||val==null||a[(i-1)>>1]==null)return
        const [x,y]=coord(i),[tx,ty]=coord((i-1)>>1)
        line(ctx,x,y,tx,ty,pos(v,i)?c.blue:c.line,2)
      })
      a.forEach((val,i)=>{
        if(val==null)return
        const [x,y]=coord(i)
        tile(v,i,val,x,y,d,d,d/2,19,old)
        if(v.pointers[i])text(v.pointers[i],x+d/2+16,y,14,c.accent,56,650)
      })
    }
  }
  function histogram(){
    const a=views[0], n=a.values.length
    const pitch=id===84?64:85, width=id===11?13:pitch-6
    const x=i=>320+pitch*(i-(n-1)/2)
    const floor=id===84?186:235
    const scale=(floor-62)/Math.max(...a.values)
    if(id===11){
      const [l,r]=a.focus
      const height=scale*Math.min(a.values[l],a.values[r])
      const start=prev?.views[0].focus||[l,r]
      const xx=x(start[0])*(1-p)+x(l)*p
      const ww=x(start[1])*(1-p)+x(r)*p-xx
      const hh=scale*Math.min(...start.map(i=>a.values[i]))*(1-p)+height*p
      rect(ctx,xx,floor-hh,ww,hh,0,night?'#234568':'#ccedff')
      line(ctx,xx,floor-hh,xx+ww,floor-hh,'#4db8fb')
    }
    a.values.forEach((h,i)=>{
      const active=a.focus.includes(i)
      const y=floor-h*scale
      const color=active?c.blue:a.done.includes(i)?c.teal:c.edge
      let waterHeight=0
      if(id===42&&!h&&(active||a.done.includes(i))){
        const depth=Math.min(Math.max(...a.values.slice(0,i)),Math.max(...a.values.slice(i)))
        const rise=depth*scale*(prev?.views[0].focus.includes(i)||a.done.includes(i)?1:p)
        rect(ctx,x(i)-pitch/2,floor-rise,pitch,rise,0,night?'#22496e':'#caeaff')
        line(ctx,x(i)-pitch/2,floor-rise,x(i)+pitch/2,floor-rise,'#4cb1ed')
        waterHeight=depth*scale
        text('+'+depth,x(i),floor-depth*scale/2-8,18,c.accent,60,650)
      }
      rect(ctx,x(i)-width/2,Math.min(y,floor-4),width,Math.max(4,h*scale),4,color)
      text(h,x(i),y-15,18,active?c.accent:c.ink,42,650)
      if(a.pointers[i])pointer(x(i),waterHeight?floor-waterHeight-4:y-28,a.pointers[i],60)
      text(i,x(i),floor+19,14,c.muted,52)
    })
    line(ctx,x(0)-pitch/2,floor,x(n-1)+pitch/2,floor,c.line)
    if(id===84)row(views[1],prev?.views[1],251,65,1)
  }
  const available=step.vars.length?274:326
  if(id===1)twoSum()
  else if([11,42,84].includes(id))histogram()
  else{
    const weights=views.map(v=>['grid','tree'].includes(v.type)?2.85:1)
    const unit=available/weights.reduce((s,n)=>s+n,0)
    let top=6
    views.forEach((v,i)=>{
      const h=weights[i]*unit
      const old=prev?.views[i]
      if(weights[i]===1) row(v,old,top+h/2,h,i)
      else structure(v,old,top+h/2,h)
      top+=h
    })
  }
  if(step.vars.length){
    ctx.font='500 16px '+mono
    const widths=step.vars.map(k=>Math.max(82,ctx.measureText(k).width+28))
    const total=widths.reduce((a,b)=>a+b,0)+12*(widths.length-1)
    const k=Math.min(1,606/total)
    let x=(640-total*k)/2
    step.vars.forEach((val,i)=>{
      const width=widths[i]*k
      rect(ctx,x,292,width,34,8,i===0?c.chip:c.paper,i===0?null:c.edge,1.1)
      text(val,x+width/2,310,16,i===0?c.accent:c.ink,width-14,550,'center',mono)
      x+=width+12*k
    })
  }
  ctx.restore()
}
