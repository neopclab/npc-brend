const A=require('../scripts/art.cjs')
const {fs,ctx,gradient,glow,rect,line,text,fit,logo,slashes,Path2D,iris,snow,mist}=A
const {base}=require('./grade.cjs')
const num=i=>String(i).padStart(2,'0')
function wrap(c,content,s,width){
 c.font=s+'px "Body"';c.letterSpacing='0px'
 const parts=content.split(' '), out=[];let s0=''
 for(const t of parts){
  const u=s0?s0+' '+t:t
  if(c.measureText(u).width>width&&s0){out.push(s0);s0=t}else s0=u
 }
 if(s0)out.push(s0)
 if(out.length>=2&&out.at(-1).length<7){
  const a=out.at(-2).split(' ');if(a.length>1){out[out.length-1]=a.pop()+' '+out.at(-1);out[out.length-2]=a.join(' ')}
 }
 return out
}
function writePng(c,f){fs.writeFileSync(f,c.canvas.toBuffer('image/png'))}
function box(c,x,y,w,h,r,col){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=col;c.fill()}
function shortcut(c,idx){
 const items={2:['Ctrl','Shift','Esc'],4:['Win','I'],5:['Проверить наличие обновлений'],6:['Запланировать перезапуск'],7:['Microsoft Store'],8:['О браузере']}
 const ui=items[idx];if(!ui)return
 let x=86
 c.save();for(const [i,label] of ui.entries()){
  const f=ui.length>1?55:39
  c.font=f+'px "Strong"';c.letterSpacing='0px'
  const w=Math.ceil(c.measureText(label).width+78)
  box(c,x,685,w,110,23,'#716592');box(c,x,679,w,110,23,'#f3f0ff')
  text(c,label,x+w*.5,734+.35*f,'Strong',f,'#1b1237',0,'center')
  x+=w;if(i!==ui.length-1){text(c,'+',x+42,754,'Strong',55,'#fff',0,'center');x+=84}
 }
 c.restore()
}
function overlays(id,v,i){
 const tall=id.startsWith('short'),w=tall?1080:1920,h=tall?1920:1080
 const [title,description]=v.tracks[i],first=!i,last=i===v.tracks.length-1, warn=id==='short-water'
 const bg=ctx(w,h),headline=ctx(w,h),copy=ctx(w,h)
 const x=tall?82:108,H=title.split('|')
 const stem=base+id+'-'+num(i)
 const set=[bg,headline,copy]
 const tint=warn&&i<=3?'#ffbe92':'#bda7ff'
 if(last){
  rect(bg,0,0,w,h,'#070515aa')
  glow(bg,w*.5,h*.52,w*.54,'#5631a069')
  if(tall){
   logo(headline,'mark',320,475,440)
   logo(headline,'wordmark',185,865,710)
  }else logo(headline,'lockup',442,369,1036)
  const lines=wrap(copy,description,tall?55:52,tall?776:1580)
  lines.forEach((t,k)=>text(copy,t,w*.5,(tall?1170:673)+66*k,'Body',tall?55:52,snow,0,'center'))
  if(!tall)text(copy,'Иллюстративные кадры   /   Pexels  ·  Mixkit',w*.5,1013,'Body',24,'#d6cdeb',.012,'center')
 }else{
  rect(bg,0,0,w,h,gradient(bg,0,0,0,h,tall?[[0,'#060515c4'],[.2,'#06051528'],[.32,'#07051400'],[.46,'#0705156b'],[.62,'#080519ed'],[.82,'#090716f6'],[1,'#100824fa']]:[[0,'#0604169e'],[.26,'#07061700'],[.42,'#07061704'],[.68,'#0806199d'],[.9,'#080615ec'],[1,'#070611f9']]))
  glow(bg,0,h*1.06,w*(tall?.91:.54),'#5528c457')
  const top=tall?170:68,L=tall?320:271
  logo(bg,'lockup',x-4,top,L)
  if(!tall&&first)rect(bg,0,0,w,h,gradient(bg,0,0,w*.8,0,[[0,'#09041c88'],[1,'#09041c00']]))
  const high=tall?1060:first?609:809
  const label=tall?v.rubric:first?v.rubric:id==='workshop'?'Мастерская NeoPC':'Как проходит ремонт'
  const labY=high-(tall?141:first?153:129)
  slashes(headline,x,labY,tall?30:25,[iris,'#aa8eff',tint])
  text(headline,label.toUpperCase(),x+(tall?78:65),labY,'Strong',tall?32:28,'#eee6ff',.116)
  const maxTitle=tall?842:first?1460:1590
  const fh=Math.min(...H.map(t=>fit(headline,'Headline',tall?103:first?123:99,t,maxTitle,-.021)))
  for(let j=0;j<H.length;j++){
   const Y=high+j*fh
   const fill=j?gradient(headline,x,Y,x+maxTitle,Y,[[0,tint],[1,'#f2ecff']]):'#ffffff'
   text(headline,H[j],x-fh*.025,Y,'Headline',fh,fill,-.021)
  }
  const ys=high+(H.length-1)*fh+(tall?92:first?104:75)
  let sz=tall?51:43,maxW=tall?834:1560,lines
  do{lines=wrap(copy,description,sz,maxW);if(ys+(lines.length-1)*sz*1.22<(tall?1505:994))break;sz--}while(sz>37)
  if(sz<=37)throw Error('Copy overflow in '+id+i)
  lines.forEach((s,j)=>text(copy,s,x,ys+j*sz*1.22,'Body',sz,'#f2f0fc'))
  if(tall){
   text(bg,num(i+1),803,221,'Headline',42,'#fff',0,'right')
   text(bg,'/ '+num(v.tracks.length),818,221,'Body',33,'#dbd1f4')
   if(id==='short-windows'&&i>=4)shortcut(copy,i)
   if(id==='short-cooling'&&i===2)shortcut(copy,2)
  }else if(!first){
   text(bg,num(i),1708,117,'Headline',42,'#fff',0,'right')
   text(bg,'/ '+num(v.tracks.length-2),1725,117,'Body',31,'#dfd7f6')
  }
 }
 if(tall&&!last){
  for(let j=0;j<v.tracks.length;j++)rect(bg,x+j*70,1533,60,6,j<i?iris:'#e5ddff31')
 }else if(!tall&&!last)rect(bg,x,1016,1704,3,'#e5ddff33')
 set.forEach((c,j)=>writePng(c,stem+'-'+j+'.png'))
 return stem
}
module.exports={overlays,num}
