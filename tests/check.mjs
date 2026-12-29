// Check content contracts, deepened fields, filmed chapters and real Python examples.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {existsSync,readFileSync,statSync} from 'node:fs'
import {lessons} from '../scripts/data.mjs'
import catalog from '../lessons/catalog.mjs'
import {studioStamp,ACT_TITLES} from '../scripts/studio/render-film.mjs'
const skipVideo=process.argv.includes('--content-only')
const requireDeep=process.argv.includes('--deep')
assert.equal(lessons.length,100)
assert.equal(new Set(lessons.map(q=>q.group)).size,17)
assert.deepEqual(lessons.map(q=>q.id),catalog.map(q=>q.id))
const hasLocalMp4=lessons.some(q=>existsSync('videos/'+q.id+'.mp4'))
let views=0,steps=0,deepCount=0,personalCount=0
for(const q of lessons){
  const title=q.id+' '+q.title
  assert.match(q.slug,/^[\w-]+$/)
  for(const name of ['task','input','output','method','idea','time','space','pitfall','code']){
    assert.ok(q[name]?.trim(),title+' 缺失 '+name)
  }
  assert.ok(q.steps.length>=4,title)
  const code=q.code.split('\n')
  for(const s of q.steps){
    assert.ok(s.title&&s.text&&s.views.length,title)
    const [lo,hi=lo]=[s.line].flat()
    assert.ok(lo>=1&&hi<=code.length&&lo<=hi&&code[lo-1].trim(),title+' 行号 '+s.line)
    for(const v of s.views){
      const n=v.values.flat().length
      assert.ok(['row','grid','list','tree'].includes(v.type))
      if(v.type==='grid')assert.ok(v.values.every(a=>a.length===v.values[0].length))
      for(const k of [...v.focus,...v.done,...Object.keys(v.pointers).map(Number)]){
        assert.ok(Number.isInteger(k)&&k>=0&&k<n,title+' '+s.title+' '+v.label+' '+k)
      }
      views++
    }
    steps++
  }
  if(q.deep){
    assert.ok(q.deep.evolution?.length>=3,title+' deep.evolution 不足')
    assert.ok(q.deep.invariant?.trim(),title+' deep.invariant 缺失')
    assert.ok(q.deep.complexityDetail?.trim(),title+' deep.complexityDetail 缺失')
    assert.ok(q.deep.approaches?.length>=2,title+' deep.approaches 不足')
    assert.ok(q.deep.edgeCases?.length>=2,title+' deep.edgeCases 不足')
    assert.ok(q.deep.takeaway?.trim(),title+' deep.takeaway 缺失')
    deepCount++
  }else if(requireDeep){
    assert.fail(title+' 缺失 deep 深度内容')
  }
  if(q.personal){
    assert.ok(q.personal.stats&&typeof q.personal.stats.total==='number',title+' personal.stats 缺失')
    assert.ok(q.personal.comparison?.recommendation,title+' personal.comparison 缺失')
    personalCount++
  }else if(requireDeep){
    assert.fail(title+' 缺失 personal 个人复盘')
  }
  if(!skipVideo){
    const stem='videos/'+q.id
    const info=JSON.parse(readFileSync(stem+'.json','utf8'))
    assert.equal(info.source,studioStamp(q),title+' 需要重新生成视频')
    assert.deepEqual(info.chapters.map(x=>x.title),[ACT_TITLES[0],ACT_TITLES[1],...q.steps.map(s=>s.title),ACT_TITLES[3],ACT_TITLES[4]])
    if(hasLocalMp4)assert.ok(statSync(stem+'.mp4').size>100000,title)
    assert.equal(readFileSync(stem+'.webp').toString('ascii',8,12),'WEBP')
  }
}
console.log(`题单与图示通过：${lessons.length} 题，${steps} 步，${views} 张图，深度解析 ${deepCount} 题，个人复盘 ${personalCount} 题${skipVideo?'（跳过视频检查）':''}`)
for(const name of ['arrays','trees','dp'])execFileSync('python3',['-B','tests/'+name+'.py'],{stdio:'inherit'})
