const {execFileSync}=require('node:child_process')
const assert=require('node:assert/strict'),fs=require('node:fs'),sharp=require('sharp'),crypto=require('node:crypto')
const jobs=require('./motion.cjs'),{list}=require('../../05-Guide/catalog.json'),ff=process.env.FFMPEG||'ffmpeg'
const report={images:0,svg:0,mp4:[],sha256:{}}
const films=require('../films/library.cjs').jobs.filter(([k])=>fs.existsSync('04-Video/'+k+'/'+k+'.mp4'))
async function main(){
 assert.equal(new Set(list.map(a=>a.path)).size,list.length)
 for(const a of list){
  const buf=fs.readFileSync(a.path)
  report.sha256[a.path]=crypto.createHash('sha256').update(buf).digest('hex')
  if(a.video)continue
  const image=sharp(buf),m=await image.metadata()
  if(a.path.startsWith('01-Logos')){
   assert(m.hasAlpha,a.path)
   if(m.format==='svg'){report.svg++;assert(!buf.toString().includes('<text'))}
   const channel=(await image.resize(320).ensureAlpha().stats()).channels[3]
   assert(channel.min===0&&channel.max===255)
  }
  const result=await image.resize(80).raw().toBuffer()
  assert(result.length>200)
  if(a.path.includes('GitHub/social-'))assert(m.width===1280&&m.height===640&&buf.length<1e6)
  if(a.path.includes('YouTube/channel'))assert(m.width===2560&&m.height===1440&&buf.length<6e6)
  if(a.path.includes('YouTube/thumbnail-'))assert(m.width===3840&&m.height===2160)
  if(a.path.includes('Telegram/story'))assert(m.width===1080&&m.height===1920&&buf.length<10e6)
  report.images++
 }
 for(const [key,w,h,d] of [...jobs,...films]){
  const edition=films.some(j=>j[0]===key)
  const name='04-Video/'+key+'/'+key+'.mp4',data=fs.readFileSync(name)
  assert(data.indexOf('moov')>0&&data.indexOf('moov')<data.indexOf('mdat'))
  const opts={windowsHide:true,encoding:'utf8',stdio:['ignore','pipe','pipe']}
  const meta=execFileSync(ff,['-nostdin','-v','error','-xerror','-i',name,'-map','0','-c','copy','-f','framemd5','-'],opts)
  const audio=meta.includes('#media_type 1: audio')
  assert.equal(audio,key!=='avatar'&&!key.startsWith('bench'))
  assert(meta.includes('h264')&&meta.includes(w+'x'+h)&&(!audio||meta.includes('aac')))
  const frames=meta.split('\n').filter(l=>l.startsWith('0,')).length
  assert.equal(frames,(edition?24:30)*d)
  if(edition){
   const stem=name.slice(0,-4)
   for(const ext of ['.mp4','.jpg',...(key.startsWith('short')?['-cover.jpg']:[]),...(audio?['.srt','.json']:key==='bench-wide'?[]:['.webp'])]){
    const file=stem+ext,bytes=fs.readFileSync(file)
    report.sha256[file]=crypto.createHash('sha256').update(bytes).digest('hex')
    if(/jpg|webp/.test(ext)){const {width,height}=await sharp(bytes).metadata();assert.deepEqual([width,height],[w,h]);report.images++}
   }
   if(audio){
    const caps=JSON.parse(fs.readFileSync(stem+'.json','utf8'))
    assert.equal(caps.at(-1).endMs,d*1000)
    caps.forEach((c,i)=>{assert(c.endMs>c.startMs&&c.text);assert.equal(c.startMs,caps[i-1]?.endMs||0)})
    assert.equal(fs.readFileSync(stem+'.srt','utf8').split(' --> ').length,caps.length+1)
   }
   if(key.startsWith('short'))assert(d>=50&&w*16===h*9)
  }
  execFileSync(ff,['-nostdin','-v','error','-xerror','-i',name,'-map','0','-f','null','-'],opts)
  report.mp4.push({key,w,h,seconds:d,frames,audio})
 }
 console.log(report.images,'images including',report.svg,'vectors',report.mp4)
 fs.writeFileSync('05-Guide/checks.json',JSON.stringify(report,null,2))
}
main().catch(e=>{console.error(e);process.exitCode=1})
