const {chromium}=require('playwright'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict'),sharp=require('sharp'),fs=require('node:fs')
;(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_EXE||'C:/Program Files/Google/Chrome/Application/chrome.exe'})
 try{
 const page=await browser.newPage({offline:true,acceptDownloads:true})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())})
 for(const width of [1360,320]){
  await page.setViewportSize({width,height:width>500?910:830})
  await page.goto(pathToFileURL('index.html').href)
  await page.evaluate(()=>document.fonts.ready)
  const overflow=()=>page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
  assert.equal(await overflow(),0)
  if(fs.existsSync('cinema.html')){
   await page.goto(pathToFileURL('cinema.html').href)
   await page.evaluate(()=>document.fonts.ready)
   await page.waitForFunction(()=>document.querySelector('#loop')?.currentTime>0,null,{timeout:8000})
   assert.equal(await overflow(),0)
   assert((await page.locator('#loop').evaluate(v=>v.currentSrc)).endsWith(width<710?'bench-mobile.mp4':'bench.mp4'))
   await page.screenshot({path:'.work/cinema'+width+'.jpg',quality:88})
   await page.click('#toggle')
   assert(await page.locator('#loop').evaluate(v=>v.paused))
   await page.click('#toggle')
   for(const film of await page.locator('article video').all()){
    const state=await film.evaluate(async v=>{v.muted=true;await v.play();v.currentTime=v.duration/2;await new Promise(r=>v.addEventListener('seeked',r,{once:true}));v.pause();return [v.duration,v.videoWidth,v.videoHeight]})
    assert(state[0]>=37.5&&state[1]*state[2]===1920*1080)
   }
   await page.emulateMedia({reducedMotion:'reduce'})
   await page.reload()
   assert(await page.locator('#loop').evaluate(v=>v.paused))
   await page.emulateMedia({reducedMotion:'no-preference'})
   await page.goto(pathToFileURL('index.html').href)
   console.log('Cinema playback, sizes, pause and reduced motion OK',width)
  }
  await page.evaluate(()=>Promise.all([...document.querySelectorAll('#grid img')].map(el=>el.decode())))
  await page.screenshot({path:'.work/library'+width+'.jpg',quality:90})
  for(const btn of await page.locator('#tabs button').all()){
   await btn.click()
   const group=await btn.innerText()
   await page.waitForFunction(g=>document.querySelector('button[aria-pressed="true"]').textContent===g,group)
   assert(await page.locator('article').count()>0)
   assert.equal(await overflow(),0,group)
   await page.evaluate(()=>Promise.all([...document.querySelectorAll('#grid img')].map(el=>{el.loading='eager';return el.decode()})))
  }
  await page.locator('#tabs button').nth(3).click()
  await page.locator('article .item').first().click()
  await page.waitForFunction(()=>document.querySelector('dialog video')?.currentTime>0,null,{timeout:7000})
  await page.keyboard.press('Escape')
  await page.goto(pathToFileURL('editor.html').href)
  await page.waitForFunction(()=>!document.getElementById('save').disabled)
  assert.equal(await overflow(),0)
  await page.screenshot({path:'.work/editor'+width+'.jpg',quality:90})
  if(width>500){
   for(const [i,d] of [[3840,2160],[1080,1080],[1080,1350],[1080,1920]].entries()){
    await page.selectOption('#photo',{index:i%3});await page.selectOption('#format',{index:i})
    await page.fill('#first','Ремонт');await page.fill('#second','техники');await page.fill('#sup','Сервисный центр')
    const dl=page.waitForEvent('download');await page.click('#save')
    const dest='.work/test'+i+'.png';await(await dl).saveAs(dest)
    const s=sharp(dest),m=await s.metadata();assert.deepEqual([m.width,m.height],d)
    await s.resize({width:600,height:500,fit:'inside'}).jpeg().toFile('.work/test'+i+'.jpg')
   }
  }
 }
 assert.deepEqual(errors,[])
 console.log('UI offline OK, 320 and 1360, all tabs, images, video, 4 PNG downloads')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
