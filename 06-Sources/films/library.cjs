const fs=require('node:fs'),edits=require('./timeline.json')
const site=[['bench',1440,972,15],['bench-mobile',768,518,15],['bench-wide',1920,1080,15]]
const films=Object.entries(edits).map(([k,v])=>k.startsWith('short')?[k,1080,1920,v.seconds]:[k,1920,1080,v.seconds])
const jobs=[...site,...films]
function item([k,w,h,d]){
 const path='04-Video/'+k+'/'+k
 const isShort=k.startsWith('short'),name=edits[k].name
 return `<article>
 <video preload="none" playsinline controls aria-label="${name}" width="${w}" height="${h}" poster="${path}${isShort?'-cover':''}.jpg" src="${path}.mp4"></video>
 <div class="stats">${String(d).replace('.',',')} с &nbsp; / &nbsp; ${w} × ${h}</div>
 <h3>${name}</h3>
 <div class="links"><a href="${path}.mp4" download>Видео ↓</a><a href="${path}${isShort?'-cover':''}.jpg" download>Обложка</a><a href="${path}.srt" download>SRT</a></div>
 </article>`
}
function render(edition='All'){
 const show=vol=>edition==='All'||edition===vol
 return fs.readFileSync(__dirname+'/cinema.html','utf8')
 .replace(/<!-- (\w+) -->([\s\S]*?)<!-- end -->/g,(_,key,section)=>show(key)?section:'')
 .replace(/<!--CUT-->[^\n]*/g,row=>edition==='All'?row.slice(10):'')
 .replace('@@SHORTS@@',films.filter(j=>j[1]===1080).map(item).join('\n'))
 .replace('@@WIDE@@',films.filter(j=>j[1]===1920).map(item).join('\n'))
}
async function build(){
 fs.writeFileSync('cinema.html',render())
 const sharp=require('sharp')
 const rows=await Promise.all(films.filter(j=>j[1]===1080).map(async ([id],i)=>({
  left:i*382,top:0,input:await sharp('04-Video/'+id+'/'+id+'-cover.jpg').resize(369,656).png().toBuffer()
 })))
 await sharp({create:{width:1133,height:656,channels:3,background:'#070612'}}).composite(rows).jpeg({quality:94}).toFile('05-Guide/shorts.jpg')
}
if(require.main===module)build().catch(e=>{console.error(e);process.exitCode=1})
module.exports={jobs,render}
