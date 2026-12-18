const fs=require('node:fs'),sharp=require('sharp')
const {execFileSync}=require('node:child_process')
const {base,ff}=require('./grade.cjs'),{run,name}=require('./cut.cjs'),edits=require('./timeline.json')
const {num}=require('./titles.cjs')
const stamp=ms=>new Date(ms).toISOString().slice(11,23).replace('.',',')
function transcript(v,dest){
 const cues=[]
 let ms=0
 for(const [title,body,,frames] of v.tracks){
  const end=ms+Math.round(frames/24*1000)
  const txt=title.replaceAll('|',' ')
  const lines=[]
  for(const word of body.split(' ')){
   if(!lines.length||lines.at(-1).length+word.length>=40)lines.push(word)
   else lines[lines.length-1]+=' '+word
  }
  const parts=lines.length<=2?[txt,lines.join('\n')]:[txt+'\n'+lines.shift(),lines.join('\n')]
  const mid=ms+Math.round((end-ms)*Math.min(.60,Math.max(.32,parts[0].length/parts.join(' ').length)))
  for(const [i,text] of parts.entries())cues.push({text,startMs:i?mid:ms,endMs:i?end:mid,timestampMs:null,confidence:null,pageBreakAfter:true})
  ms=end
 }
 fs.writeFileSync(dest+'.srt',cues.map((x,i)=>`${i+1}\n${stamp(x.startMs)} --> ${stamp(x.endMs)}\n${x.text}\n`).join('\n'))
 fs.writeFileSync(dest+'.json',JSON.stringify(cues,null,2)+'\n')
}
async function join(id,v){
 let files=[]
 for(const [i,[,,takes,d]] of v.tracks.entries())for(const j of takes.keys()){
  const f=name(id,i,j)
  const meta=execFileSync(ff,['-nostdin','-v','error','-i',f,'-map','0:v','-c','copy','-f','framemd5','-'],{windowsHide:true,encoding:'utf8'})
  const n=meta.split('\n').filter(l=>l.startsWith('0,')).length
  if(n!==d/takes.length)throw Error('Check source length '+f+' '+n+'/'+d/takes.length)
  files.push("file '"+f.slice(base.length)+"'")
 }
 const dest='04-Video/'+id+'/'+id
 fs.mkdirSync('04-Video/'+id,{recursive:true})
 fs.writeFileSync(base+id+'.txt',files.join('\n')+'\n')
 await run(['-f','concat','-safe','0','-i',base+id+'.txt','-f','f32le','-ar','48000','-ac','2','-i',base+id+'.f32','-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','192k','-movflags','+faststart','-t',String(v.seconds),'-metadata','title='+v.name+' · NeoPC',dest+'.mp4'])
 await run(['-ss','0.88','-i',dest+'.mp4','-frames:v','1','-q:v','2',dest+'.jpg'])
 const img={'short-cooling':'dust','short-water':'water'}[id]
 if(img){
  await sharp('06-Sources/films/'+img+'.png').resize(1080,1920).composite([0,1,2].map(k=>({input:base+id+'-00-'+k+'.png'}))).jpeg({quality:94,chromaSubsampling:'4:4:4'}).toFile(dest+'-cover.jpg')
 }else if(id.startsWith('short'))await run(['-ss','2.58','-i',dest+'.mp4','-frames:v','1','-q:v','2',dest+'-cover.jpg'])
 transcript(v,dest)
 console.log(id,files.length,'takes,',fs.statSync(dest+'.mp4').size,'bytes')
}
;(async()=>{
 for(let [id,v] of Object.entries(edits))if(process.argv.length<=2||process.argv.includes(id))await join(id,v)
})().catch(e=>{console.error(e);process.exitCode=1})
