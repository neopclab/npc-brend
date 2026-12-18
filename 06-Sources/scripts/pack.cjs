const JSZip=require('jszip'),fs=require('node:fs'),crypto=require('node:crypto')
const {list,cats}=require('../../05-Guide/catalog.json')
const dest='07-Delivery/'
const hashes=require('../../05-Guide/checks.json').sha256
const digest=buf=>crypto.createHash('sha256').update(buf).digest('hex')
const files=base=>fs.readdirSync(base,{recursive:true,withFileTypes:true}).filter(f=>f.isFile()).map(f=>(f.parentPath+'/'+f.name).replaceAll('\\','/')).sort()
const all=[...files('05-Guide'),...files('06-Sources/fonts'),'editor.html','index.html']
const code=['AGENTS.md','HANDOFF.md','README.md','.gitignore','.gitattributes',...files('.agents/skills'),...files('06-Sources/scripts'),...files('06-Sources/reference'),...['BUILD.md','copy.json','prompts.json','wordmark.json','package.json','requirements.txt'].map(f=>'06-Sources/'+f)]
const {jobs,render}=require('../films/library.cjs')
code.push(...files('06-Sources/films'),'04-Video/posts.md','04-Video/site.md')
async function pack(id,items,more=[]){
 const zip=new JSZip(),paths=[...new Set([...items.flatMap(a=>[a.path,a.thumb]),...more])],expected=new Map()
 for(const file of paths){
  let bytes=fs.readFileSync(file)
  if(hashes[file]&&hashes[file]!==digest(bytes))throw Error('Outdated checks for '+file)
  // A portable gallery contains no references to sibling zip downloads.
  if(file==='index.html')bytes=Buffer.from(bytes.toString().replace(/const zip=\$\('zip'\);[^\n]+/,"$('zip').hidden=true"))
  if(file==='index.html')bytes=Buffer.from(bytes.toString().replace(/<a href="cinema.html">[^<]+<\/a>/,''))
  if(file==='cinema.html')bytes=Buffer.from(render(id))
  const short=more.length?file:file.replace(/^03-Social\/[^/]+\//,'').replace(/^0[12]-[A-Za-z]+\//,'')
  if(expected.has(short))throw Error('Duplicate: '+short)
  expected.set(short,digest(bytes))
  zip.file(short,bytes,{createFolders:false,compression:/\.(html|svg|md|cjs|json|txt|yaml|ttf)$/.test(short)?'DEFLATE':'STORE'})
 }
 const target=dest+'NeoPC-'+id+'.zip'
 fs.writeFileSync(target,await zip.generateAsync({type:'nodebuffer',platform:'DOS'}))
 const test=await JSZip.loadAsync(fs.readFileSync(target),{checkCRC32:true})
 if(Object.keys(test.files).length!==paths.length)throw Error(target)
 for(const [p,sha] of expected)if(digest(await test.file(p).async('nodebuffer'))!==sha)throw Error(p)
 console.log(id,expected.size,fs.statSync(target).size)
}
async function main(){
 fs.mkdirSync(dest,{recursive:true})
 for(const [cat,id] of Object.entries(cats)){
  if(process.argv.length>2&&!process.argv.includes(id))continue
  if(id==='Media')await pack(id,list,all)
  else await pack(id,list.filter(a=>a.cats.includes(cat)))
 }
 if(process.argv.length<=2||process.argv.includes('Project'))await pack('Project',list,[...all,...code])
 for(const [id,prefix,extra] of [['Shorts','short',['04-Video/posts.md']],['Workshop','wide',[]],['Homepage','bench',['04-Video/site.md']]]){
  if(process.argv.length>2&&!process.argv.includes(id))continue
  const dirs=jobs.map(j=>j[0]).filter(k=>prefix==='wide'?['workshop','repair'].includes(k):k.startsWith(prefix))
  if(!dirs.every(k=>fs.existsSync('04-Video/'+k+'/'+k+'.mp4'))){console.warn('Сначала соберите видео для '+id);continue}
  await pack(id,[],['cinema.html','01-Logos/lockup/NeoPC-lockup-brand.svg',...files('06-Sources/fonts'),'06-Sources/films/credits.md','06-Sources/films/prompts.json',...extra,...dirs.flatMap(k=>files('04-Video/'+k))])
 }
}
main().catch(e=>{console.error(e);process.exitCode=1})
