const fs=require('node:fs'),path=require('node:path'),sharp=require('sharp'),copy=require('../copy.json')
const jobs=require('./motion.cjs')
const cats={'Подборка':'Media','Логотипы':'Logos','Фото':'Photos','Видео':'Video',Telegram:'Telegram',GitHub:'GitHub',YouTube:'YouTube',VK:'VK',Instagram:'Instagram',X:'X',Discord:'Discord',Web:'Web'}
const list=[]
const get=f=>fs.readFileSync(f)
const put=(p,t)=>fs.writeFileSync(p,t)
const render=(name,values)=>get(path.join(__dirname,name+'.html')).toString().replace(/@@(\w+)@@/g,(_,k)=>values[k])
const json=x=>JSON.stringify(x).replaceAll('<','\\u003c')
const order=['03-Social/GitHub/social-chip.jpg','03-Social/Telegram/avatar-metal.jpg','04-Video/intro/intro.mp4','01-Logos/lockup/NeoPC-lockup-brand.svg','03-Social/Telegram/avatar.png','01-Logos/wordmark/NeoPC-wordmark-brand.png','04-Video/promo-wide/promo-wide.mp4','04-Video/promo-story/promo-story.mp4','04-Video/avatar/avatar.mp4','03-Social/YouTube/thumbnail-cooling.jpg','03-Social/Telegram/post-board.jpg','03-Social/Instagram/post-phone.jpg']
const names={
 avatar:'Аватар','avatar-metal':'Объёмный аватар',board:'Микросхема',cooling:'Видеокарта',phone:'Смартфон',chip:'Процессор NeoPC',metal:'Металлический знак',welcome:'Приветствие',bot:'Заставка бота',story:'История',channel:'Шапка канала',post:'Публикация',header:'Шапка профиля',cover:'Обложка',watermark:'Водяной знак',wallpaper:'Фон рабочего стола',banner:'Баннер сервера',readme:'Баннер README','link-preview':'Превью ссылки','social-logo':'Превью с логотипом','social-chip':'Превью с процессором',thumbnail:'Превью',icon:'Иконка'
}
const videos={avatar:'Видеоаватар',intro:'Заставка','promo-story':'Вертикальный ролик','promo-wide':'Горизонтальный ролик'}
async function add(p,name,categories,style='',video=null){
 const thumb=video?p.replace('.mp4','.jpg'):p
 const m=await sharp(thumb).metadata(),ext=p.split('.').pop().toUpperCase()
 const info=ext==='SVG'?'SVG · Вектор':ext+' · '+m.width+' × '+m.height+(video?' · '+String(video[3]).replace('.',',')+' с':'')
 list.push({name,path:p,thumb,info,style,cats:categories,rank:order.indexOf(p)+1,video:!!video})
}
async function main(){
 for(const k of ['lockup','wordmark','mark'])for(const v of ['brand','light','white','black'])for(const ext of ['svg','png']){
  const n={lockup:'Логотип',wordmark:'Надпись',mark:'Знак'}[k]+' · '+{brand:'Цветной',light:'Для светлого фона',white:'Белый',black:'Чёрный'}[v]
  await add(`01-Logos/${k}/NeoPC-${k}-${v}.${ext}`,n,['Логотипы'],'pad'+(['light','black'].includes(v)?' light':''))
 }
 for(const id of ['chip','metal',...copy.services.map(s=>s.id)])await add('02-Photos/'+id+'.png',names[id],['Фото'])
 for(const j of jobs){
  const id=j[0],p='04-Video/'+id+'/'+id
  const groups=['Видео',...({avatar:['Telegram'],intro:['YouTube'], 'promo-story':['Instagram','Telegram','VK'],'promo-wide':['VK','YouTube','Telegram']}[id])]
  await add(p+'.mp4',videos[id],groups,'',j)
  await add(p+'.jpg','Кадр · '+videos[id].toLowerCase(),['Видео'])
  if(fs.existsSync(p+'-cover.jpg'))await add(p+'-cover.jpg','Обложка · '+(id==='promo-wide'?'16∶9':'9∶16'),groups)
 }
 for(let cat of Object.keys(cats).slice(4))for(const f of fs.readdirSync('03-Social/'+cat)){
  const id=path.parse(f).name, [kind,sub]=id.split('-')
  const name=names[id]||names[kind]+' · '+(names[sub]||sub)
  if(name.includes('undefined'))throw Error(f)
  await add('03-Social/'+cat+'/'+f,name,[cat],id==='watermark'?'pad':'')
 }
 put('index.html',render('gallery',{LIST:json(list),CATS:json(cats)}))
 put('05-Guide/catalog.json',JSON.stringify({cats,list},null,2))
 const photos=[]
 for(const svc of copy.services)photos.push('data:image/jpeg;base64,'+(await sharp('02-Photos/'+svc.id+'.png').jpeg({quality:97,chromaSubsampling:'4:4:4'}).toBuffer()).toString('base64'))
 photos.push('data:image/png;base64,'+get('01-Logos/lockup/NeoPC-lockup-brand.png').toString('base64'))
 put('editor.html',render('editor',{COPY:json(copy),PHOTOS:json(photos),TEKTUR:get('06-Sources/fonts/tektur.ttf').toString('base64'),ONEST:get('06-Sources/fonts/onest.ttf').toString('base64')}))
 console.log('Catalogued',list.length)
}
main().catch(e=>{console.error(e);process.exitCode=1})
