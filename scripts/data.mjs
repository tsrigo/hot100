import catalog from '../lessons/catalog.mjs'
import { existsSync, readdirSync } from 'node:fs'

const lessonDir = new URL('../lessons/', import.meta.url)
const batchFiles = readdirSync(lessonDir).filter(name => /^b\d\d\.mjs$/.test(name)).sort()
const personalFiles = readdirSync(lessonDir).filter(name => /^p\d\d\.mjs$/.test(name)).sort()

const byId = new Map()
for (const name of ['arrays.mjs', 'trees.mjs', 'dp.mjs']) {
  const url = new URL(name, lessonDir)
  if (!existsSync(url)) continue
  for (const item of (await import(url)).default) {
    if (byId.has(item.id)) throw Error('基础题号重复 ' + item.id)
    byId.set(item.id, item)
  }
}

const batchSeen = new Set()
for (const name of batchFiles) {
  const url = new URL(name, lessonDir)
  for (const item of (await import(url)).default) {
    if (batchSeen.has(item.id)) throw Error('深化批次题号重复 ' + item.id)
    batchSeen.add(item.id)
    byId.set(item.id, item)
  }
}

const personalSeen = new Set()
for (const name of personalFiles) {
  const url = new URL(name, lessonDir)
  for (const item of (await import(url)).default) {
    if (personalSeen.has(item.id)) throw Error('个人复盘题号重复 ' + item.id)
    personalSeen.add(item.id)
    const base = byId.get(item.id)
    if (!base) throw Error('个人复盘找不到对应题号 ' + item.id)
    byId.set(item.id, {
      ...base,
      ...(item.pitfall ? { pitfall: item.pitfall } : {}),
      ...(item.videoOutro ? { videoOutro: item.videoOutro } : {}),
      ...(item.filmScript ? { filmScript: item.filmScript } : {}),
      personal: item.personal,
    })
  }
}

const catalogIds = new Set(catalog.map(c => c.id))
for (const id of byId.keys()) {
  if (!catalogIds.has(id)) throw Error('题号超出题单 ' + id)
}

export const lessons = catalog.filter(c => byId.has(c.id)).map(c => ({ ...c, ...byId.get(c.id) }))
export function choose(ids) {
  if (!ids.length) return lessons
  return ids.map(id => {
    const found = lessons.find(q => q.id === Number(id))
    if (!found) throw Error('无此题号 ' + id)
    return found
  })
}
