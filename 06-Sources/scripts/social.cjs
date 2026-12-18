const {dir,sharp,ctx,init,save,stage,glow,gradient,rect,line,text,put,logo,imgs,services,tagline,size,crop,avatar,hero,serviceBG,serviceFG,snow,mist,iris}=require('./art.cjs')
const root='03-Social/'
const groups=[
 ['Telegram',1024],['GitHub',800],['YouTube',800],['VK',1000],['Instagram',1080],['X',400],['Discord',512]
]
async function frame(name,w,h,draw,q=94){
 const c=ctx(w,h);draw(c)
 await save(c,root+name,q)
}
function banner(c,name){
 const [w,h]=size(c),youtube=name==='YouTube',git=name==='GitHub'
 stage(c)
 const cy=youtube?.5:git?.5:.46, sx=git?.51:youtube?.342:.415
 // Concentric rings echo the orbit. The central band stays clear.
 c.save();c.translate(w*.51,h*cy);c.rotate(-.258);c.scale(w/1600,w/1600)
 for(let j=0;j<22;j++){
  const a=j/21
  c.beginPath();c.ellipse(0,0,640+12*j,195+13*j,0,0,Math.PI*2)
  c.strokeStyle=gradient(c,-830,0,830,0,[[0,'#7040ec88'],[.22,'#bba0ff48'],[.44,'#672cb500'],[.63,'#704eef11'],[.86,'#b39eff95'],[1,'#8054ff60']])
  c.globalAlpha=(j===0||j===6)?1:(1-a)*.72
  c.lineWidth=j===0?3:1.1;c.stroke()
 }
 c.restore()
 glow(c,w*.093,h*.7,w*.25,'#5C29F438')
 glow(c,w*.929,h*.27,w*.27,'#7941ff27')
 let hlogo=w*sx*.194
 logo(c,'lockup',w*(1-sx)*.5,h*cy-hlogo*(git?.48:.71),w*sx)
 if(!git)text(c,tagline,w*.5,h*cy+hlogo*.86,'Body',w*(youtube?.0185:.022),snow,.05,'center')
}
async function main(){
 await init()
 const av=ctx(1800,1800);avatar(av)
 for(const [name,s] of groups){
  const f=root+name+'/avatar.png';dir(f)
  await sharp(av.canvas.toBuffer('image/png')).resize(s).png().toFile(f)
  if(['Telegram','VK','YouTube','Instagram','Discord'].includes(name))await sharp('02-Photos/metal.png').resize(s).jpeg({quality:96,chromaSubsampling:'4:4:4'}).toFile(root+name+'/avatar-metal.jpg')
 }
 for(const [name,width,height,file] of [['YouTube',2560,1440,'channel'],['X',1500,500,'header'],['VK',1920,768,'cover'],['GitHub',1280,640,'social-logo'],['GitHub',1600,420,'readme'],['Discord',960,540,'banner']]){
  await frame(name+'/'+file+'.jpg',width,height,c=>banner(c,name))
 }
 await frame('GitHub/social-chip.jpg',1280,640,c=>hero(c))
 await frame('Telegram/welcome.jpg',1600,900,c=>hero(c,tagline))
 await frame('Telegram/story.jpg',1080,1920,c=>hero(c,tagline))
 await frame('Telegram/bot.jpg',640,360,c=>hero(c,tagline))
 await frame('VK/post.jpg',1200,1200,c=>hero(c,tagline))
 await frame('Instagram/cover.jpg',1080,1350,c=>hero(c,tagline))
 await frame('Web/link-preview.jpg',1200,630,c=>hero(c,tagline))
 await frame('Web/wallpaper.jpg',2560,1440,c=>banner(c,'GitHub'))
 for (const svc of services){
  for(const [net,kind,w,h] of [['YouTube','thumbnail',3840,2160],['Telegram','post',1080,1080],['Telegram','story',1080,1920],['Instagram','post',1080,1350],['VK','post',1590,894]]){
   await frame(`${net}/${kind}-${svc.id}.jpg`,w,h,c=>{serviceBG(c,svc);serviceFG(c,svc,net==='YouTube'?'preview':'title')},net==='YouTube'?91:94)
  }
 }
 for(const s of [32,64,180,512])await sharp(av.canvas.toBuffer('image/png')).resize(s).png().toFile(root+`Web/icon-${s}.png`)
 const stamp=ctx(512,512);logo(stamp,'markwhite',16,95,480);await save(stamp,root+'YouTube/watermark.png')
 console.log('Social exports ready.')
}
main().catch(e=>{console.error(e);process.exitCode=1})
