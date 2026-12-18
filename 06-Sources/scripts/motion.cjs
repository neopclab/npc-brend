const {spawn,execFileSync}=require('node:child_process'),{once}=require('node:events')
const A=require('./art.cjs'),score=require('./sound.cjs')
const {fs,sharp,dir,ctx,init,save,stage,glow,gradient,rect,line,text,put,logo,clamp,smooth,ease,imgs,services,tagline,size,layout,hero,serviceBG,serviceFG,snow,mist,iris}=A
const ff=process.env.FFMPEG||'ffmpeg',fps=30,tau=Math.PI*2
const jobs=[
 ['avatar',640,640,5.5],['intro',1920,1080,5.5],['promo-wide',1920,1080,11],['promo-story',1080,1920,11]
]
const base='04-Video/'
function flow(c,phase,loop=false){
 const [w,h]=size(c),t=phase*tau
 stage(c,t)
 c.save()
 c.translate(w*.5,h*.5)
 c.rotate(-.302+.04*Math.sin(t))
 const s=Math.max(w,h)/1800
 c.scale(s,s)
 for(let i=0;i<17;i++){
  let a=(phase+i/17)%1
  let rx=loop?950+200*a:935+450*a,ry=loop?455+480*a:290+450*a
  c.globalAlpha=Math.sin(a*Math.PI)**2
  c.strokeStyle=gradient(c,-1150,0,1150,0,[[0,'#814fffbb'],[.24,'#b1a0ef54'],[.5,'#a986ef09'],[.75,'#916ef556'],[1,'#b79fffc4']])
  c.lineWidth=1.65
  c.beginPath();c.ellipse(0,0,rx,ry,0,0,tau);c.stroke()
 }
 for(let j=0;j<35;j++){
  let u=t*(j%2+1)+j*3.717
  let X=(660+13*j)*Math.cos(u),Y=(loop?590+j*11:330+j*10)*Math.sin(u)
  c.globalAlpha=.5+.39*Math.cos(t*2+j)
  glow(c,X,Y,10,'#955eff68');rect(c,X-1,Y-1,2.5,2.5,'#dacbff')
 }
 c.restore()
}
const layers={}
function shine(c,key,x,y,w,pos){
 const img=imgs[key],h=w*img.height/img.width
 if(pos<=0||pos>=1){put(c,img,x,y,w,h);return}
 const W=key==='mark'?820:1360,H=Math.round(W*img.height/img.width)
 const s=layers[key]??=ctx(W,H)
 s.clearRect(0,0,W,H);put(s,img,0,0,W,H)
 s.globalCompositeOperation='source-atop'
 const mid=(pos*1.74-.42)*W
 rect(s,0,0,W,H,gradient(s,mid-W*.26,0,mid+W*.26,W*.17,[[0,'#ffffff00'],[.32,'#e6ebff4d'],[.51,'#ffffffef'],[.67,'#d7dfff61'],[1,'#ffffff00']]))
 s.globalCompositeOperation='source-over'
 put(c,s.canvas,x,y,w,h)
}
function litMark(c,cx,cy,w,pass,pulse){
 const H=w*.664
 c.save();c.translate(cx,cy)
 glow(c,0,0,w*.61,'#7543ff48')
 shine(c,'mark',-w/2,-H/2,w,pass)
 if(pulse>0&&pulse<1){
  // Follow the front half of the orbit in its own coordinate system.
  c.rotate(-16*Math.PI/180)
  const angle=Math.PI*(1-pulse)
  const ox=.457*w*Math.cos(angle),oy=.161*w*Math.sin(angle)
  c.globalAlpha=Math.sin(pulse*Math.PI)
  c.globalCompositeOperation='lighter'
  glow(c,ox,oy,w*.134,'#7235feb8')
  glow(c,ox,oy,w*.041,'#fcfaffce')
  c.translate(ox,oy);c.rotate(Math.atan2(-.161*Math.cos(angle),.457*Math.sin(angle)))
  c.scale(1,.089);glow(c,0,0,w*.195,'#dfdaffdd')
 }
 c.restore()
}
function ident(c,t,d,loop=false,promo=false){
 const [w,h]=size(c),vert=h>w,ph=t/d
 flow(c,ph,loop)
 if(loop){
  litMark(c,w*.5,h*.498,w*(.812-.013*Math.cos(tau*ph)),(t-.8)/2.65,(t-.2)/3)
  return
 }
 if(vert){
  const a=ease(t/.77),k=ease((t-.32)/.66)
  c.save();c.globalAlpha=a
  litMark(c,w*.5,h*(.35-.022*a),w*(.47+.06*a),(t-.25)/1.65,(t-.13)/1.72);c.restore()
  c.save();c.globalAlpha=k
  shine(c,'wordmark',w*.148,h*(.514+.032*(1-k)),w*.704,(t-.96)/1.46);c.restore()
  c.save();c.globalAlpha=ease((t-.81)/.55);text(c,tagline,w*.5,h*.66,'Body',w*.052,snow,.025,'center');c.restore()
  return
 }
 const mid=promo?.462:.5, a=ease(t/.75), b=smooth((t-(promo?.26:.57))/(promo?.72:.93))
 c.save();c.globalAlpha=a
 litMark(c,w*(.5-.247*b),mid*h,w*(.293-.108*b)*(.82+.18*a),(t-.04)/1.78,(t-.08)/2.06);c.restore()
 const v=ease((t-(promo?.63:1.02))/.89)
 c.save();c.beginPath();c.rect(w*(.36+.31*(1-b)),0,w*v*.49,h);c.clip();c.globalAlpha=v
 shine(c,'wordmark',w*(.361+.093*(1-v)),h*mid-w*.0579,w*.478,(t-(promo?1.14:1.62))/1.59);c.restore()
 if(promo){
  c.save();const k=ease((t-.99)/.65);c.globalAlpha=k
  text(c,tagline,w*.5,h*(.695+.025*(1-k)),'Body',w*.029,snow,.04,'center');c.restore()
 }
}
function slant(c,f,draw){
 const [w,h]=size(c),x=f*(w+.29*h+.16*w)-.08*w
 c.save();c.beginPath();c.moveTo(0,0);c.lineTo(x,0);c.lineTo(x-.27*h,h);c.lineTo(0,h);c.closePath();c.clip();draw();c.restore()
 c.save();c.transform(1,0,-.27,1,x,0)
 rect(c,-w*.068,0,w*.068,h,gradient(c,-w*.068,0,0,0,[[0,'#8551ff00'],[.9,'#a575ffcb'],[1,'#faf2ff']]))
 rect(c,0,0,.049*w,h,iris);rect(c,.062*w,0,.012*w,h,mist);c.restore()
}
function sequence(c,still,t){
 const [w,h]=size(c),s=Math.min(3,Math.floor(t/2.5)),tt=t-s*2.5
 function scene(n,u){
  if(n===3){ident(c,u+.18,3.7,false,true);return}
  put(c,still[n].canvas,0,0,w,h)
  serviceFG(c,services[n],'title',(u+(n===0?.18:0))/.73)
  const {square,x}=layout(w,h)
  const len=w*(square?.19:.086),y=h*(square?.821:.84)
  for(let i=0;i<3;i++){
   rect(c,x+(len+w*.009)*i,y,len,w*.003,'#e0cdf43c')
   rect(c,x+(len+w*.009)*i,y,len*clamp(n-i+u/2.5),w*.003,i<n?iris:snow)
  }
 }
 if(s&&tt<.365){scene(s-1,tt+2.5);slant(c,smooth(tt/.365),()=>scene(s,tt))}
 else scene(s,tt)
}
async function make([key,w,h,d],sample){
 const loop=key==='avatar',promo=key.startsWith('promo'),c=ctx(w,h)
 const bg=promo?services.map(s=>{const b=ctx(w,h);serviceBG(b,s);return b}):[]
 const draw=t=>promo?sequence(c,bg,t):ident(c,t,d,loop)
 if(sample){
  const times=promo?[1.5,2.68,4,6.5,9.5]:loop?[0,1.45,2.8]:[.58,1.04,2.25,4.3]
  for(let i=0;i<times.length;i++){draw(times[i]);await A.sharp(c.canvas.toBuffer('image/png')).resize({width:480,height:410,fit:'inside'}).jpeg({quality:93}).toFile(`.work/${key}${i}.jpg`)}
  return
 }
 const file=base+key+'/'+key
 dir(file)
 draw(promo?1.2:loop?0:4.4);await save(c,file+'.jpg')
 if(promo){hero(c,tagline);await save(c,file+'-cover.jpg')}
 const args=['-y','-v','error','-f','rawvideo','-pixel_format','rgba','-video_size',w+'x'+h,'-framerate',''+fps,'-i','pipe:0']
 if(!loop){
  const music=score(promo?'promo':'intro',d,!promo)
  args.push('-f','f32le','-ar','48000','-ac','2','-i',music,'-c:a','aac','-b:a','192k')
 }
 args.push('-c:v','libx264','-crf',loop?'18':'17','-threads','5','-preset','veryfast','-pix_fmt','yuv420p','-g','30','-vf','scale=out_color_matrix=bt709','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart',file+'.mp4')
 const proc=spawn(ff,args,{windowsHide:true,stdio:['pipe','ignore','inherit']})
 const done=once(proc,'close')
 for(let f=0;f<d*fps;f++){
  draw(f/fps)
  const bytes=c.getImageData(0,0,w,h).data
  if(!proc.stdin.write(bytes))await once(proc.stdin,'drain')
 }
 proc.stdin.end()
 const [code]=await done
 if(code!==0)throw Error(key+' encode failed')
 console.log(key,'encoded')
}
async function main(){
 await init()
 for(const job of jobs)if(!process.env.CLIP||process.env.CLIP===job[0])await make(job,process.argv.includes('--sample'))
}
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1})
module.exports=jobs
