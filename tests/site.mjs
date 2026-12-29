// node tests/site.mjs  —  在全新 Chrome 上下文中测试可直接双击打开的离线成品。
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {lessons} from '../scripts/data.mjs'

const index = new URL('../index.html', import.meta.url).href
const browser = await chromium.launch({channel: 'chrome', headless: true})
const failures = []
const selector = (name, value) => '[data-act="' + name + '"]' + (value == null ? '' : '[data-v="' + value + '"]')
const active = '.code-card .line.active .ln'
const frame = page => page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))))

async function test(name, fn) {
  const ctx = await browser.newContext({viewport: {width: 1366, height: 768}})
  ctx.setDefaultTimeout(7000)
  const errors = []
  ctx.on('page', p => p.on('pageerror', err => errors.push(err.message)))
  const page = await ctx.newPage()
  const click = (action, value) => page.locator(selector(action, value)).first().click()
  const press = key => page.keyboard.press(key)
  const at = async id => {
    assert.equal(new URL(page.url()).hash, '#' + id)
    const lesson = lessons.find(q => q.id === id)
    assert.equal(await page.locator('h1').innerText(), id + '. ' + lesson.title)
  }
  try {
    await page.goto(index)
    await at(1)
    await fn({ctx, page, click, press, at})
    assert.deepEqual(errors, [], '页面运行错误')
    console.log('✓', name)
  } catch (err) {
    failures.push(name)
    console.error('✗', name, page.url(), ...errors, err)
  } finally {
    await ctx.close()
  }
}

try {
  await test('逐步演示、输出、代码、键盘与放大', async ({page, click, press, at}) => {
    const position = () => page.locator('.steps .here').getAttribute('data-v')
    const output = page.locator('.answer')
    assert(await output.isHidden())
    await click('answer')
    assert.equal(await output.locator('code').textContent(), lessons[0].output)
    const box = await output.boundingBox()
    assert(box.y + box.height <= (await page.locator('#visual').boundingBox()).y + 1, '输出挡住了画布顶端')
    await click('answer')
    await press('ArrowRight')
    assert.equal(await position(), '1')
    await press('ArrowLeft')
    assert.equal(await position(), '0')
    await click('jump', 3)
    assert.equal(await position(), '3')
    await press('r')
    assert.equal(await position(), '0')
    await click('code')
    assert.equal(await page.locator('#modal .line').count(), lessons[0].code.split('\n').length)
    await press('Escape')
    await press('?')
    assert(await page.locator('#modal .hotkeys').isVisible())
    await press('Escape')
    const original = await page.locator('.stage').boundingBox()
    await press('f')
    const enlarged = await page.locator('.stage').boundingBox()
    assert(enlarged.width > original.width * 1.4, '演示没有放大')
    const under = await page.locator(selector('go', 49)).boundingBox()
    assert(under.x + 20 < enlarged.x)
    await page.mouse.click(under.x + 20, under.y + under.height / 2)
    await at(1)
    await press('Escape')
    assert(!(await page.locator('body.enlarged').count()))
  })

  await test('视频真实播放、章节定位、切换模式和切题后的高亮', async ({page, click, press, at}) => {
    const n = lessons[0].steps.length
    const stepLines = await page.locator(active).allTextContents()
    await click('jump', n - 1)
    const lastLines = await page.locator(active).allTextContents()
    await press('r')
    await press('v')
    assert.equal(await page.locator('.marks button').count(), n + 4)
    assert.equal(await page.locator('.chapters a[download]').getAttribute('href'), 'videos/1.mp4')
    const play = async ch => {
      await click('seek', ch)
      await page.waitForFunction(i => {
        const v = document.querySelector('video')
        return !v.paused && !v.seeking && v.readyState >= 2 && v.videoWidth === 1280 &&
          document.querySelector('.marks .playing')?.dataset.v === String(i)
      }, ch)
      const start = await page.locator('video').evaluate(v => v.currentTime)
      await page.waitForFunction(t => {
        const v = document.querySelector('video')
        return v.currentTime > t + .15 && v.getVideoPlaybackQuality().totalVideoFrames > 1
      }, start)
      return start
    }
    const beginning = await play(0)
    const seekBar = page.locator('#seek')
    assert((await seekBar.boundingBox()).width > 200, '视频进度条不可用')
    await click('mute')
    assert(await page.locator('video').evaluate(v => v.muted))
    await page.selectOption('#speed', '1.5')
    assert.equal(await page.locator('video').evaluate(v => v.playbackRate), 1.5)
    await page.click('.picture')
    assert(await page.locator('video').evaluate(v => v.paused))
    await page.click('.transport [data-act="play"]')
    await page.waitForFunction(() => !document.querySelector('video').paused)
    await click('expand')
    const lastStepCh = n + 1
    const later = await play(lastStepCh)
    assert(later > beginning + 5, '点击章节后视频没有跳转')
    assert.deepEqual(await page.locator(active).allTextContents(), lastLines)
    await press('Escape')
    await click('mode', 'step')
    await frame(page) // 等待旧视频被移除时可能排队的 timeupdate 事件
    assert.deepEqual(await page.locator(active).allTextContents(), stepLines)
    assert.equal(await page.locator('video').count(), 0)
    await click('mode', 'video')
    await play(lastStepCh)
    await press('Shift+ArrowRight')
    await at(49)
    await page.waitForFunction(() => document.querySelector('video')?.readyState >= 1)
    await frame(page)
    assert.equal(await page.locator('.marks .playing').getAttribute('data-v'), '0')
    assert.equal(await page.locator('video').evaluate(v => v.currentTime), 0)
    assert.equal(await page.locator(active).count(), 0, '上一个视频覆盖了新题的高亮')
  })

  await test('双标签进度、收藏、笔记、主题和断点恢复', async ({page, ctx, click, press}) => {
    const second = await ctx.newPage()
    await second.goto(index + '#20')
    await click('star')
    await click('done')
    await press('n')
    const text = '先查再存 <b>差值</b>\n注意重复值'
    await page.fill('#note', text)
    await press('Control+Enter')
    await click('theme')
    await second.keyboard.press('ArrowRight')
    await second.reload()
    assert.equal(await second.locator('.steps .here').getAttribute('data-v'), '1')
    assert.equal(await second.locator('#count b').textContent(), '1')
    await page.reload()
    assert.equal(await page.locator('#count b').textContent(), '1')
    assert.equal(await page.locator(selector('star')).getAttribute('aria-pressed'), 'true')
    assert.equal(await page.locator(selector('done')).getAttribute('aria-pressed'), 'true')
    assert.equal(await page.locator('#memo span').textContent(), text)
    assert(await page.locator('html.dark').count())
    await page.selectOption('#filter', 'done')
    assert.deepEqual(await page.locator('.problem').evaluateAll(xs => xs.map(x => x.dataset.v)), ['1'])
    await click('done')
    await page.locator('.empty').waitFor()
    await second.waitForFunction(() => document.querySelector('#count b').textContent === '0')
  })

  await test('搜索、筛选及折叠分组后重新搜索', async ({page, click, press, at}) => {
    const input = page.locator('#search')
    await press('/')
    assert(await input.evaluate(x => x === document.activeElement))
    await input.fill('哈希')
    await click('toggle', 0)
    await input.fill('两数之和')
    assert(await page.locator(selector('go', 1)).isVisible(), '先前折叠的分组遮住了新搜索结果')
    await input.fill('#20')
    assert.deepEqual(await page.locator('.problem').evaluateAll(xs => xs.map(x => x.dataset.v)), ['20'])
    await input.fill('5')
    assert.deepEqual(await page.locator('.problem').evaluateAll(xs => xs.map(x => x.dataset.v)), ['5'])
    await click('go', 5)
    await at(5)
    await input.fill('不存在的题名')
    assert(await page.locator('.empty').isVisible())
    await click('all')
    await page.selectOption('#filter', '2')
    assert.equal(await page.locator('.problem').count(), lessons.filter(q => q.level === 2).length)
  })

  await test('笔记绑定编辑时题号，收藏和笔记翻题保留筛选', async ({page, click, press, at}) => {
    await click('star')
    await press('n')
    await page.fill('#note', '保留原笔记')
    await click('save')
    await click('go', 128)
    await click('star')
    await press('n')
    await page.fill('#note', '只找连续段起点')
    await page.goBack()
    await page.waitForFunction(() => document.querySelector('h1').textContent.startsWith('1. '))
    await click('save')
    assert.equal(await page.locator('#memo span').textContent(), '保留原笔记')
    for (const tab of ['stars','notes']) {
      await click('tab', tab)
      assert.equal(await page.locator('.problem').count(), 2)
      await click('next')
      await at(128)
      assert.equal(await page.locator('.top-tab.selected').getAttribute('data-v'), tab)
      assert.equal(await page.locator('#memo span').textContent(), '只找连续段起点')
      await press('Shift+ArrowLeft')
      await at(1)
      assert.equal(await page.locator('.top-tab.selected').getAttribute('data-v'), tab)
    }
    await page.fill('#search', '连续段起点')
    assert.equal(await page.locator('.problem').count(), 1)
    await click('go', 128)
    await press('n')
    await page.fill('#note', '')
    await click('save')
    assert(!(await page.locator('#memo span').count()))
    await click('tab', 'stars')
    await click('star')
    assert.equal(await page.locator('.problem').count(), 1)
  })

  await test('完整题单逐题核对演示、代码和高亮', async ({page}) => {
    assert.equal(lessons.length, 100)
    await page.emulateMedia({reducedMotion: 'reduce'})
    await page.setViewportSize({width: 1440, height: 900})
    // 批量点击真实目录和步骤按钮，避免重复等待滚动与淡入动画。
    const total = await page.evaluate(qs => {
      const $ = selector => document.querySelector(selector)
      let steps = 0
      for (const q of qs) {
        const fail = reason => { throw Error(q.id + '. ' + q.title + ' ' + reason) }
        if (!$('.problem[data-v="' + q.id + '"]')) {
          const group = [...document.querySelectorAll('.category')].find(el => el.querySelector('span').textContent === q.group)
          group?.click()
        }
        $('.problem[data-v="' + q.id + '"]')?.click()
        if (location.hash !== '#' + q.id) fail('未打开题目')
        const code = [...document.querySelectorAll('.code-card .line code')].map(n => n.textContent.trimEnd()).join('\n')
        if (code !== q.code.trimEnd()) fail('代码不一致')
        if ($('.steps').children.length !== q.steps.length) fail('步骤数量错误')
        q.steps.forEach((s, i) => {
          $('.steps').children[i].click()
          if ($('.step-title h2').textContent !== s.title || $('.walk p').textContent !== s.text) fail('第 ' + (i + 1) + ' 步讲解错误')
          const [lo, hi = lo] = [s.line].flat()
          const lines = [...document.querySelectorAll('.code-card .line.active .ln')].map(el => Number(el.textContent))
          if (lines.length !== hi - lo + 1 || lines[0] !== lo || lines.at(-1) !== hi) fail('第 ' + (i + 1) + ' 步高亮错误')
          if (!$('#visual').getAttribute('aria-label')) fail('图示未载入')
          steps++
        })
      }
      return steps
    }, lessons.map(({id, title, group, code, steps}) => ({id, title, group, code, steps})))
    assert.equal(total, lessons.reduce((n, q) => n + q.steps.length, 0))
    console.log('  已检查', lessons.length, '题', total, '步')
  })

  if (lessons.some(q => q.deep && q.personal)) {
    await test('深度解析、我的 AC 代码切换、曾踩坑筛选与关联题跳转', async ({page, click, at}) => {
      const withMine = lessons.find(q => q.personal?.acSolutions?.length)
      const withFail = lessons.find(q => (q.personal?.stats?.failed || 0) > 0)
      if (withMine) {
        await page.goto(index + '#' + withMine.id)
        await at(withMine.id)
        assert(await page.locator('#deep-panel .deep-card').count() >= 3, '深度解析卡片缺失')
        await click('codeTab', 'mine')
        const mineCode = await page.locator('.code-card .line code').evaluateAll(ns => ns.map(n => n.textContent.trimEnd()).join('\n'))
        assert.equal(mineCode, withMine.personal.acSolutions[0].code.trimEnd(), '我的 AC 代码展示不一致')
        await click('codeTab', 'optimal')
        const optCode = await page.locator('.code-card .line code').evaluateAll(ns => ns.map(n => n.textContent.trimEnd()).join('\n'))
        assert.equal(optCode, withMine.code.trimEnd(), '切回最优解失败')
        await click('deepTab', 'personal')
        assert.equal(await page.locator('#deep-panel .deep-card').count(), 1)
        await click('deepTab', 'all')
        assert(await page.locator('#deep-panel .deep-card').count() >= 3)
        const rel = page.locator('.related-chip').first()
        if (await rel.count()) {
          const targetId = Number(await rel.getAttribute('data-v'))
          await rel.click()
          await at(targetId)
        }
      }
      if (withFail) {
        await page.selectOption('#filter', 'pitfalls')
        const shown = await page.locator('.problem').count()
        assert.equal(shown, lessons.filter(q => (q.personal?.stats?.failed || 0) > 0).length)
      }
    })
  }
} finally {
  await browser.close()
}
assert.deepEqual(failures, [], '浏览器回归测试失败')
