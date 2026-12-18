const {spawnSync}=require('node:child_process'),fs=require('node:fs')
const {base,ff,filters,spec}=require('./grade.cjs')
const p=base+'hero-'
const scenes=[['braid',9.1,78,.49,.56,1.11],['bench',36.8,50,.5,.7,1.19],['lens',7.8,42,.5,.72,1.01],['meter',1.5,52,.47,.38,1.01],['iron',3.87,51,.5,.56],['cold',4.7,34,.3,.51],['pc',5.2,53,.78,.43,1.05]]
function run(args){
 const r=spawnSync(ff,['-nostdin','-loglevel','error','-y',...args],{windowsHide:true,stdio:'inherit'})
 if(r.status!==0)throw Error('FFmpeg '+r.status)
}
function hero(){
 const color=['-an','-pix_fmt','yuv420p','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709']
 const files=[]
 for(const [id,ss,n,x,y,z] of scenes){
  const name=p+id+'.mp4'
  const vf=`settb=1/24,setpts=N,${filters(id,1920,1080,x,y,z)},fps=24`
  run(['-ss',String(ss),'-i',spec(id)[0],'-filter_threads','5','-vf',vf,'-frames:v',String(n),...color,...(process.env.CPU?['-c:v','libx264','-crf','12','-preset','veryfast']:['-c:v','h264_nvenc','-preset','p4','-cq','12','-b:v','0']),'-g','24',name])
  files.push(name.slice(base.length))
 }
 fs.writeFileSync(p+'list.txt',files.map(f=>`file '${f}'`).join('\n')+'\n')
 // Roll by 39 frames so the loop boundary falls inside one continuous macro take.
 const outputs=[['bench',1440,972,21,2400],['bench-mobile',768,518,22,1080],['bench-wide',1920,1080,18,6400]]
 for(let [tag,w,h,q,rate] of outputs){
  const dest=`04-Video/${tag}/${tag}`
  fs.mkdirSync('04-Video/'+tag,{recursive:true})
  run(['-stream_loop','1','-f','concat','-safe','0','-i',p+'list.txt','-filter_threads','6','-vf',`trim=start_frame=39:end_frame=399,settb=1/24,setpts=N,crop=trunc(ih*${w}/${h}/2)*2:ih,scale=${w}:${h}:flags=lanczos,setsar=1`,'-frames:v','360','-r','24',...color,'-c:v','libx264','-threads','7','-preset','fast','-crf',String(q),'-maxrate',rate+'k','-bufsize',rate*2+'k','-movflags','+faststart','-g','48',dest+'.mp4'])
  run(['-i',dest+'.mp4','-frames:v','1','-q:v','2',dest+'.jpg'])
  if(tag!=='bench-wide')run(['-i',dest+'.mp4','-frames:v','1','-c:v','libwebp','-quality','86',dest+'.webp'])
  console.log(dest,fs.statSync(dest+'.mp4').size)
 }
}
if(require.main===module)hero()
module.exports=scenes
