const {loadImage}=require('@napi-rs/canvas')
const {ctx,init,save,put,logo,crop,stage,rect,line,text,imgs,hero,snow,ink,iris,mist,cap,sharp}=require('./art.cjs')
async function main(){
 await init()
 require('@napi-rs/canvas').GlobalFonts.registerFromPath('.work/tektur-800.ttf','TekturFamily')
 const a=ctx(1920,1460)
 rect(a,0,0,1920,1460,'#100e1a')
 logo(a,'lockup',80,62,325)
 text(a,'Фирменный стиль',1836,105,'Body',35,mist,0,'right')
 line(a,84,174,1836,174,'#403456',2)
 function box(x,y,w,h,color){a.beginPath();a.roundRect(x,y,w,h,28);a.fillStyle=color;a.fill()}
 box(84,218,1122,406,'#070611')
 logo(a,'wordmark',226,321,838)
 box(1236,218,600,406,iris)
 logo(a,'markwhite',1328,284,416)
 box(84,654,1122,242,'#f4f1ff');logo(a,'lockuplight',241,698,808)
 box(1236,654,600,242,'#211b34')
 a.font='800 62px TekturFamily';a.letterSpacing='0px';a.fillStyle=snow;a.fillText('Tektur 800',1290,758)
 text(a,'Onest  /  Текст и подписи',1290,835,'Body',35,mist)
 const sw=['#0F0D18','#4B2FB8','#6B4DE3','#8B6CFF','#CDB8FF','#F3F0FF']
 for(let i=0;i<sw.length;i++){
  let x=84+i*295
  box(x,940,277,146,sw[i])
  if(!i){a.strokeStyle='#39324c';a.lineWidth=2;a.stroke()}
  text(a,sw[i],x+25,1052,'Strong',28,i<3?snow:ink)
 }
 text(a,'Знак и надпись',84,1190,'Headline',48)
 text(a,'Оставляйте вокруг логотипа свободное поле не меньше половины высоты буквы N.',84,1260,'Body',34,'#d3ccea')
 text(a,'На светлом фоне берите версию light. Для маленьких аватаров используйте знак с орбитой.',84,1319,'Body',34,'#d3ccea')
 line(a,84,1380,1836,1380,'#403456',2)
 await save(a,'05-Guide/brand-board.jpg',97)
 const c=ctx(1800,1456)
 rect(c,0,0,1800,1336,'#08060e')
 const panel=async(x,y,w,h,file,mode='cover')=>{
  const img=typeof file==='string'?await loadImage(file):file
  c.save();c.beginPath();c.roundRect(x,y,w,h,24);c.clip()
  if(mode==='cover')crop(c,img,x,y,w,h)
  else put(c,img,x,y,w,h)
  c.restore()
 }
 await panel(32,32,1131,568,'03-Social/GitHub/social-chip.jpg')
 await panel(1185,32,583,568,imgs.metal)
 const g=ctx(1130,226);rect(g,0,0,1130,226,'#eeebff');logo(g,'lockuplight',219,46,692)
 await panel(32,622,1131,226,g.canvas)
 await panel(1185,622,583,802,'03-Social/Instagram/post-phone.jpg')
 await panel(32,870,554,554,'03-Social/Telegram/post-board.jpg','containSquare')
 await panel(608,870,555,554,'03-Social/Telegram/post-cooling.jpg','containSquare')
 await save(c,'05-Guide/overview.jpg',96)
 await sharp('05-Guide/overview.jpg').resize(1024).jpeg({quality:92,chromaSubsampling:'4:4:4'}).toFile('05-Guide/preview.jpg')
 const rounds=[]
 for(const [row,id] of ['avatar.png','avatar-metal.jpg'].entries())for(const [i,n] of [40,64,124].entries()){
  const mask=Buffer.from(`<svg width="${n}" height="${n}" xmlns="http://www.w3.org/2000/svg"><circle cx="50%" cy="50%" r="50%"/></svg>`)
  const input=await sharp('03-Social/Telegram/'+id).resize(n).composite([{input:mask,blend:'dest-in'}]).png().toBuffer()
  rounds.push({input,top:90+158*row-n/2,left:[55,150,285][i]-n/2})
 }
 await sharp({create:{width:378,height:335,channels:4,background:'#e7e4f1'}}).composite(rounds).png().toFile('05-Guide/avatar-check.png')
}
main().catch(e=>{console.error(e);process.exitCode=1})
