import {build} from 'esbuild'
import {readFileSync,writeFileSync,existsSync,renameSync} from 'node:fs'
import {lessons} from './data.mjs'
const partial=process.argv.includes('--preview')
if(!partial&&lessons.length!==100)throw Error('题单不完整')
const hasLocalMp4=lessons.some(q=>existsSync('videos/'+q.id+'.mp4'))
for(const q of lessons){
  const path='videos/'+q.id+'.json'
  if(!partial&&(!existsSync(path)||!existsSync('videos/'+q.id+'.webp')||(hasLocalMp4&&!existsSync('videos/'+q.id+'.mp4'))))throw Error('需先生成视频 '+q.id)
  if(existsSync(path))q.film=JSON.parse(readFileSync(path))
}
const result=await build({entryPoints:['src/main.mjs'],write:false,bundle:true,minify:true,format:'iife',target:'es2021',define:{__LESSONS__:JSON.stringify(lessons)}})
const js=result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')
const css=readFileSync('src/style.css','utf8')
const license=readFileSync('node_modules/lucide/LICENSE','utf8')
const out=`<!DOCTYPE html>
<!-- Lucide Icons
${license}
-->
<html lang="zh-CN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>AlgoStep · LeetCode 热题 100</title>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='32' height='32'%3E%3Crect width='32' height='32' rx='8' fill='%233860ed'/%3E%3Cpath d='M5 12L16 6L27 12L16 18Z M5 18L16 24L27 18' fill='none' stroke='white' stroke-width='2.5'/%3E%3C/svg%3E">
<style>${css}</style></head><body>
<header id="bar"></header><aside id="side"></aside><main id="main"></main><dialog id="modal"></dialog>
<div id="toast" role="status"></div><script>${js}</script></body></html>`
writeFileSync('index.html.new',out)
renameSync('index.html.new','index.html')
console.log('已打包',lessons.length,'题，',lessons.filter(q=>q.film).length,'部影片')
