import {board} from './diagram.mjs'
import {ico as I,logo,python} from './icons.mjs'

const questions=__LESSONS__
const byId=new Map(questions.map(q=>[q.id,q]))
const groups=[...new Set(questions.map(q=>q.group))]
const root=document.documentElement
const $=s=>document.querySelector(s)
const $$=s=>[...document.querySelectorAll(s)]
const esc=x=>String(x??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')
const key='algostep.hot100.v1'
const pad=n=>String(n).padStart(2,'0')
const clock=t=>Math.floor(t/60)+':'+pad(Math.floor(t%60))
const difficulty=['简单','中等','困难']
const button=(action,icon,title,cls='icon-btn',size=18,attrs='')=>`<button data-act="${action}" title="${title}" aria-label="${title}" class="${cls}" ${attrs}>${I(icon,size)}</button>`
const defaults=()=>({done:[],stars:[],notes:{},dark:false,last:1,steps:{}})
let store=defaults(),saved=true
function refresh(){
  if(!saved)return
  try{store=Object.assign(defaults(),JSON.parse(localStorage.getItem(key)||'{}'))}catch{saved=false}
}
refresh()
function save(){
  try{localStorage.setItem(key,JSON.stringify(store));saved=true}catch{saved=false}
}
function message(s){
  $('#toast').textContent=s
  $('#toast').classList.add('on')
  clearTimeout(message.timer)
  message.timer=setTimeout(()=>$('#toast').classList.remove('on'),1800)
}
function fromHash(){return questions.find(q=>q.id===Number(location.hash.slice(1)))}
let q=fromHash()||questions.find(q=>q.id===store.last)||questions[0]
let step=Math.min(q.steps.length-1,store.steps[q.id]||0),mode='step',tab='all',filter='all',term='',frame=0,expanded=false,answer=false
let codeTab='optimal',acIndex=0,deepTab='all'
let opened=new Set([q.group])
const learned=(x=q)=>store.done.includes(x.id)
const favorite=(x=q)=>store.stars.includes(x.id)
const hasMistakes=(x=q)=>(x.personal?.stats?.failed||0)>0
const label=x=>x.id+'. '+x.title

function topbar(){
  root.classList.toggle('dark',store.dark)
  $('#bar').innerHTML=`<a class="brand" href="#1" data-act="home" title="AlgoStep 首页">${logo}<span>Algo<span>Step</span></span></a>
    <nav>${[['all','BookOpen','热题 100'],['stars','Star','我的收藏'],['notes','NotebookPen','复习笔记']].map(([k,icon,title])=>
      `<button data-act="tab" data-v="${k}" class="top-tab ${tab===k?'selected':''}" aria-pressed="${tab===k}">${I(icon)}${title}</button>`).join('')}</nav>
    <div class="tools"><button data-act="random" class="random" title="随机打开一道未掌握的题">${I('Shuffle',17)}随机一题</button>
    <span class="divider"></span>${button('keys','Keyboard','键盘快捷键  ?', 'icon-btn',20)}${button('theme',store.dark?'Sun':'Moon',store.dark?'浅色模式':'深色模式','icon-btn',19)}</div>`
}
function sidebar(){
  $('#side').innerHTML=`<div class="side-head">
  <div class="side-top"><strong>学习进度</strong><span id="count"></span></div>
  <div class="track"><i id="progress"></i></div>
  <div class="finder">${I('Search',17)}<input id="search" aria-label="搜索题目" type="search" autocomplete="off" placeholder="搜索题号、题名、算法或踩坑" value="${esc(term)}"><kbd>/</kbd></div>
  <div class="directory"><span id="list-title">题目目录</span>
    <div class="filter">${I('ListFilter',15)}<span>${filterName()}</span><select id="filter" aria-label="筛选题目">${['all','todo','done','pitfalls','0','1','2'].map(k=>`<option value="${k}" ${k===filter?'selected':''}>${filterName(k)}</option>`).join('')}</select></div>
  </div></div>
  <div id="directory"></div>`
  const resetFilter=()=>{
    opened=new Set([...opened].filter(x=>!x.startsWith('!')))
    renderList();$('#directory').scrollTop=0
  }
  $('#search').oninput=e=>{term=e.target.value;resetFilter()}
  $('#filter').onchange=e=>{filter=e.target.value;$('.filter span').textContent=filterName();resetFilter()}
  renderList()
}
function filterName(k=filter){
  return ({all:'全部',done:'已掌握',todo:'未掌握',pitfalls:'曾踩过坑'})[k]||difficulty[Number(k)]
}
function searchHaystack(x){
  const parts=[label(x),x.group,x.method,...x.tags,x.slug.replaceAll('-',' ')]
  if(tab==='notes') parts.push(store.notes[x.id]||'')
  if(x.deep?.takeaway) parts.push(x.deep.takeaway)
  if(x.personal?.mistakes?.length) parts.push(x.personal.mistakes.map(m=>m.status+' '+m.whatWentWrong).join(' '))
  return parts.join(' ').toLowerCase()
}
function results(){
  const needle=term.trim().toLowerCase().replace(/^#(?=\d)/,'')
  const exact=/^\d+$/.test(needle)&&questions.some(x=>x.id===+needle)
  return questions.filter(x=>(tab==='all'||(tab==='stars'?favorite(x):!!store.notes[x.id]))&&
  (filter==='all'||(filter==='todo'?!learned(x):filter==='done'?learned(x):filter==='pitfalls'?hasMistakes(x):x.level===Number(filter)))&&
  (exact?x.id===+needle:searchHaystack(x).includes(needle)))
}
function sequence(data=results()){
  const i=data.indexOf(q)
  const prev=data[i-1],next=data[i+1]
  if($('.sequence'))$('.sequence').innerHTML=`
    <button data-act="prev" ${!prev?'disabled':''} title="${prev?esc(label(prev)):'已是第一题'}">${I('ChevronLeft',16)}上一题</button>
    <span>${i+1} / ${data.length}</span>
    <button data-act="next" ${!next?'disabled':''} title="${next?esc(label(next)):'已是最后一题'}">下一题${I('ChevronRight',16)}</button>`
  return {prev,next}
}
function renderList(){
  const data=results()
  sequence(data)
  const done=questions.filter(learned).length
  $('#count').innerHTML=`<b>${done}</b> / ${questions.length}`
  $('#progress').style.width=(100*done/questions.length)+'%'
  const filtered=term.trim()||tab!=='all'||filter!=='all'
  $('#list-title').textContent=({all:'题目目录',stars:'我的收藏',notes:'复习笔记'})[tab]+(filtered?' · '+data.length:'')
  const html=groups.map((name,i)=>{
    const rows=data.filter(x=>x.group===name)
    if(!rows.length)return ''
    const open=filtered?!opened.has('!'+name):opened.has(name)
    return `<section class="group ${open?'open':''}">
    <button class="category" data-act="toggle" data-v="${i}" aria-expanded="${open}">
      ${I(i,17)}<span>${name}</span><small>${rows.filter(learned).length}/${rows.length}</small>${I('ChevronRight',15,'chev')}</button>
    ${open?rows.map(x=>{
      const fails=x.personal?.stats?.failed||0
      return `<a class="problem ${x===q?'current':''}" data-act="go" data-v="${x.id}" href="#${x.id}" title="${esc(label(x))}${fails?`（曾有 ${fails} 次未通过）`:''}" ${x===q?'aria-current="page"':''}>
      ${learned(x)?I('CircleCheck',15,'done-icon'):'<i class="status-ring"></i>'}<span>${esc(label(x))}</span>
      ${fails?`<em class="fail-tag">${fails}坑</em>`:''}
      ${favorite(x)?I('Star',13,'starred'):`<i title="${difficulty[x.level]}" class="pin level${x.level}"></i>`}</a>`
    }).join(''):''}</section>`
  }).join('')
  $('#directory').innerHTML=html||`<div class="empty">${I(tab==='stars'?'Star':tab==='notes'?'NotebookPen':'Search',25)}
  <strong>${term||filter!=='all'?'没有匹配的题目':tab==='stars'?'还没有收藏':'还没有笔记'}</strong><span>${term||filter!=='all'?'换个关键词或筛选条件试试':tab==='stars'?'点题目旁的星标即可收藏':'在题目下方写下复习心得'}</span>
  <button data-act="all">查看全部题目</button></div>`
}
function reveal(){
  const el=$('.current'),list=$('#directory')
  if(el){
    const {top,bottom}=el.getBoundingClientRect()
    const box=list.getBoundingClientRect()
    if(top<box.top+5||bottom>box.bottom-6)list.scrollTop+=top-box.top-55
  }
}
function syntax(code,lang='python3'){
  const isPy=/py/i.test(lang)
  const re=isPy
    ?/(#.*$|'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|\b(?:class|def|if|elif|else|return|for|while|from|import|in|not|is|as|and|or|lambda|yield|break|continue|pass|nonlocal|del|with|try|except|raise)\b|\b(?:None|True|False|self)\b|\b\d+(?:\.\d+)?\b|[a-zA-Z_]\w*(?=\()|\bSolution\b)/g
    :/(\/\/.*$|\/\*.*?\*\/|'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|\b(?:class|struct|public|private|protected|static|const|constexpr|auto|void|int|long|short|char|bool|boolean|double|float|string|String|vector|unordered_map|unordered_set|map|set|queue|deque|stack|priority_queue|pair|List|ArrayList|HashMap|HashSet|Map|Set|Deque|Queue|func|var|let|function|new|delete|if|else|for|while|do|switch|case|default|return|break|continue|using|namespace|include|import|package|try|catch|throw|template|typename|sizeof|inline)\b|\b(?:nullptr|NULL|null|true|false|this|std|INT_MAX|INT_MIN)\b|\b\d+(?:\.\d+)?\b|[a-zA-Z_]\w*(?=\()|\bSolution\b)/g
  return String(code||'').split('\n').map((line,i)=>{
    const html=line.split(re).map((t,j)=>{
      if(j%2===0)return esc(t)
      const k=(isPy?/^#/:(/^\/\/|^\/\*/)).test(t)?'comment'
        :/^['"]/.test(t)?'string'
        :/^\d|^(None|True|False|self|nullptr|NULL|null|true|false|this|std|INT_MAX|INT_MIN)$/.test(t)?'value'
        :line.includes(t+'(')||t==='Solution'?'func':'keyword'
      return '<span class="'+k+'">'+esc(t)+'</span>'
    }).join('')
    return `<div class="line"><span class="ln">${i+1}</span><code style="--indent:${Math.min(14,line.length-line.trimStart().length+3)}ch">${html||' '}</code></div>`
  }).join('')
}
function activeCodePayload(){
  const acs=q.personal?.acSolutions||[]
  if(codeTab==='mine'&&acs.length){
    const item=acs[Math.min(acIndex,acs.length-1)]
    return {isMine:true,code:item.code,lang:item.lang||'python3',langName:item.langName||item.lang||'AC',item,acs}
  }
  return {isMine:false,code:q.code,lang:'python3',langName:'Python 3',item:null,acs}
}
function renderCodeCard(){
  const host=$('.code-card')
  if(!host)return
  const {isMine,code,lang,langName,item,acs}=activeCodePayload()
  const hasMine=acs.length>0
  host.innerHTML=`<div class="card-head code-head">
    ${hasMine
      ?`<div class="code-tabs">
          <button data-act="codeTab" data-v="optimal" class="${!isMine?'selected':''}" aria-pressed="${!isMine}">${python}<span>简洁最优解</span></button>
          <button data-act="codeTab" data-v="mine" class="${isMine?'selected':''}" aria-pressed="${isMine}">${I('CodeXml',16)}<span>我的 AC 代码</span><em class="lang-chip">${esc(acs[0].langName||acs[0].lang)}</em></button>
        </div>`
      :`<h2>${python}Python 3</h2>`}
    <div class="code-actions"><button class="minimal" data-act="copy" title="复制当前代码">${I('Copy',15)}复制</button>
    ${button('code','Maximize2','展开代码','icon-btn',16)}</div></div>
    ${isMine&&acs.length>1?`<div class="ac-switcher">${acs.map((a,i)=>`<button data-act="acPick" data-v="${i}" class="${i===Math.min(acIndex,acs.length-1)?'selected':''}">${esc(a.label||`AC #${i+1}`)}</button>`).join('')}</div>`:''}
    ${isMine&&item?.approach?`<div class="ac-note"><strong>我的思路</strong><span>${esc(item.approach)}</span></div>`:''}
    <div class="sourcecode" tabindex="0" aria-label="${esc(langName)} 解法">${syntax(code,lang)}</div>
    <div class="cost">${isMine
      ?`<span>${I('CodeXml',15)}语言 <b>${esc(langName)}</b></span>
        ${item.runtime?`<span>${I('Clock3',15)}耗时 <b>${esc(item.runtime)}</b></span>`:''}
        ${item.memory?`<span>${I('Database',15)}内存 <b>${esc(item.memory)}</b></span>`:''}
        ${item.date?`<span class="meta-date">${esc(item.date)}${item.percentile?' · '+esc(item.percentile):''}</span>`:''}`
      :`<span>${I('Clock3',16)}时间 <b>${esc(q.time)}</b></span><span>${I('Database',16)}空间 <b>${esc(q.space)}</b></span>`
    }</div>`
  if(!isMine&&mode==='step') mark(q.steps[step].line)
}
function statusTone(status){
  const s=String(status||'').toLowerCase()
  if(s.includes('wrong')||s.includes('wa'))return 'red'
  if(s.includes('time')||s.includes('tle')||s.includes('memory')||s.includes('mle'))return 'amber'
  if(s.includes('runtime')||s.includes('compile'))return 'purple'
  return 'blue'
}
function renderPersonalSection(){
  const p=q.personal
  if(!p)return ''
  const st=p.stats||{total:0,accepted:0,failed:0,breakdown:{},langs:[]}
  const pills=Object.entries(st.breakdown||{}).filter(([,n])=>n>0)
    .map(([k,n])=>`<span class="stat-pill ${statusTone(k)}">${esc(k)} × ${n}</span>`).join('')
  const mistakes=p.mistakes||[]
  return `<section class="deep-card personal-card" data-sec="personal">
    <div class="deep-card-head">
      <div class="deep-title">${I('ListChecks',18)}<h3>我的力扣做题档案与踩坑复盘</h3></div>
      <div class="stat-strip">
        <span class="stat-pill neutral">共提交 <b>${st.total}</b> 次</span>
        <span class="stat-pill mint">通过 <b>${st.accepted}</b> 次</span>
        ${st.failed>0?`<span class="stat-pill amber">踩坑 <b>${st.failed}</b> 次</span>`:`<span class="stat-pill mint">一次通过</span>`}
        ${st.langs?.length?`<span class="stat-pill neutral">${esc(st.langs.join(' / '))}</span>`:''}
        ${st.lastDate?`<span class="stat-pill neutral">最近 ${esc(st.lastDate)}</span>`:''}
      </div>
    </div>
    ${pills?`<div class="breakdown-row"><span>未通过分布：</span>${pills}</div>`:''}
    ${p.intuitionCue?`<div class="cue-banner">${I('Lightbulb',16)}<div><strong>${p.hasOwnComment?'你的原版直觉注释':'按你的视角提炼的直觉口诀'}</strong><span>${esc(p.intuitionCue)}</span></div></div>`:''}
    ${p.comparison?`<div class="compare-grid">
      <div class="compare-box"><strong>我的 AC 写法特点</strong><p>${esc(p.comparison.myStyle)}</p></div>
      <div class="compare-box"><strong>与简洁最优解的差异</strong><p>${esc(p.comparison.optimalDiff)}</p></div>
      <div class="compare-box highlight"><strong>复习与面试建议</strong><p>${esc(p.comparison.recommendation)}</p>
        ${p.acSolutions?.length?`<button class="inline-link" data-act="viewMine">在上方查看我的 AC 代码 ↑</button>`:''}
      </div>
    </div>`:''}
    ${mistakes.length?`<div class="mistake-list">
      <h4>${st.failed>0?'真实未通过提交复盘':'一遍通过经验与防退化提醒'}</h4>
      ${mistakes.map(m=>`<div class="mistake-item ${m.onceAc?'once-ac':statusTone(m.status)}">
        <div class="mistake-head">
          <span class="status-badge ${m.onceAc?'mint':statusTone(m.status)}">${esc(m.status)}</span>
          ${m.date?`<span class="mistake-meta">${esc(m.date)}</span>`:''}
          ${m.passed?`<span class="mistake-meta">用例通过 ${esc(m.passed)}</span>`:''}
        </div>
        ${m.testcase?`<div class="mistake-case"><span>触发样例</span><code>${esc(m.testcase)}</code></div>`:''}
        <p class="mistake-why"><b>${m.onceAc?'写对关键':'错因定位'}：</b>${esc(m.whatWentWrong)}</p>
        <p class="mistake-fix"><b>${m.onceAc?'复习保底':'如何修通'}：</b>${esc(m.howFixed)}</p>
        ${m.snippet?`<pre class="mistake-code"><code>${esc(m.snippet)}</code></pre>`:''}
      </div>`).join('')}
    </div>`:''}
  </section>`
}
function renderEvolutionSection(){
  const d=q.deep
  if(!d)return ''
  return `<section class="deep-card" data-sec="evolution">
    <div class="deep-card-head"><div class="deep-title">${I('Lightbulb',18)}<h3>思维演进与正确性证明</h3></div></div>
    ${d.evolution?.length?`<div class="evo-grid">${d.evolution.map((e,i)=>`<div class="evo-step">
      <span class="evo-num">0${i+1}</span><strong>${esc(e.stage)}</strong><p>${esc(e.text)}</p>
    </div>`).join('')}</div>`:''}
    <div class="proof-grid">
      ${d.invariant?`<div class="proof-box"><h4>${I('CircleCheck',16)}核心不变量与正确性直觉</h4><p>${esc(d.invariant)}</p></div>`:''}
      ${d.complexityDetail?`<div class="proof-box"><h4>${I('Clock3',16)}时空复杂度精细推导</h4><p>${esc(d.complexityDetail)}</p></div>`:''}
    </div>
  </section>`
}
function renderApproachesSection(){
  const d=q.deep
  if(!d?.approaches?.length)return ''
  return `<section class="deep-card" data-sec="approaches">
    <div class="deep-card-head"><div class="deep-title">${I('Layers3',18)}<h3>多解法横向对比</h3></div></div>
    <div class="table-wrap"><table class="approach-table">
      <thead><tr><th>解法</th><th>时间</th><th>空间</th><th>核心思路</th><th>取舍与适用场景</th></tr></thead>
      <tbody>${d.approaches.map(a=>`<tr class="${a.optimal?'is-optimal':''}">
        <td><strong>${esc(a.name)}</strong>${a.optimal?'<em class="opt-badge">主讲</em>':''}</td>
        <td><code>${esc(a.time)}</code></td>
        <td><code>${esc(a.space)}</code></td>
        <td>${esc(a.summary)}</td>
        <td>${esc(a.prosCons)}</td>
      </tr>`).join('')}</tbody>
    </table></div>
  </section>`
}
function renderEdgesSection(){
  const d=q.deep
  if(!d)return ''
  const rel=(d.related||[]).map(id=>byId.get(id)).filter(Boolean)
  return `<section class="deep-card" data-sec="edges">
    <div class="deep-card-head"><div class="deep-title">${I('BookOpenText',18)}<h3>边界清单、面试追问与模板迁移</h3></div></div>
    ${d.takeaway?`<div class="takeaway-banner">${I('Bookmark',16)}<div><strong>一句话记忆锚点</strong><span>${esc(d.takeaway)}</span></div></div>`:''}
    <div class="edges-layout">
      ${d.edgeCases?.length?`<div class="sub-block"><h4>必测边界用例</h4><ul class="edge-list">${d.edgeCases.map(ec=>`<li><code>${esc(ec.case)}</code><span>${esc(ec.why)}</span></li>`).join('')}</ul></div>`:''}
      ${d.followUps?.length?`<div class="sub-block"><h4>面试追问与变体</h4><ul class="followup-list">${d.followUps.map(f=>`<li>${esc(f)}</li>`).join('')}</ul></div>`:''}
    </div>
    ${rel.length?`<div class="related-row"><span>关联热题直达：</span>${rel.map(x=>`<button class="related-chip" data-act="go" data-v="${x.id}">#${x.id} ${esc(x.title)}<em>${esc(x.group)}</em></button>`).join('')}</div>`:''}
  </section>`
}
function renderDeepPanel(){
  const host=$('#deep-panel')
  if(!host)return
  if(!q.deep&&!q.personal){host.innerHTML='';return}
  const tabs=[
    ['all','全部视图'],
    ...(q.personal?[['personal',q.personal.stats?.failed?`我的复盘 (${q.personal.stats.failed}坑)`:'我的复盘']]:[]),
    ...(q.deep?[['evolution','思维演进'],['approaches','多解法对比'],['edges','边界与模板']]:[])
  ]
  if(!tabs.some(([k])=>k===deepTab)) deepTab='all'
  const show=k=>deepTab==='all'||deepTab===k
  host.innerHTML=`<div class="deep-header">
    <h2>${I('BookOpenText',19)}深度解析与个人复盘</h2>
    <div class="deep-tabs">${tabs.map(([k,t])=>`<button data-act="deepTab" data-v="${k}" class="${deepTab===k?'selected':''}" aria-pressed="${deepTab===k}">${esc(t)}</button>`).join('')}</div>
  </div>
  <div class="deep-body">
    ${show('personal')?renderPersonalSection():''}
    ${show('evolution')?renderEvolutionSection():''}
    ${show('approaches')?renderApproachesSection():''}
    ${show('edges')?renderEdgesSection():''}
  </div>`
}
function actions(){
  $('#actions').innerHTML=button('star','Star',favorite()?'取消收藏':'收藏本题',favorite()?'square starred':'square',18,`aria-pressed="${favorite()}"`)+
    `<button data-act="done" class="master ${learned()?'achieved':''}" aria-pressed="${learned()}">${I(learned()?'CircleCheck':'Check',17)}${learned()?'已掌握':'标记掌握'}</button>`
}
function detail(){
  cancelAnimationFrame(frame)
  document.title=label(q)+' · AlgoStep 热题 100'
  const st=q.personal?.stats
  const recordPill=st&&st.total>0
    ?`<button data-act="jumpDeep" data-v="personal" class="record-pill ${st.failed>0?'warn':'ok'}" title="查看我的力扣提交与踩坑复盘">${st.failed>0?`我的记录 · ${st.accepted} AC / ${st.failed} 踩坑`:`我的记录 · 一次通过`}</button>`
    :''
  $('#main').innerHTML=`<div class="wrap">
    <div class="intro">
      <div class="title"><h1>${esc(label(q))}</h1>
        <span class="difficulty level${q.level}">${difficulty[q.level]}</span>
        <span class="topic">${esc(q.group)}</span>
        ${recordPill}
        <a class="source" href="https://leetcode.cn/problems/${q.slug}/" target="_blank" rel="noopener" title="在力扣查看原题">原题 ${I('ArrowUpRight',14)}</a>
      </div><div id="actions"></div>
      <p>${esc(q.task)}</p>
    </div>
    <div class="work">
      <article class="card stage">
        <div class="card-head" id="tabs"></div><div id="player"></div>
      </article>
      <div class="right">
        <article class="card code-card"></article>
        <article class="card insight">
          <div class="summary-header"><h2>${I('Lightbulb',19)}解题思路</h2><span>${esc(q.method)}</span></div>
          <p>${esc(q.idea)}</p>
          <div class="pitfall"><strong>易错点</strong><span>${esc(q.pitfall)}</span></div>
          ${(q.deep||q.personal)?`<div class="deep-jump"><button data-act="jumpDeep" data-v="all" class="inline-link">展开思维演进、我的踩坑复盘与多解法对比 ↓</button></div>`:''}
        </article>
      </div>
    </div>
    <footer>
      <button class="notebtn" data-act="note">${I('NotebookPen',16)}${store.notes[q.id]?'查看笔记':'写笔记'}</button>
      <div class="sequence"></div>
    </footer>
    <div id="memo"></div>
    <div id="deep-panel"></div>
  </div>`
  renderCodeCard()
  renderDeepPanel()
  actions()
  sequence()
  showMemo()
  player()
  focusArea()
}
function showMemo(){
  $('#memo').innerHTML=store.notes[q.id]?`<button data-act="note" class="memo"><strong>我的笔记</strong><span>${esc(store.notes[q.id])}</span>${I('PencilLine',16)}</button>`:''
  $('.notebtn').innerHTML=I('NotebookPen',16)+(store.notes[q.id]?'查看笔记':'写笔记')
}
function tabs(){
  $('#tabs').innerHTML=`<div class="modes">${[['step','Layers3','逐步演示'],['video','CirclePlay','视频讲解']].map(([k,icon,title])=>`<button data-act="mode" data-v="${k}" aria-pressed="${mode===k}" class="${mode===k?'selected':''}">${I(icon,18)}${title}</button>`).join('')}</div>
    ${button('expand',expanded?'Minimize2':'Maximize2',expanded?'退出放大':'放大演示','icon-btn',17)}`
}
function player(){
  tabs()
  $('.work').classList.toggle('watching',mode==='video')
  if(mode==='video'){film();return}
  $('#player').innerHTML=`<div class="example">
    <span>输入</span><code>${esc(q.input)}</code>
    <button data-act="answer" title="显示或隐藏示例输出" aria-expanded="${answer}">输出${I(answer?'ChevronUp':'ChevronDown',14)}</button>
    </div><div class="answer" ${answer?'':'hidden'}><span>输出</span><code>${esc(q.output)}</code></div>
    <div class="canvas-wrap"><canvas id="visual" width="1600" height="850" role="img"></canvas></div>
    <div class="walk" aria-live="polite"></div><div class="controls"></div>`
  updateStep()
}
function draw(previous=null){
  cancelAnimationFrame(frame)
  const canvas=$('#visual')
  if(!canvas)return
  const ctx=canvas.getContext('2d'),now=performance.now()
  const shouldAnimate=!!previous&&!matchMedia('(prefers-reduced-motion: reduce)').matches
  const render=t=>{
    const progress=shouldAnimate?Math.min(1,(t-now)/420):1
    ctx.setTransform(2.5,0,0,2.5,0,0)
    ctx.clearRect(0,0,640,340)
    board(ctx,q.steps[step],{id:q.id,night:store.dark,progress,prev:previous})
    if(progress<1) frame=requestAnimationFrame(render)
  }
  render(now)
}
function mark(lines){
  if(codeTab!=='optimal')return
  const [lo,hi]=[lines].flat()
  const c=$('.code-card .sourcecode')
  if(!c)return
  const nodes=[...c.querySelectorAll('.line')]
  nodes.forEach((l,i)=>l.classList.toggle('active',i+1>=lo&&i+1<=(hi||lo)))
  const first=nodes[lo-1],last=nodes[(hi||lo)-1]
  if(!first||!last)return
  if(first.offsetTop<c.scrollTop||last.offsetTop+last.offsetHeight>c.scrollTop+c.clientHeight)
    c.scrollTop=Math.max(0,first.offsetTop-c.clientHeight*.39)
}
function updateStep(previous){
  const s=q.steps[step]
  const end=step===q.steps.length-1
  $('.walk').innerHTML=`<div class="step-title"><span>步骤 ${step+1} / ${q.steps.length}</span><h2>${esc(s.title)}</h2></div><p>${esc(s.text)}</p>`
  $('.controls').innerHTML=`${button('restart','RotateCcw','重新演示','icon-btn',17)}
  <div class="steps">${q.steps.map((s,i)=>`<button data-act="jump" data-v="${i}" aria-label="步骤 ${i+1} ${esc(s.title)}" title="${i+1}. ${esc(s.title)}" class="${i===step?'here':i<step?'past':''}" aria-pressed="${i===step}"><i></i></button>`).join('')}</div>
  <button data-act="back" class="back" ${step===0?'disabled':''}>${I('ChevronLeft',16)}上一步</button>
  <button data-act="${end?'restart':'forward'}" class="primary">${end?'再看一遍'+I('RotateCcw',15):'下一步'+I('ChevronRight',16)}</button>`
  $('#visual').setAttribute('aria-label',s.views.map(v=>v.label+' '+v.values.map(x=>x??'空').join('、')).join('，')+'。'+s.vars.join('，'))
  mark(s.line)
  draw(previous)
}
function jump(i){
  const previous=q.steps[step]
  step=Math.min(Math.max(0,i),q.steps.length-1)
  refresh();store.steps[q.id]=step;save()
  updateStep(previous)
}
let speed=1,muted=false
function playPause(){
  const v=$('video')
  if(v.paused)v.play().catch(()=>message('无法播放，请检查视频文件'))
  else v.pause()
}
const RELEASE_VIDEO_BASE='https://github.com/tsrigo/hot100/releases/download/videos-v1/'
function videoUrl(id){
  const remote=typeof location!=='undefined'&&/\.github\.io$/i.test(location.hostname)
  return (remote?RELEASE_VIDEO_BASE:'videos/')+id+'.mp4'
}
function film(){
  if(!q.film){$('#player').innerHTML='<p>视频还在生成中</p>';return}
  const movie=videoUrl(q.id)
  $('#player').innerHTML=`<div class="screen">
    <div class="picture" data-act="play"><video aria-label="${esc(label(q))} 中文讲解视频" playsinline poster="videos/${q.id}.webp" preload="metadata" src="${movie}"></video></div>
    <div class="transport">
      ${button('play','Play','播放或暂停','icon-btn')}
      <time id="time">0:00</time>
      <input aria-label="视频进度" type="range" id="seek" min="0" max="${q.film.duration}" step="0.05" value="0">
      <time>${clock(q.film.duration)}</time>
      <select id="speed" aria-label="播放速度">${[.75,1,1.25,1.5,1.75,2].map(x=>`<option value="${x}" ${x===speed?'selected':''}>${x}×</option>`).join('')}</select>
      ${button('mute',muted?'VolumeX':'Volume2','静音或恢复声音')}
      ${button('fullscreen','Fullscreen','切换全屏')}
    </div></div>
    <div class="chapters"><div><h2>${I('ListVideo',18)}视频章节</h2><span>${clock(q.film.duration)} · 中文配音</span><a href="${movie}" download="${esc(label(q))}.mp4">${I('Download',15)}下载 MP4</a></div>
    <div class="marks">${q.film.chapters.map((ch,i)=>`<button data-act="seek" data-v="${i}"><time>${clock(ch.at)}</time>${esc(ch.title)}</button>`).join('')}</div></div>`
  const movieEl=$('video')
  movieEl.muted=muted
  movieEl.playbackRate=speed
  const control=$('.transport [data-act="play"]')
  const state=()=>{control.innerHTML=I(movieEl.paused?'Play':'Pause',17)}
  movieEl.onplay=movieEl.onpause=state
  $('#speed').onchange=e=>movieEl.playbackRate=speed=Number(e.target.value)
  $('#seek').oninput=e=>movieEl.currentTime=Number(e.target.value)
  movieEl.addEventListener('error',()=>{
    if(!movieEl.dataset.remoteFallback&&!movieEl.src.startsWith(RELEASE_VIDEO_BASE)){
      movieEl.dataset.remoteFallback='1'
      const remoteSrc=RELEASE_VIDEO_BASE+q.id+'.mp4'
      const dl=$('.chapters a[download]')
      if(dl)dl.href=remoteSrc
      movieEl.src=remoteSrc
      movieEl.load()
      return
    }
    message('视频加载失败，请检查网络连接或将 videos 文件夹与网页放在一起')
  })
  const sync=()=>{
    if(!movieEl.isConnected||mode!=='video')return
    const at=movieEl.currentTime
    $('#time').textContent=clock(at)
    $('#seek').value=at
    const i=q.film.chapters.filter(c=>c.at<=at+.002).length-1
    $$('.marks button').forEach((btn,n)=>btn.classList.toggle('playing',n===i))
    const ch=q.film.chapters[i]
    mark(ch&&'line' in ch?ch.line:(q.steps[i-1]?.line??0))
  }
  movieEl.ontimeupdate=sync
  sync()
}
function go(x){
  if(!x)return
  const changed=q!==x
  q=x
  if(changed){step=Math.min(q.steps.length-1,store.steps[q.id]||0);answer=false;codeTab='optimal';acIndex=0}
  opened.add(q.group)
  opened.delete('!'+q.group)
  refresh();store.last=q.id;save()
  if(location.hash!=='#'+q.id)history.pushState(null,'','#'+q.id)
  if(!results().includes(q)){tab='all';filter='all';term='';sidebar();topbar()}
  renderList()
  reveal()
  if(changed)detail()
  $('#main').scrollTop=0
}
function toggleState(which){
  refresh()
  const arr=store[which],i=arr.indexOf(q.id)
  if(i<0)arr.push(q.id)
  else arr.splice(i,1)
  save();actions();renderList()
  message(saved?(which==='done'?(i<0?'已标记掌握':'已取消掌握'):(i<0?'已加入收藏':'已取消收藏')):'当前浏览器无法保存进度')
}
function expand(){
  expanded=!expanded
  document.body.classList.toggle('enlarged',expanded)
  focusArea()
  tabs()
}
function focusArea(){
  for(const el of $$('#bar,#side,.intro,.right,footer,#memo,#deep-panel'))el.inert=expanded
}
function popup(title,html,cls=''){
  const modal=$('#modal')
  modal.className=cls
  modal.innerHTML=`<div class="modal-title"><h2>${title}</h2>${button('close','X','关闭')}</div>${html}`
  modal.showModal()
}
function edit(){
  refresh()
  popup('复习笔记',`<div class="editor"><strong>${esc(label(q))}</strong>
  <textarea autofocus id="note" placeholder="写下自己容易忘的地方，或者下一次想试的解法…" rows="8">${esc(store.notes[q.id]||'')}</textarea>
  <div><small>保存在当前浏览器</small><button class="primary" data-act="save">保存笔记</button></div></div>`)
  $('#note').dataset.id=String(q.id)
  $('#note').focus()
}
function saveNote(){
  const text=$('#note').value.trim()
  const owner=$('#note').dataset.id
  refresh()
  if(text)store.notes[owner]=text
  else delete store.notes[owner]
  save()
  showMemo();renderList()
  if(saved){$('#modal').close();message(text?'笔记已保存':'笔记已清空')}
  else message('保存失败，请复制笔记并检查浏览器设置')
}
function shortcuts(){
  popup('键盘快捷键',`<div class="hotkeys">${[['←　→','上一步 / 下一步'],['Shift　←　→','上一题 / 下一题'],['/','搜索题目'],['R','回到第一步'],['V','切换演示和视频'],['F','放大或还原演示'],['N','写笔记'],['?','查看快捷键'],['Esc','退出放大或关闭弹窗']].map(([keys,text])=>`<div>${text}<span>${keys.split('　').map(k=>'<kbd>'+k+'</kbd>').join('')}</span></div>`).join('')}</div>`)
}
async function copy(){
  const payload=activeCodePayload()
  const code=$('#modal').open&&$('#modal .sourcecode')?
    $$('#modal .line code').map(l=>l.textContent.trimEnd()).join('\n'):payload.code
  try{await navigator.clipboard.writeText(code);message('代码已复制')}
  catch{
    const el=document.createElement('textarea')
    el.value=code
    const host=$('#modal').open?$('#modal'):document.body
    host.append(el);el.select()
    const ok=document.execCommand('copy');el.remove()
    message(ok?'代码已复制':'请选中代码手动复制')
  }
}
function switchMode(next){
  if(mode===next)return
  if($('video'))$('video').pause()
  mode=next;player()
}
function selectTab(next){
  tab=next;filter='all';term=''
  opened=new Set([q.group]);topbar();sidebar()
  const data=results()
  if(data.length&&!data.includes(q))go(data[0])
  reveal()
}
const actionsMap={
  home:()=>{selectTab('all');go(questions[0])},
  tab:selectTab,all:()=>selectTab('all'),
  toggle:v=>{
    const name=groups[+v]
    const k=(term.trim()||tab!=='all'||filter!=='all'?'!':'')+name
    if(opened.has(k))opened.delete(k);else opened.add(k)
    renderList()
  },
  go:v=>go(questions.find(x=>x.id===+v)),
  theme:()=>{refresh();store.dark=!store.dark;save();topbar();draw()},
  star:()=>toggleState('stars'),done:()=>toggleState('done'),
  random:()=>{
    const rest=questions.filter(x=>x!==q),pending=rest.filter(x=>!learned(x))
    const pool=pending.length?pending:rest
    go(pool[Math.floor(Math.random()*pool.length)])
  },
  prev:()=>go(sequence().prev),next:()=>go(sequence().next),
  keys:shortcuts,expand,mode:switchMode,
  codeTab:v=>{codeTab=v;renderCodeCard()},
  acPick:v=>{acIndex=+v;renderCodeCard()},
  deepTab:v=>{deepTab=v;renderDeepPanel()},
  jumpDeep:v=>{
    if(v)deepTab=v
    renderDeepPanel()
    $('#deep-panel')?.scrollIntoView({behavior:'smooth',block:'start'})
  },
  viewMine:()=>{
    codeTab='mine'
    renderCodeCard()
    $('.code-card')?.scrollIntoView({behavior:'smooth',block:'center'})
  },
  play:playPause,
  mute:()=>{muted=!muted;$('video').muted=muted;$('[data-act="mute"]').innerHTML=I(muted?'VolumeX':'Volume2')},
  fullscreen:async()=>{
    try {
      if(document.fullscreenElement)await document.exitFullscreen()
      else await $('.screen').requestFullscreen()
    }catch{expand()}
  },
  answer:()=>{answer=!answer;player()},
  jump:v=>jump(+v),back:()=>jump(step-1),forward:()=>jump(step+1),restart:()=>jump(0),
  seek:v=>{const video=$('video');video.currentTime=q.film.chapters[+v].at+.01;video.play().catch(()=>message('请点击视频播放'))},
  copy,close:()=>$('#modal').close(),note:edit,save:saveNote,
  code:()=>{
    const payload=activeCodePayload()
    const head=payload.isMine?`${I('CodeXml',18)} 我的 AC 代码 · ${esc(payload.langName)}`:`${python} Python 3 · 简洁最优解`
    popup(head,`<div class="sourcecode">${$('.code-card .sourcecode').innerHTML}</div><div class="modal-bottom"><button data-act="copy" class="primary">${I('Copy',16)}复制代码</button></div>`,'large')
    const active=$('#modal .active')
    if(active)$('#modal .sourcecode').scrollTop=Math.max(0,active.offsetTop-180)
  }
}
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-act]')
  if(!el||el.disabled)return
  if(el.tagName==='A'&&(e.metaKey||e.ctrlKey||e.shiftKey))return
  e.preventDefault()
  actionsMap[el.dataset.act](el.dataset.v)
})
$('#modal').addEventListener('click',e=>{
  if(e.target!==$('#modal'))return
  const r=e.target.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close()
})
document.addEventListener('keydown',e=>{
  const key=e.key.toLowerCase()
  if($('#modal').open){
    if((e.metaKey||e.ctrlKey)&&key==='enter'&&$('#note'))saveNote()
    return
  }
  if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return
  if(key===' '&&mode==='video'&&['BODY','VIDEO'].includes(e.target.tagName)){e.preventDefault();playPause();return}
  if(['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName)){
    if(key==='enter'&&e.target.id==='search'&&results().length){
      const x=results()[0]
      e.target.blur();go(x)
    }
    if(key==='escape'){e.target.blur()}
    return
  }
  if(e.target.tagName==='VIDEO'&&['arrowleft','arrowright','f'].includes(key))return
  if(key==='/'&&!expanded){e.preventDefault();$('#search').focus();$('#search').select();return}
  const action=({'?':'keys',f:'expand',n:'note',escape:expanded?'expand':'',r:mode==='step'?'restart':'',
    arrowleft:e.shiftKey?'prev':mode==='step'?'back':'',arrowright:e.shiftKey?'next':mode==='step'?'forward':''})[key]
  if(key==='v'){switchMode(mode==='video'?'step':'video');return}
  if(action){e.preventDefault();actionsMap[action]()}
})
window.addEventListener('hashchange',()=>go(fromHash()||questions[0]))
window.addEventListener('storage',e=>{
  if(e.key!==key&&e.key!==null)return
  const dark=store.dark
  refresh()
  if(dark!==store.dark){topbar();draw()}
  renderList();showMemo();actions()
})
window.addEventListener('resize',()=>{if(mode==='step')mark(q.steps[step].line)})
if(!fromHash())history.replaceState(null,'','#'+q.id)
store.last=q.id;save()
topbar();sidebar();detail();reveal()
if(!saved)message('当前浏览器无法保存进度')
