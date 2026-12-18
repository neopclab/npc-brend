const {createCanvas,loadImage,GlobalFonts,Path2D}=require('@napi-rs/canvas')
const sharp=require('sharp'),fs=require('node:fs'),path=require('node:path')
const {ink,snow,mist,iris,type}=require('./logo.cjs')
const {services,tagline}=require('../copy.json')
const imgs={}
const clamp=t=>Math.min(1,Math.max(0,t)),smooth=t=>(t=clamp(t),t*t*(3-2*t)),ease=t=>1-(1-clamp(t))**4
const ctx=(w,h)=>{let c=createCanvas(w,h).getContext('2d');c.imageSmoothingQuality='high';return c}
const size=(c)=>[c.canvas.width,c.canvas.height]
const dir=file=>fs.mkdirSync(path.dirname(file),{recursive:true})
const rect=(c,x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
const line=(c,x,y,X,Y,color,width=1)=>{c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
const gradient=(c,x,y,X,Y,stops)=>{const g=c.createLinearGradient(x,y,X,Y);for(let [p,v] of stops)g.addColorStop(p,v);return g}
function glow(c,x,y,r,color){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');rect(c,x-r,y-r,2*r,2*r,g)}
const put=(c,img,x,y,w,h=w*img.height/img.width)=>c.drawImage(img,x,y,w,h)
const logo=(c,key,x,y,w)=>put(c,imgs[key],x,y,w)
function font(c,f,s,sp=0){c.font=`${s}px "${f}"`;c.letterSpacing=(s*sp)+'px';c.textBaseline='alphabetic'}
function fit(c,f,s,text,max,sp=0){font(c,f,s,sp);return s*Math.min(1,max/c.measureText(text).width)}
function text(c,t,x,y,f,s,col=snow,sp=0,align='left'){font(c,f,s,sp);c.fillStyle=col;c.textAlign=align;c.fillText(t,x,y);c.textAlign='left'}
function slashes(c,x,y,h,paint=iris){
 c.save();c.translate(x,y);c.transform(1,0,-.268,1,0,0)
 for(let i=0;i<3;i++)rect(c,h*.59*i,-h,h*.34,h,Array.isArray(paint)?paint[i]:paint)
 c.restore()
}
function cap(c,t,x,y,s){
 slashes(c,x,y,s*.79,['#653BEB',iris,mist]);text(c,t.toUpperCase(),x+s*2.08,y,'Strong',s,snow,.115)
}
function stage(c,t=0){
 const [w,h]=size(c);rect(c,0,0,w,h,'#070612')
 glow(c,w*(.48+Math.cos(t)*.08),h*.43,w*.60,'#4b2b9c66')
 glow(c,w*.14,h*1.12,w*.58,'#5630c958')
 glow(c,w*.98,-h*.13,w*.43,'#6633fb33')
}
async function init(){
 for(const [nm,f] of Object.entries({Headline:'tektur-700',Body:'onest-550',Strong:'onest-750'})){
  if(!GlobalFonts.registerFromPath('.work/'+f+'.ttf',nm))throw Error('Run type.py')
 }
 for(const id of ['chip','metal',...services.map(x=>x.id)])imgs[id]=await loadImage('02-Photos/'+id+'.png')
 for(const k of ['wordmark','lockup','mark'])for(const t of ['brand','light','white']){
  imgs[t==='brand'?k:k+t]=await loadImage(`01-Logos/${k}/NeoPC-${k}-${t}.png`)
 }
}
async function save(c,p,q=94){
 dir(p)
 const enc=sharp(c.getImageData(0,0,...size(c)).data,{raw:{width:c.canvas.width,height:c.canvas.height,channels:4}})
 if(p.endsWith('.png'))await enc.png().toFile(p)
 else await enc.jpeg({quality:q,chromaSubsampling:'4:4:4',mozjpeg:true}).toFile(p)
}
function crop(c,img,x,y,w,h,fx=.5,fy=.5,tx=.5,ty=.5,scale=1){
 const s=Math.max(w/img.width,h/img.height)*scale,W=w/s,H=h/s
 c.drawImage(img,Math.max(0,Math.min(img.width-W,img.width*fx-tx*W)),Math.max(0,Math.min(img.height-H,img.height*fy-ty*H)),W,H,x,y,w,h)
}
function layout(w,h){
 const tall=h>w*1.45,square=h>=w
 return {tall,square,x:w*(square?.073:.063),headY:h*(tall?.675:square?.747:.535),top:h*(tall?.126:square?.075:.102),lock:w*(tall?.405:square?.312:.204),maxW:w*(square?.87:.54),fs:w*(square?.122:.094)}
}
function serviceBG(c,svc){
 const [w,h]=size(c),{tall,square}=layout(w,h),img=imgs[svc.id]
 rect(c,0,0,w,h,'#0b0819')
 if(square){
  const H=Math.ceil(h*(tall?.68:.76))
  crop(c,img,0,0,w,H,svc.x,svc.y,.52,tall?.574:.515,1.015)
  rect(c,0,0,w,H,gradient(c,0,0,0,H,[[0,'#0b0819f2'],[.32,'#0b08191f'],[.57,'#0b081900'],[.78,'#0b081969'],[1,'#0b0819']]))
  glow(c,w*.98,h*1.11,w*.68,'#49218a8c')
 }else{
  crop(c,img,0,0,w,h,svc.x,svc.y,.735,.5,1.22)
  rect(c,0,0,w,h,gradient(c,0,0,w*.7,h*.1,[[0,'#080615fc'],[.55,'#090618eb'],[.83,'#0c081594'],[1,'#0b081900']]))
  glow(c,0,h*1.03,w*.45,'#45199770')
 }
}
function serviceFG(c,svc,what='title',t=1){
 const [w,h]=size(c),{tall,square,x,headY,top,lock,maxW,fs}=layout(w,h), lines=svc[what]
 const s=Math.min(...lines.map(a=>fit(c,'Headline',fs,a,maxW,-.026)))
 const firstY=headY+(fs-s)*.34
 logo(c,'lockup',x-lock*.01,top,lock)
 const eyebrow=tall?.032:square?.026:.017
 let headerY=firstY-(square?.965:1.07)*s
 c.save();c.globalAlpha=ease(t*1.8);cap(c,what==='title'?tagline:svc.line,x,headerY,w*eyebrow);c.restore()
 for(let i=0;i<2;i++){
  const a=ease(t*1.35-i*.19)
  c.save();c.globalAlpha=a
  const y=firstY+i*.998*s
  c.beginPath();c.rect(0,y-s*.81,w,s*1.04);c.clip()
  const color=i?gradient(c,x,y,x+maxW,y-s*.1,[[0,'#b197ff'],[.52,'#c6b5ff'],[1,'#f3eeff']]):'#fff'
  text(c,lines[i],x-.023*s,y+s*(1-a),'Headline',s,color,-.026);c.restore()
 }
}
function avatar(c){stage(c);const [w,h]=size(c);glow(c,w*.55,h*.54,.47*w,'#5934be77');logo(c,'mark',w*.086,h*.225,w*.828)}
function hero(c,sub=''){
 const [w,h]=size(c),square=h>=w,tall=h>w*1.4
 if(square){
  rect(c,0,0,w,h,'#090615')
  const H=Math.ceil(h*(tall?.70:.738))
  crop(c,imgs.chip,0,0,w,H,.709,.43,.5,.477)
  rect(c,0,0,w,H,gradient(c,0,0,0,H,[[0,'#09061594'],[.32,'#09061500'],[.57,'#09061500'],[1,'#090615']]))
  glow(c,w*.5,h,w*.6,'#4b23ad54')
  const S=.689*w,Y=(tall?.642:.677)*h
  logo(c,'wordmark',(w-S)/2,Y,S)
  if(sub)text(c,sub,w*.5,Y+S*.243+w*.088,'Body',w*.048,'#e3dcff',.006,'center')
 }else{
  crop(c,imgs.chip,0,0,w,h,.69,.445,.7,.49)
  rect(c,0,0,w,h,gradient(c,0,0,w*.58,0,[[0,'#08051bda'],[.6,'#08051bdc'],[1,'#08051b00']]))
  const sw=w*.378,y=h*.50-sw*.12-(sub?w*.032:0)
  logo(c,'wordmark',w*.067,y,sw)
  if(sub)text(c,sub,w*.067,y+sw*.245+w*.055,'Body',w*.029,'#ebe4ff',.005)
 }
}
module.exports={fs,sharp,dir,ctx,init,save,stage,glow,gradient,rect,line,text,fit,put,logo,cap,slashes,clamp,smooth,ease,imgs,services,tagline,size,layout,crop,avatar,hero,serviceBG,serviceFG,ink,snow,mist,iris,Path2D}
