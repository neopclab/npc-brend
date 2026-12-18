const {spawn}=require('node:child_process')
const fs=require('node:fs'),A=require('../scripts/art.cjs')
const {base,ff,filters,spec}=require('./grade.cjs')
const {overlays,num}=require('./titles.cjs')
const edits=require('./timeline.json')
const stills={wet:'water',dust:'dust'}
function run(args){
 return new Promise((ok,fail)=>{
  const p=spawn(ff,['-nostdin','-v','error','-xerror','-y',...args],{windowsHide:true,stdio:['ignore','ignore','inherit']})
  p.on('error',fail);p.on('close',s=>s?fail(Error('FFmpeg '+s+' '+args.at(-1))):ok())
 })
}
const name=(id,i,j)=>base+id+'-'+num(i)+'-cut'+j+'.mp4'
async function shot(id,i,j,src,start,stem){
 const v=edits[id],tall=id.startsWith('short'),[w,h]=tall?[1080,1920]:[1920,1080]
 const [key,ss,x,y,z]=src, [,,takes,frames]=v.tracks[i],n=frames/takes.length
 const file=name(id,i,j)
 const input=stills[key]?['-framerate','24','-i','06-Sources/films/'+stills[key]+'.png']:['-ss',String(ss),'-threads','3','-i',spec(key)[0]]
 const grade=stills[key]?`scale=${w}:${h}:out_color_matrix=bt709,setsar=1,format=yuv420p,loop=-1:1:0,setpts=N/(24*TB)`:filters(key,w,h,x,y,z)
 const layers=[0,1,2].flatMap(k=>['-framerate','24','-i',stem+'-'+k+'.png'])
 const g=[`[0:v]settb=1/24,setpts=N,fps=24,${grade},tpad=stop_mode=clone:stop_duration=0.25[plate]`,
  '[plate][1:v]overlay=0:0[bed]']
 // The two shots in a scene share one continuous title cue.
 if(!j){
  g.push('[2:v]format=yuva420p,loop=-1:1:0,setpts=N/(24*TB),fade=in:st=0:d=0.17:alpha=1[head]')
  g.push('[3:v]format=yuva420p,loop=-1:1:0,setpts=N/(24*TB),fade=in:st=0.083:d=0.208:alpha=1[copy]')
  g.push("[bed][head]overlay=0:'42*pow(max(0,1-t/0.42),4)'[words]","[words][copy]overlay=0:'32*pow(max(0,1-max(0,t-0.08)/0.44),4)'[title]")
 }else g.push('[bed][2:v]overlay=0:0[words]','[words][3:v]overlay=0:0[title]')
 if(i===v.tracks.length-1)g.push('[title]null[done]')
 else {
  const dx=tall?82+i*70:108,y0=tall?1533:1016,bw=tall?60:1704,bh=tall?6:4
  const p=tall?`(n+${j*n})/${frames}`:`(n+${start+j*n})/${v.seconds*24-90}`
  g.push('[title]split=2[pic][detail]',`color=c=0xb09aff:s=${bw}x${bh}:r=24[bar]`,`[detail]crop=${bw}:${bh}:${dx}:${y0}[cut]`)
  g.push(`[cut][bar]overlay='-W+W*${p}':0[line]`,`[pic][line]overlay=${dx}:${y0}[done]`)
 }
 const rate=tall?5200:8200
 const enc=process.env.CPU?['libx264','-crf','17','-preset','veryfast','-threads','5']:['h264_nvenc','-preset','p4','-rc','vbr','-cq','17','-b:v','0']
 await run([...input,...layers,'-filter_complex_threads','4','-filter_complex',g.join(';'),'-map','[done]','-frames:v',String(n),'-r','24','-an','-c:v',...enc,'-maxrate',rate+'k','-bufsize',rate*1.6+'k','-bf','0','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-g','48',file])
 console.log('OK',file)
}
async function cut(){
 await A.init()
 const tasks=[]
 const ids=process.argv.slice(2)
 for(const [id,v] of Object.entries(edits)){
  let time=0
  v.tracks.forEach(([,,takes,n],i)=>{
   const start=time;time+=n
   if(ids.length&&!ids.includes(id)&&!ids.includes(id+'/'+i))return
   let stem
   takes.forEach((s,j)=>tasks.push(()=>shot(id,i,j,s,start,stem||=overlays(id,v,i))))
  })
  if(time!==v.seconds*24)throw Error(id)
 }
 async function worker(){while(tasks.length)await tasks.shift()()}
 await Promise.all(Array.from({length:Number(process.env.JOBS||2)},worker))
}
if(require.main===module)cut().catch(e=>{console.error(e);process.exitCode=1})
module.exports={run,name}
